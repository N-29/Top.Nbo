from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Authority, ContactMessage, Report


class AuthoritySerializer(serializers.ModelSerializer):
    class Meta:
        model = Authority
        fields = [
            'id',
            'name',
            'code',
            'email',
            'phone',
            'focus',
            'jurisdiction',
            'is_synthetic_contact',
        ]


class ReportSerializer(serializers.ModelSerializer):
    authority_name = serializers.CharField(source='authority.name', read_only=True)
    authority_code = serializers.CharField(source='authority.code', read_only=True)

    class Meta:
        model = Report
        fields = [
            'id',
            'authority',
            'authority_name',
            'authority_code',
            'image',
            'issue_type',
            'severity_code',
            'description',
            'location_text',
            'latitude',
            'longitude',
            'status',
            'created_at',
        ]
        read_only_fields = ['status', 'created_at', 'authority_name', 'authority_code']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'subject', 'message', 'created_at']
        read_only_fields = ['created_at']
