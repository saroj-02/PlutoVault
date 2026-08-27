from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.db import IntegrityError
import re

from .models import Entertainment, UploadedDocument

from rest_framework_simplejwt.serializers import (
    TokenObtainPairSerializer
)


User = get_user_model()


# ============================================================
# LOGIN SERIALIZER
# ============================================================

class CustomTokenObtainPairSerializer(
    TokenObtainPairSerializer
):

    def validate(self, attrs):
        attrs['username'] = (
            attrs['username']
            .strip()
            .lower()
        )

        data = super().validate(attrs)

        data.update({
            'username': self.user.username
        })

        return data


# ============================================================
# USER SERIALIZER
# ============================================================

class UserSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User

        fields = (
            'id',
            'username',
            'email',
            'password'
        )

    def create(self, validated_data):

        username = (
            validated_data['username']
            .strip()
            .lower()
        )

        email = (
            validated_data.get('email', '')
            .strip()
            .lower()
        )

        password = validated_data['password']

        # ----------------------------------------------------
        # USERNAME VALIDATION
        # ----------------------------------------------------

        if not re.fullmatch(
            r'[a-z][a-z0-9]+',
            username
        ):
            raise serializers.ValidationError({
                'username':
                    'Username must start with a letter '
                    'and contain only lowercase letters '
                    'and numbers.'
            })

        # ----------------------------------------------------
        # PASSWORD VALIDATION
        # ----------------------------------------------------

        if len(password) < 8:
            raise serializers.ValidationError({
                'password':
                    'Password must be at least 8 characters long.'
            })

        if not re.search(r'[A-Z]', password):
            raise serializers.ValidationError({
                'password':
                    'Password must contain at least one '
                    'uppercase letter.'
            })

        if not re.search(r'[a-z]', password):
            raise serializers.ValidationError({
                'password':
                    'Password must contain at least one '
                    'lowercase letter.'
            })

        if not re.search(r'\d', password):
            raise serializers.ValidationError({
                'password':
                    'Password must contain at least one digit.'
            })

        if not re.search(
            r'[!@#$%^&*()_+\-=[\]{};:"\\|,.<>/?]',
            password
        ):
            raise serializers.ValidationError({
                'password':
                    'Password must contain at least one '
                    'special character.'
            })

        # ----------------------------------------------------
        # EXISTING USER CHECK
        # ----------------------------------------------------

        if User.objects.filter(
            username=username
        ).exists():

            raise serializers.ValidationError({
                'username':
                    'A user with that username already exists.'
            })

        if User.objects.filter(
            email=email
        ).exists():

            raise serializers.ValidationError({
                'email':
                    'A user with that email already exists.'
            })

        # ----------------------------------------------------
        # CREATE USER
        # ----------------------------------------------------

        try:

            user = User.objects.create_user(
                username=username,
                email=email,
                password=password
            )

        except IntegrityError as error:

            raise serializers.ValidationError({
                'non_field_errors':
                    str(error)
            })

        return user


# ============================================================
# ENTERTAINMENT SERIALIZER
# ============================================================

class EntertainmentSerializer(serializers.ModelSerializer):

    # MongoDB ObjectId → JSON-safe string
    id = serializers.CharField(read_only=True)

    # MongoDB ObjectId of the user → JSON-safe string
    user = serializers.CharField(
        source='user_id',
        read_only=True
    )

    class Meta:
        model = Entertainment

        fields = (
            'id',
            'user',
            'title',
            'category',
            'status',
            'rating',
            'release_year',
            'genres',
            'progress',
            'personal_notes',
            'poster',
            'description',
            'created_at',
            'updated_at',
        )

        read_only_fields = (
            'id',
            'user',
            'created_at',
            'updated_at',
        )

    def validate(self, attrs):
        request = self.context.get('request')

        if not request or not request.user.is_authenticated:
            return attrs

        user = request.user
        title = attrs.get('title')

        if self.instance:
            if title is None:
                title = self.instance.title

            category = attrs.get(
                'category',
                self.instance.category
            )
        else:
            category = attrs.get('category')

        # Clean title
        if title:
            title = title.strip()
            attrs['title'] = title

        # Duplicate check
        if title and category:
            queryset = Entertainment.objects.filter(
                user=user,
                category=category,
                title__iexact=title
            )

            if self.instance:
                queryset = queryset.exclude(
                    pk=self.instance.pk
                )

            if queryset.exists():
                existing = queryset.first()

                raise serializers.ValidationError({
                    'duplicate': {
                        'message':
                            f'"{title}" already exists '
                            f'in your {category} collection.',
                        'title': existing.title,
                        'category': existing.category,
                        'id': str(existing.id),
                    }
                })

        return attrs


# ============================================================
# UPLOADED DOCUMENT SERIALIZER
# ============================================================

class UploadedDocumentSerializer(serializers.ModelSerializer):

    id = serializers.CharField(read_only=True)

    class Meta:
        model = UploadedDocument

        fields = (
            'id',
            'file',
            'uploaded_at',
        )

        read_only_fields = (
            'id',
            'user',
            'uploaded_at',
        )