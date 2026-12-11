import io
import tempfile
import zipfile
from pathlib import Path
from PIL import Image
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Authority, MapAsset, MpesaTransaction, Statistic, Subscription
from .spreadsheet import export_consumers_spreadsheet


def _make_test_image(name='crack.png'):
    buf = io.BytesIO()
    Image.new('RGB', (20, 20), color=(30, 58, 138)).save(buf, format='PNG')
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type='image/png')


class TopNboFlowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.authority = Authority.objects.create(
            code='NCA',
            name='National Construction Authority (NCA)',
            email='nca-inspection@synthetic-demo.topnbo.ke',
            phone='+254 700 000 101 (Synthetic)',
            focus='Contractor compliance and structural safety',
            is_synthetic_contact=True,
        )
        Statistic.objects.create(label='Construction collapses', value=3, source_note='Citizen Digital KE')
        MapAsset.objects.create(
            title='Nairobi',
            simplified_image=_make_test_image('simp.png'),
            detailed_image=_make_test_image('det.png'),
            south=-1.45,
            west=36.65,
            north=-1.15,
            east=37.10,
        )

    def test_public_endpoints(self):
        stats_res = self.client.get('/api/stats/')
        self.assertEqual(stats_res.status_code, 200)
        self.assertEqual(stats_res.json()['authorities_linked'], 1)

        auth_res = self.client.get('/api/authorities/')
        self.assertEqual(auth_res.status_code, 200)
        self.assertEqual(auth_res.json()[0]['code'], 'NCA')

        contact_res = self.client.post(
            '/api/contact/',
            {
                'name': 'Jordan Amani',
                'email': 'jordan@example.com',
                'subject': 'Drainage query',
                'message': 'Need info about Eastleigh elevation.',
            },
            format='json',
        )
        self.assertEqual(contact_res.status_code, 201)

    def test_root_and_spa_routes_serve_without_404(self):
        for route in ['/', '/about', '/statistics', '/report', '/authorities', '/nairobi', '/subscribe']:
            res = self.client.get(route)
            self.assertEqual(res.status_code, 200, f'Expected 200 for {route}')

        img_res = self.client.get('/nairobi_collapses/Web1.jpg')
        self.assertEqual(img_res.status_code, 200)

    def test_consumers_spreadsheet_export(self):
        User.objects.create_user(username='sheetuser', email='sheet@example.com', password='Password123!')
        with tempfile.TemporaryDirectory() as tmp:
            xlsx_path, csv_path = export_consumers_spreadsheet(output_dir=Path(tmp))
            self.assertTrue(xlsx_path.exists())
            self.assertTrue(csv_path.exists())
            self.assertEqual(xlsx_path.name, 'Top.Nbo Consumers.xlsx')
            with zipfile.ZipFile(xlsx_path, 'r') as zf:
                names = zf.namelist()
                self.assertIn('xl/workbook.xml', names)
                self.assertIn('xl/worksheets/sheet1.xml', names)
                self.assertIn('xl/worksheets/sheet4.xml', names)
                wb_xml = zf.read('xl/workbook.xml').decode('utf-8')
                self.assertIn('Consumers', wb_xml)
                self.assertIn('M-Pesa Payments', wb_xml)
            self.assertIn('sheetuser', csv_path.read_text(encoding='utf-8'))

    def test_mpesa_sandbox_unlocks_map_and_allows_report(self):
        reg_res = self.client.post(
            '/api/auth/register/',
            {'username': 'citizen1', 'email': 'citizen1@example.com', 'password': 'Password123!'},
            format='json',
        )
        self.assertEqual(reg_res.status_code, 201)

        login_res = self.client.post(
            '/api/auth/login/',
            {'username': 'citizen1', 'password': 'Password123!'},
            format='json',
        )
        self.assertEqual(login_res.status_code, 200)
        token = login_res.json()['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        # Map is gated before subscription
        self.assertEqual(self.client.get('/api/map/').status_code, 403)

        # M-Pesa Daraja Sandbox STK Push
        stk_res = self.client.post(
            '/api/mpesa/stk-push/',
            {'phone_number': '0712345678'},
            format='json',
        )
        self.assertEqual(stk_res.status_code, 200)
        checkout_id = stk_res.json()['checkout_request_id']
        self.assertEqual(stk_res.json()['amount'], 100)

        # Confirm sandbox STK Push
        confirm_res = self.client.post(
            '/api/mpesa/confirm-sandbox/',
            {'checkout_request_id': checkout_id, 'outcome': 'success'},
            format='json',
        )
        self.assertEqual(confirm_res.status_code, 200)
        self.assertEqual(confirm_res.json()['status'], 'completed')
        self.assertTrue(confirm_res.json()['subscription_active'])

        # Map is now unlocked
        self.assertEqual(self.client.get('/api/map/').status_code, 200)
        self.assertEqual(self.client.get('/api/map/image/simplified/').status_code, 200)

        # Submit structural report
        rep_res = self.client.post(
            '/api/reports/',
            {
                'authority': self.authority.id,
                'issue_type': 'Structural Crack',
                'severity_code': 5,
                'location_text': 'South B, Kapiti Road',
                'latitude': -1.3105,
                'longitude': 36.8342,
                'description': 'Diagonal shear crack on ground floor column.',
                'image': _make_test_image('wall.png'),
            },
            format='multipart',
        )
        self.assertEqual(rep_res.status_code, 201)
        self.assertEqual(rep_res.json()['severity_code'], 5)
        self.assertEqual(rep_res.json()['authority_code'], 'NCA')

    def test_daraja_callback_activates_subscription(self):
        user = User.objects.create_user(username='cbuser', password='Password123!')
        MpesaTransaction.objects.create(
            user=user,
            phone_number='254708374149',
            amount=100,
            checkout_request_id='ws_CO_TEST_CB_001',
            status='pending',
            mode='daraja_sandbox',
        )
        cb_res = self.client.post(
            '/api/mpesa/callback/',
            {
                'Body': {
                    'stkCallback': {
                        'CheckoutRequestID': 'ws_CO_TEST_CB_001',
                        'ResultCode': 0,
                        'ResultDesc': 'The service request is processed successfully.',
                        'CallbackMetadata': {
                            'Item': [
                                {'Name': 'Amount', 'Value': 100},
                                {'Name': 'MpesaReceiptNumber', 'Value': 'UAK9912XYZ'},
                            ]
                        },
                    }
                }
            },
            format='json',
        )
        self.assertEqual(cb_res.status_code, 200)
        sub = Subscription.objects.get(user=user)
        self.assertTrue(sub.is_active())
