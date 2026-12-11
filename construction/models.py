from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.storage import FileSystemStorage
from django.db import models
from django.utils import timezone


def private_storage():
    return FileSystemStorage(location=settings.BASE_DIR / 'private_media')


class Authority(models.Model):
    name = models.CharField(max_length=150)
    code = models.CharField(max_length=20, blank=True)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True)
    focus = models.CharField(max_length=200, blank=True)
    jurisdiction = models.CharField(max_length=200, blank=True)
    is_synthetic_contact = models.BooleanField(default=True)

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
    issue_type = models.CharField(max_length=100, default='Structural Crack')
    severity_code = models.PositiveSmallIntegerField(default=3)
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


class MpesaTransaction(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='mpesa_transactions')
    phone_number = models.CharField(max_length=20)
    amount = models.PositiveIntegerField(default=100)
    merchant_request_id = models.CharField(max_length=100, blank=True)
    checkout_request_id = models.CharField(max_length=100, unique=True)
    mpesa_receipt_number = models.CharField(max_length=60, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    result_desc = models.CharField(max_length=255, blank=True)
    mode = models.CharField(max_length=30, default='sandbox_simulator')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"M-Pesa {self.checkout_request_id} ({self.status})"


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    subject = models.CharField(max_length=150)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.subject} - {self.name}"