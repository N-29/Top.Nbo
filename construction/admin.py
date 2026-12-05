from django.contrib import admin
from .models import Authority, Report, Subscription, MapAsset, Statistic

admin.site.register(Authority)
admin.site.register(Report)
admin.site.register(Subscription)
admin.site.register(MapAsset)
admin.site.register(Statistic)