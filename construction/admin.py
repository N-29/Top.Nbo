from django.contrib import admin
from .models import (
    Authority,
    ContactMessage,
    MapAsset,
    MpesaTransaction,
    Report,
    Statistic,
    Subscription,
)

admin.site.register(Authority)
admin.site.register(Report)
admin.site.register(Subscription)
admin.site.register(MapAsset)
admin.site.register(Statistic)
admin.site.register(MpesaTransaction)
admin.site.register(ContactMessage)