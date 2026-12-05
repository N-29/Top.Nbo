from django.contrib.auth.models import User
from django.core.mail import EmailMessage
from django.utils import timezone
from rest_framework import generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from .models import Authority, Report, Subscription, Statistic
from .serializers import AuthoritySerializer, RegisterSerializer, ReportSerializer


class AuthorityListView(generics.ListAPIView):
    queryset = Authority.objects.all()
    serializer_class = AuthoritySerializer
    permission_classes = [permissions.AllowAny]


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class ReportListCreateView(generics.ListCreateAPIView):
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Report.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        report = serializer.save(user=self.request.user)
        self.forward_to_authority(report)

    def forward_to_authority(self, report):
        if not report.authority:
            return
        body = (
            f"A resident has reported a structural concern.\n\n"
            f"Location: {report.location_text}\n"
            f"Coordinates: {report.latitude}, {report.longitude}\n"
            f"Description: {report.description}\n"
            f"Reported by: {report.user.username}\n"
        )
        email = EmailMessage(
            subject=f"Top.Nbo report #{report.id}: {report.location_text}",
            body=body,
            to=[report.authority.email],
        )
        email.attach_file(report.image.path)
        try:
            email.send()
            report.status = 'forwarded'
            report.save()
        except Exception as e:
            print("Email failed:", e)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def stats(request):
    recorded = [
        {
            'label': s.label,
            'value': s.value,
            'source_note': s.source_note,
        }
        for s in Statistic.objects.all()
    ]
    return Response({
        'statistics': recorded,
        'reports_filed': Report.objects.count(),
        'active_subscribers': Subscription.objects.filter(
            expires_at__gt=timezone.now()
        ).count(),
    })