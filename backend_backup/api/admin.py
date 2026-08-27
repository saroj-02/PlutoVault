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
        'is_active',
        'date_joined',
    )

    search_fields = (
        'username',
        'email',
    )

    list_filter = (
        'is_staff',
        'is_active',
        'date_joined',
    )

    ordering = (
        '-date_joined',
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
        'user',
        'rating',
        'release_year',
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
    )

    ordering = (
        '-created_at',
    )

    readonly_fields = (
        'created_at',
        'updated_at',
    )


# ============================================================
# UPLOADED DOCUMENT ADMIN
# ============================================================

@admin.register(UploadedDocument)
class UploadedDocumentAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'user',
        'file',
        'uploaded_at',
    )

    list_filter = (
        'uploaded_at',
    )

    search_fields = (
        'user__username',
        'file',
    )

    ordering = (
        '-uploaded_at',
    )

    readonly_fields = (
        'uploaded_at',
    )