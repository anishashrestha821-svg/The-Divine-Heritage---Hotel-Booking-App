from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver


class UserProfile(models.Model):
    """
    Extends Django's built-in User model with a role field.
    Roles:
        - user: Regular guest (no admin access)
        - staff: Hotel staff (frontend dashboard only)
        - manager: Sub-admin (Django admin access, below superadmin)
    """

    ROLE_CHOICES = [
        ('user', 'User'),
        ('staff', 'Staff'),
        ('manager', 'Manager'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='user'
    )

    def __str__(self):
        return f"{self.user.username} — {self.get_role_display()}"

    class Meta:
        verbose_name = 'User Profile'
        verbose_name_plural = 'User Profiles'


@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    """
    Auto-create a UserProfile when a new User is created.
    If the profile already exists, just save it.
    """
    if created:
        UserProfile.objects.get_or_create(user=instance)
    else:
        # Ensure a profile exists even for pre-existing users
        UserProfile.objects.get_or_create(user=instance)
