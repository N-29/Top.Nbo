from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.storage import FileSystemStorage
from django.db import models
from django.utils import timezone


def private_storage():
    return FileSystemStorage(location=settings.BASE_DIR / 'private_media')


class Authority(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    focus = models.CharField(max_length=200, blank=True)

    class Meta:
        verbose_name_plural = "Authorities"

    def __str__(self):
        return self.name


class Report(models.Model):
    STATUS_CHOICES = [
        ('submitted', 'Submitted'),
        ('forwarded', 'Forwarded'),
        ('resolved', 'Resolved'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    authority = models.ForeignKey(Authority, on_delete=models.SET_NULL, null=True)
    image = models.ImageField(upload_to='reports/')
    description = models.TextField()
    location_text = models.CharField(max_length=200)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='submitted')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report {self.id} - {self.location_text}"


class Subscription(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    expires_at = models.DateTimeField()

    def is_active(self):
        return self.expires_at > timezone.now()

    def __str__(self):
        return f"{self.user.username} until {self.expires_at:%Y-%m-%d}"


class MapAsset(models.Model):
    title = models.CharField(max_length=100)
    simplified_image = models.ImageField(upload_to='maps/', storage=private_storage)
    detailed_image = models.ImageField(upload_to='maps/', storage=private_storage, blank=True)
    south = models.FloatField()
    west = models.FloatField()
    north = models.FloatField()
    east = models.FloatField()

    def __str__(self):
        return self.title


class Statistic(models.Model):
    label = models.CharField(max_length=100)
    value = models.PositiveIntegerField()
    source_note = models.CharField(max_length=300, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.label}: {self.value}"