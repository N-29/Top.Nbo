from django.core.management.base import BaseCommand

from construction.spreadsheet import export_consumers_spreadsheet


class Command(BaseCommand):
    help = 'Export consumer accounts, subscriptions, reports, and M-Pesa payments to Top.Nbo Consumers.xlsx and .csv.'

    def handle(self, *args, **options):
        xlsx_path, csv_path = export_consumers_spreadsheet()
        self.stdout.write(self.style.SUCCESS(f'Exported {xlsx_path} and {csv_path}'))
