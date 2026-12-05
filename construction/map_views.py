from datetime import timedelta

from django.conf import settings
from django.http import FileResponse, Http404
from django.utils import timezone
from rest_framework import permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import MapAsset, Subscription


def user_is_subscribed(user):
    sub = Subscription.objects.filter(user=user).first()
    return bool(sub and sub.is_active())


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def subscription_status(request):
    sub = Subscription.objects.filter(user=request.user).first()
    return Response({
        'active': bool(sub and sub.is_active()),
        'expires_at': sub.expires_at if sub else None,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def simulate_payment(request):
    if not settings.DEMO_PAYMENTS:
        return Response({'detail': 'Demo payments are disabled.'}, status=403)
    sub, _ = Subscription.objects.get_or_create(
        user=request.user, defaults={'expires_at': timezone.now()}
    )
    start = max(sub.expires_at, timezone.now())
    sub.expires_at = start + timedelta(days=30)
    sub.save()
    return Response({'active': True, 'expires_at': sub.expires_at})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def map_info(request):
    if not user_is_subscribed(request.user):
        return Response({'detail': 'An active subscription is required.'}, status=403)
    asset = MapAsset.objects.first()
    if not asset:
        raise Http404('No map has been uploaded yet.')
    return Response({
        'title': asset.title,
        'bounds': {
            'south': asset.south, 'west': asset.west,
            'north': asset.north, 'east': asset.east,
        },
        'has_detailed': bool(asset.detailed_image),
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def map_image(request, kind):
    if not user_is_subscribed(request.user):
        return Response({'detail': 'An active subscription is required.'}, status=403)
    asset = MapAsset.objects.first()
    if not asset or kind not in ('simplified', 'detailed'):
        raise Http404
    field = asset.simplified_image if kind == 'simplified' else asset.detailed_image
    if not field:
        raise Http404
    return FileResponse(field.open('rb'))