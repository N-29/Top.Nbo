from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Authority, Report


class AuthoritySerializer(serializers.ModelSerializer):
    class Meta:
        model = Authority
        fields = ['id', 'name', 'email', 'focus']


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ['id', 'authority', 'image', 'description',
                  'location_text', 'latitude', 'longitude',
                  'status', 'created_at']
        read_only_fields = ['status', 'created_at']
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)