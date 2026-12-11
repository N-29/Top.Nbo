import base64
import re
import uuid
from datetime import datetime, timedelta

import requests
from django.conf import settings
from django.utils import timezone
from rest_framework import permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import MpesaTransaction, Subscription


def normalize_kenyan_phone(raw_phone: str) -> str:
    """Normalize Kenyan phone formats (07.., 01.., +254.., 254..) to 254XXXXXXXXX."""
    digits = re.sub(r'\D', '', raw_phone or '')
    if digits.startswith('0') and len(digits) == 10:
        digits = '254' + digits[1:]
    elif digits.startswith('7') and len(digits) == 9:
        digits = '254' + digits
    elif digits.startswith('1') and len(digits) == 9:
        digits = '254' + digits
    if not re.match(r'^254(7|1)\d{8}$', digits):
        raise ValueError('Enter a valid Kenyan phone number (e.g. 0712345678 or 254712345678).')
    return digits


def activate_user_subscription(user, days: int = 30) -> Subscription:
    """Activate or extend a user's Top.Nbo map access subscription."""
    sub, _ = Subscription.objects.get_or_create(
        user=user, defaults={'expires_at': timezone.now()}
    )
    start = max(sub.expires_at, timezone.now())
    sub.expires_at = start + timedelta(days=days)
    sub.save()
    return sub


def _daraja_base_url() -> str:
    if getattr(settings, 'MPESA_ENV', 'sandbox') == 'production':
        return 'https://api.safaricom.co.ke'
    return 'https://sandbox.safaricom.co.ke'


def _daraja_credentials_configured() -> bool:
    return bool(
        getattr(settings, 'MPESA_CONSUMER_KEY', '').strip()
        and getattr(settings, 'MPESA_CONSUMER_SECRET', '').strip()
    )


def _get_daraja_access_token() -> str:
    url = f'{_daraja_base_url()}/oauth/v1/generate?grant_type=client_credentials'
    resp = requests.get(
        url,
        auth=(settings.MPESA_CONSUMER_KEY, settings.MPESA_CONSUMER_SECRET),
        timeout=15,
    )
    resp.raise_for_status()
    return resp.json()['access_token']


def _initiate_live_sandbox_stk(phone: str, amount: int) -> dict:
    token = _get_daraja_access_token()
    timestamp = datetime.now().strftime('%Y%m%d%H%M%S')
    raw_password = f'{settings.MPESA_SHORTCODE}{settings.MPESA_PASSKEY}{timestamp}'
    password = base64.b64encode(raw_password.encode()).decode()

    payload = {
        'BusinessShortCode': settings.MPESA_SHORTCODE,
        'Password': password,
        'Timestamp': timestamp,
        'TransactionType': 'CustomerPayBillOnline',
        'Amount': amount,
        'PartyA': phone,
        'PartyB': settings.MPESA_SHORTCODE,
        'PhoneNumber': phone,
        'CallBackURL': settings.MPESA_CALLBACK_URL,
        'AccountReference': 'TopNboMaps',
        'TransactionDesc': 'Top.Nbo Nairobi Terrain Map Access (30 Days)',
    }
    resp = requests.post(
        f'{_daraja_base_url()}/mpesa/stkpush/v1/processrequest',
        json=payload,
        headers={'Authorization': f'Bearer {token}'},
        timeout=20,
    )
    resp.raise_for_status()
    return resp.json()


