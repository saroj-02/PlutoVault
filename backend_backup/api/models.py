from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models.functions import Lower


class CustomUser(AbstractUser):
    # Make email unique so one email = one account
    email = models.EmailField(unique=True)

    def save(self, *args, **kwargs):
        # Normalize username to lowercase
        if self.username:
            self.username = self.username.lower()

        super().save(*args, **kwargs)


class Entertainment(models.Model):
    CATEGORY_CHOICES = [
        ('Movie', 'Movie'),
        ('Series', 'Series'),
        ('Anime', 'Anime'),
    ]

    STATUS_CHOICES = [
        ('New', 'New'),
        ('In Progress', 'In Progress'),
        ('Completed', 'Completed'),
    ]

    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE,
        related_name='entertainments'
    )

    title = models.CharField(
        max_length=255
    )

    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='New'
    )

    rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True
    )

    release_year = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    genres = models.CharField(
        max_length=255,
        blank=True
    )

    progress = models.CharField(
        max_length=100,
        blank=True,
        help_text="e.g., 'Season 1 Episode 4' or '50%'"
    )

    personal_notes = models.TextField(
        blank=True
    )

    poster = models.ImageField(
        upload_to='posters/',
        null=True,
        blank=True
    )

    description = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ['-created_at']

        constraints = [
            models.UniqueConstraint(
                Lower('title'),
                'category',
                'user',
                name='unique_user_category_title'
            )
        ]

    def save(self, *args, **kwargs):
        # Always remove unnecessary spaces around title
        if self.title:
            self.title = self.title.strip()

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class UploadedDocument(models.Model):
    user = models.ForeignKey(
        CustomUser,
        on_delete=models.CASCADE
    )

    file = models.FileField(
        upload_to='uploads/'
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return (
            f"Document {self.pk} "
            f"uploaded by {self.user.username}"
        )