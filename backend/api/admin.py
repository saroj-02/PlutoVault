from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import (
    CustomUser,
    Entertainment,
    UploadedDocument,
)


# ============================================================
# CUSTOM USER ADMIN
# ============================================================

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):

    list_display = (
        'username',
        'email',
        'is_staff',
        'is_superuser',
        'is_active',
        'date_joined',
    )

    list_filter = (
        'is_staff',
        'is_superuser',
        'is_active',
    )

    search_fields = (
        'username',
        'email',
    )

    ordering = (
        'username',
    )


# ============================================================
# ENTERTAINMENT ADMIN
# ============================================================

@admin.register(Entertainment)
class EntertainmentAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'category',
        'status',
        'rating',
        'release_year',
        'user',
        'created_at',
    )

    list_filter = (
        'category',
        'status',
        'release_year',
    )

    search_fields = (
        'title',
        'genres',
        'description',
        'personal_notes',
        'user__username',
        'user__email',
    )

    ordering = (
        '-created_at',
    )

    list_per_page = 50


# ============================================================
# UPLOADED DOCUMENT ADMIN
# ============================================================

@admin.register(UploadedDocument)
class UploadedDocumentAdmin(admin.ModelAdmin):

    list_display = (
        'file',
        'user',
        'uploaded_at',
    )

    list_filter = (
        'uploaded_at',
    )

    search_fields = (
        'file',
        'user__username',
        'user__email',
    )

    ordering = (
        '-uploaded_at',
    )