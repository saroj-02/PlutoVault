from django.urls import path, include

from rest_framework.routers import DefaultRouter

from .views import (
    RegisterView,
    CustomTokenObtainPairView,
    EntertainmentViewSet,
    DocumentUploadView,
    BulkEntertainmentImportView,
    DashboardStatsView
)

from rest_framework_simplejwt.views import (
    TokenRefreshView
)


# ============================================================
# ROUTER
# ============================================================

router = DefaultRouter()

router.register(
    r'entertainment',
    EntertainmentViewSet,
    basename='entertainment'
)


# ============================================================
# URLS
# ============================================================

urlpatterns = [

    # Authentication
    path(
        'auth/register/',
        RegisterView.as_view(),
        name='register'
    ),

    path(
        'auth/login/',
        CustomTokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    path(
        'auth/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Document upload
    path(
        'upload/',
        DocumentUploadView.as_view(),
        name='document_upload'
    ),

    # Bulk entertainment import
    path(
        'entertainment/bulk-import/',
        BulkEntertainmentImportView.as_view(),
        name='entertainment_bulk_import'
    ),

    # Dashboard
    path(
        'dashboard/stats/',
        DashboardStatsView.as_view(),
        name='dashboard_stats'
    ),

    # Entertainment CRUD
    path(
        '',
        include(router.urls)
    ),
]