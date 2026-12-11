from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    AuthorityListView,
    ContactCreateView,
    RegisterView,
    ReportListCreateView,
    current_user,
    export_consumers_download,
    stats,
)
from .map_views import subscription_status, simulate_payment, map_info, map_image
from .mpesa import (
    mpesa_callback,
    mpesa_config_and_history,
    mpesa_confirm_sandbox,
    mpesa_stk_push,
)

urlpatterns = [
    path('authorities/', AuthorityListView.as_view()),
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', TokenObtainPairView.as_view()),
    path('auth/refresh/', TokenRefreshView.as_view()),
    path('auth/me/', current_user),
    path('contact/', ContactCreateView.as_view()),
    path('reports/', ReportListCreateView.as_view()),
    path('stats/', stats),
    path('consumers/export/', export_consumers_download),
    path('subscription/', subscription_status),
    path('subscription/simulate/', simulate_payment),
    path('mpesa/config/', mpesa_config_and_history),
    path('mpesa/stk-push/', mpesa_stk_push),
    path('mpesa/confirm-sandbox/', mpesa_confirm_sandbox),
    path('mpesa/callback/', mpesa_callback),
    path('map/', map_info),
    path('map/image/<str:kind>/', map_image),
]
