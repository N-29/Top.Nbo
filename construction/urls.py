from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import AuthorityListView, RegisterView, ReportListCreateView, stats
from .map_views import subscription_status, simulate_payment, map_info, map_image

urlpatterns = [
    path('authorities/', AuthorityListView.as_view()),
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', TokenObtainPairView.as_view()),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('reports/', ReportListCreateView.as_view()),
    path('stats/', stats),
    path('subscription/', subscription_status),
    path('subscription/simulate/', simulate_payment),
    path('map/', map_info),
    path('map/image/<str:kind>/', map_image),
]