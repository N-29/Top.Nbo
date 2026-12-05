from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import AuthorityListView, RegisterView, ReportListCreateView, stats

urlpatterns = [
    path('authorities/', AuthorityListView.as_view()),
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', TokenObtainPairView.as_view()),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('reports/', ReportListCreateView.as_view()),
    path('stats/', stats),
]