def _transaction_payload(tx: MpesaTransaction, sub: Subscription | None = None) -> dict:
    return {
        'id': tx.id,
        'phone_number': tx.phone_number,
        'amount': tx.amount,
        'merchant_request_id': tx.merchant_request_id,
        'checkout_request_id': tx.checkout_request_id,
        'mpesa_receipt_number': tx.mpesa_receipt_number,
        'status': tx.status,
        'result_desc': tx.result_desc,
        'mode': tx.mode,
        'created_at': tx.created_at,
        'subscription_active': bool(sub and sub.is_active()) if sub else False,
        'expires_at': sub.expires_at if sub else None,
    }


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def mpesa_config_and_history(request):
    """Return Daraja sandbox mode info and user's recent M-Pesa transactions."""
    txs = MpesaTransaction.objects.filter(user=request.user).order_by('-created_at')[:10]
    sub = Subscription.objects.filter(user=request.user).first()
    return Response({
        'environment': getattr(settings, 'MPESA_ENV', 'sandbox'),
        'shortcode': getattr(settings, 'MPESA_SHORTCODE', '174379'),
        'fee_kes': getattr(settings, 'SUBSCRIPTION_FEE_KES', 100),
        'live_sandbox_configured': _daraja_credentials_configured(),
        'transactions': [_transaction_payload(tx, sub) for tx in txs],
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mpesa_stk_push(request):
    """Initiate an M-Pesa Daraja Sandbox STK Push (with offline simulator fallback)."""
    try:
        phone = normalize_kenyan_phone(request.data.get('phone_number', ''))
    except ValueError as exc:
        return Response({'detail': str(exc)}, status=400)

    amount = int(getattr(settings, 'SUBSCRIPTION_FEE_KES', 100))
    use_simulator = bool(request.data.get('use_simulator', False))

    if _daraja_credentials_configured() and not use_simulator:
        try:
            daraja_resp = _initiate_live_sandbox_stk(phone, amount)
            tx = MpesaTransaction.objects.create(
                user=request.user,
                phone_number=phone,
                amount=amount,
                merchant_request_id=daraja_resp.get('MerchantRequestID', ''),
                checkout_request_id=daraja_resp.get('CheckoutRequestID', f'ws_CO_{uuid.uuid4().hex[:16]}'),
                status='pending',
                result_desc=daraja_resp.get('CustomerMessage', 'STK Push sent to phone.'),
                mode='daraja_sandbox',
            )
            return Response({
                **_transaction_payload(tx),
                'customer_message': daraja_resp.get('CustomerMessage', 'Check your phone to enter M-Pesa PIN.'),
            })
        except Exception as exc:
            if not getattr(settings, 'DEMO_PAYMENTS', True):
                return Response({'detail': f'Daraja Sandbox request failed: {exc}'}, status=502)
            # Fall through to sandbox simulator if live sandbox is unreachable during demo

    merchant_id = f'29115-{uuid.uuid4().hex[:8].upper()}-1'
    checkout_id = f'ws_CO_{datetime.now().strftime("%d%m%Y%H%M%S")}_{uuid.uuid4().hex[:8].upper()}'
    tx = MpesaTransaction.objects.create(
        user=request.user,
        phone_number=phone,
        amount=amount,
        merchant_request_id=merchant_id,
        checkout_request_id=checkout_id,
        status='pending',
        result_desc='Sandbox STK Push dispatched. Confirm prompt to complete payment.',
        mode='sandbox_simulator',
    )
    return Response({
        **_transaction_payload(tx),
        'customer_message': 'Success. Request accepted for processing (Daraja Sandbox Simulator).',
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mpesa_confirm_sandbox(request):
    """Confirm or cancel a pending Sandbox Simulator STK Push and activate subscription."""
    checkout_id = request.data.get('checkout_request_id', '').strip()
    outcome = request.data.get('outcome', 'success')
    tx = MpesaTransaction.objects.filter(
        user=request.user, checkout_request_id=checkout_id
    ).first()
    if not tx:
        return Response({'detail': 'Transaction not found.'}, status=404)

    if tx.status == 'completed':
        sub = Subscription.objects.filter(user=request.user).first()
        return Response(_transaction_payload(tx, sub))

    if outcome == 'cancel':
        tx.status = 'failed'
        tx.result_desc = 'Request cancelled by user (Sandbox).'
        tx.save()
        sub = Subscription.objects.filter(user=request.user).first()
        return Response(_transaction_payload(tx, sub))

    tx.status = 'completed'
    tx.mpesa_receipt_number = f'SBX{uuid.uuid4().hex[:7].upper()}'
    tx.result_desc = 'The service request is processed successfully.'
    tx.save()
    sub = activate_user_subscription(request.user, days=30)
    return Response(_transaction_payload(tx, sub))


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def mpesa_callback(request):
    """Receive Safaricom Daraja STK Push callback and activate subscription on ResultCode 0."""
    stk_callback = (
        request.data.get('Body', {}).get('stkCallback', {})
        if isinstance(request.data, dict)
        else {}
    )
    checkout_id = stk_callback.get('CheckoutRequestID')
    result_code = stk_callback.get('ResultCode')
    result_desc = stk_callback.get('ResultDesc', '')

    if not checkout_id:
        return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})

    tx = MpesaTransaction.objects.filter(checkout_request_id=checkout_id).first()
    if not tx:
        return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})

    if result_code == 0:
        items = stk_callback.get('CallbackMetadata', {}).get('Item', [])
        receipt = ''
        for item in items:
            if item.get('Name') == 'MpesaReceiptNumber':
                receipt = str(item.get('Value', ''))
                break
        tx.status = 'completed'
        tx.mpesa_receipt_number = receipt or f'DRJ{uuid.uuid4().hex[:7].upper()}'
        tx.result_desc = result_desc or 'Payment confirmed via Daraja callback.'
        tx.save()
        activate_user_subscription(tx.user, days=30)
    else:
        tx.status = 'failed'
        tx.result_desc = result_desc or 'STK Push was not completed.'
        tx.save()

    return Response({'ResultCode': 0, 'ResultDesc': 'Accepted'})
