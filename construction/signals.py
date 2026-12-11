from django.conf import settings
from django.contrib.auth.models import User
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from .models import ContactMessage, MpesaTransaction, Report, Subscription
from .spreadsheet import export_consumers_spreadsheet


def _sync_spreadsheet(raw: bool = False):
    if raw or getattr(settings, 'TESTING', False):
        return
    try:
        export_consumers_spreadsheet()
    except OSError:
        # Ignore file-lock errors if the workbook is currently open in Excel
        pass


@receiver(post_save, sender=User)
@receiver(post_save, sender=Subscription)
@receiver(post_save, sender=Report)
@receiver(post_save, sender=MpesaTransaction)
@receiver(post_save, sender=ContactMessage)
def sync_consumers_on_save(sender, raw=False, **kwargs):
    _sync_spreadsheet(raw=raw)


@receiver(post_delete, sender=User)
@receiver(post_delete, sender=Subscription)
@receiver(post_delete, sender=Report)
@receiver(post_delete, sender=MpesaTransaction)
@receiver(post_delete, sender=ContactMessage)
def sync_consumers_on_delete(sender, **kwargs):
    _sync_spreadsheet(raw=False)
