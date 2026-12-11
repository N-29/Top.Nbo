from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from construction.models import Authority, Statistic


AUTHORITIES = [
    {
        'code': 'NCA',
        'name': 'National Construction Authority (NCA)',
        'email': 'nca-inspection@synthetic-demo.topnbo.ke',
        'phone': '+254 700 000 101 (Synthetic)',
        'focus': 'Contractor compliance, structural quality defects, and unsafe construction sites',
        'jurisdiction': 'National Multi-Agency Construction Oversight (Kenya)',
    },
    {
        'code': 'NCC',
        'name': 'Nairobi City County — Urban Planning & Building Inspectorate',
        'email': 'ncc-inspectorate@synthetic-demo.topnbo.ke',
        'phone': '+254 700 000 102 (Synthetic)',
        'focus': 'County building plan approvals, zoning violations, and occupancy clearance',
        'jurisdiction': 'Nairobi City County',
    },
    {
        'code': 'NBI',
        'name': 'National Building Inspectorate (NBI)',
        'email': 'nbi-audit@synthetic-demo.topnbo.ke',
        'phone': '+254 700 000 103 (Synthetic)',
        'focus': 'Multi-agency structural integrity audits and emergency building evacuation',
        'jurisdiction': 'State Department for Public Works (Multi-Agency)',
    },
    {
        'code': 'NEMA',
        'name': 'National Environment Management Authority (NEMA)',
        'email': 'nema-terrain@synthetic-demo.topnbo.ke',
        'phone': '+254 700 000 104 (Synthetic)',
        'focus': 'Riparian encroachment, wetland drainage, and environmental impact compliance',
        'jurisdiction': 'National Environmental Oversight (Kenya)',
    },
    {
        'code': 'EBK',
        'name': 'Engineers Board of Kenya (EBK)',
        'email': 'ebk-standards@synthetic-demo.topnbo.ke',
        'phone': '+254 700 000 105 (Synthetic)',
        'focus': 'Verification of licensed structural engineers and engineering malpractice',
        'jurisdiction': 'Engineering Practice Regulation (Kenya)',
    },
    {
        'code': 'NDOC',
        'name': 'National Disaster Operations Centre (NDOC)',
        'email': 'ndoc-emergency@synthetic-demo.topnbo.ke',
        'phone': '+254 700 000 106 (Synthetic)',
        'focus': 'Rapid multi-agency emergency dispatch for imminent structural collapses',
        'jurisdiction': 'National Emergency Response Coordination',
    },
]

STATISTICS = [
    {
        'label': 'Construction collapses',
        'value': 3,
        'source_note': (
            'Eastleigh building (Oct 23), Syokimau building (Nov 13), Riverside retaining wall (Nov 14). '
            'Sources: Citizen Digital KE, Nation Africa, AP, Reuters.'
        ),
    },
    {
        'label': 'Lives lost',
        'value': 18,
        'source_note': (
            'Eastleigh 8 + Syokimau 6 + Riverside 4 (Citizen Digital KE & Nation Africa tally; AP, Reuters). '
            'Demo tracking figures — verify against official registries.'
        ),
    },
]


class Command(BaseCommand):
    help = 'Seed Kenyan multi-agency authorities (synthetic contacts), statistics, and demo user.'

    def handle(self, *args, **options):
        for item in AUTHORITIES:
            Authority.objects.update_or_create(
                code=item['code'],
                defaults={
                    'name': item['name'],
                    'email': item['email'],
                    'phone': item['phone'],
                    'focus': item['focus'],
                    'jurisdiction': item['jurisdiction'],
                    'is_synthetic_contact': True,
                },
            )

        for stat in STATISTICS:
            Statistic.objects.update_or_create(
                label=stat['label'],
                defaults={
                    'value': stat['value'],
                    'source_note': stat['source_note'],
                },
            )

        demo_user, created = User.objects.get_or_create(
            username='mwananchi',
            defaults={'email': 'mwananchi@demo.topnbo.ke'},
        )
        if created:
            demo_user.set_password('TopNbo2026!')
            demo_user.save()

        self.stdout.write(self.style.SUCCESS('Seeded Top.Nbo authorities, statistics, and demo user.'))
