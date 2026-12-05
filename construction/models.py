from django.db import models
from django.contrib.auth.models import User


class Authority(models.Model):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    focus = models.CharField(max_length=200, blank=True)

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