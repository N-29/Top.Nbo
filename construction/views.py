from django.contrib.auth.models import User
from django.core.mail import EmailMessage
from django.db.models import Count
from django.http import FileResponse
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from .models import Authority, ContactMessage, Report, Subscription, Statistic
from .spreadsheet import export_consumers_spreadsheet
from .serializers import (
    AuthoritySerializer,
    ContactMessageSerializer,
    RegisterSerializer,
    ReportSerializer,
)


class AuthorityListView(generics.ListAPIView):
    queryset = Authority.objects.all().order_by('id')
    serializer_class = AuthoritySerializer
    permission_classes = [permissions.AllowAny]


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class ContactCreateView(generics.CreateAPIView):
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [permissions.AllowAny]


class ReportListCreateView(generics.ListCreateAPIView):
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Report.objects.filter(user=self.request.user).select_related('authority').order_by('-created_at')

    def perform_create(self, serializer):
        report = serializer.save(user=self.request.user)
        self.forward_to_authority(report)

    def forward_to_authority(self, report):
        if not report.authority:
            return
        body = (
            f"A resident has reported a structural concern via Top.Nbo.\n\n"
            f"Issue Type: {report.issue_type}\n"
            f"Severity Code: Code {report.severity_code} / 5\n"
            f"Location: {report.location_text}\n"
            f"Coordinates: {report.latitude}, {report.longitude}\n"
            f"Description: {report.description}\n"
            f"Reported by: {report.user.username}\n"
        )
        email = EmailMessage(
            subject=f"Top.Nbo report #{report.id} (Code {report.severity_code}): {report.location_text}",
            body=body,
            to=[report.authority.email],
        )
        if report.image:
            email.attach_file(report.image.path)
        try:
            email.send()
            report.status = 'forwarded'
            report.save()
        except Exception as e:
            print("Email failed:", e)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def current_user(request):
    sub = Subscription.objects.filter(user=request.user).first()
    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
        'subscription_active': bool(sub and sub.is_active()),
        'expires_at': sub.expires_at if sub else None,
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def stats(request):
    recorded = [
        {
            'label': s.label,
            'value': s.value,
            'source_note': s.source_note,
        }
        for s in Statistic.objects.all().order_by('id')
    ]
    severity_counts = list(
        Report.objects.values('severity_code')
        .annotate(count=Count('id'))
        .order_by('severity_code')
    )
    return Response({
        'statistics': recorded,
        'reports_filed': Report.objects.count(),
        'authorities_linked': Authority.objects.count(),
        'active_subscribers': Subscription.objects.filter(
            expires_at__gt=timezone.now()
        ).count(),
        'severity_breakdown': severity_counts,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAdminUser])
def export_consumers_download(request):
    xlsx_path, _ = export_consumers_spreadsheet()
    return FileResponse(
        xlsx_path.open('rb'),
        as_attachment=True,
        filename='Top.Nbo Consumers.xlsx',
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
