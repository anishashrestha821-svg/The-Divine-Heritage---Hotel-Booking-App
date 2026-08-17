from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User, Group
from .models import UserProfile


# ─────────────────────────────────────────────
# INLINE: UserProfile on the User admin page
# ─────────────────────────────────────────────

class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name = 'Role & Profile'
    verbose_name_plural = 'Role & Profile'
    fk_name = 'user'

    def get_fields(self, request, obj=None):
        """Managers can only assign 'user' or 'staff' roles."""
        return ('role',)

    def formfield_for_choice_field(self, db_field, request, **kwargs):
        """Restrict role choices for non-superuser managers."""
        if db_field.name == 'role' and not request.user.is_superuser:
            kwargs['choices'] = [
                ('user', 'User'),
                ('staff', 'Staff'),
            ]
        return super().formfield_for_choice_field(db_field, request, **kwargs)


# ─────────────────────────────────────────────
# CUSTOM USER ADMIN
# ─────────────────────────────────────────────

# Unregister the default UserAdmin so we can register our own
admin.site.unregister(User)

# Unregister Group — managers don't need to manage groups,
# and superadmins can re-register if needed
admin.site.unregister(Group)


@admin.register(User)
class CustomUserAdmin(BaseUserAdmin):
    """
    Custom User admin that restricts manager (sub-admin) access:
    - Managers CAN: view/add/change users, set roles (user/staff)
    - Managers CANNOT: see superusers, delete users, grant superuser/manager status
    - Superadmins: full unrestricted access
    """

    inlines = [UserProfileInline]

    # Default list display
    list_display = (
        'username', 'email', 'first_name', 'last_name',
        'get_role', 'is_staff', 'is_active',
    )
    list_filter = ('is_staff', 'is_active', 'profile__role')
    search_fields = ('username', 'email', 'first_name', 'last_name')

    def get_role(self, obj):
        """Display the user's role from their profile."""
        try:
            return obj.profile.get_role_display()
        except UserProfile.DoesNotExist:
            return 'User'
    get_role.short_description = 'Role'
    get_role.admin_order_field = 'profile__role'

    # ── Fieldsets ──────────────────────────────

    # Full fieldsets for superadmin
    superadmin_fieldsets = (
        (None, {
            'fields': ('username', 'password'),
        }),
        ('Personal Info', {
            'fields': ('first_name', 'last_name', 'email'),
        }),
        ('Permissions', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
        }),
        ('Important Dates', {
            'fields': ('last_login', 'date_joined'),
            'classes': ('collapse',),
        }),
    )

    # Restricted fieldsets for managers — no superuser/permissions
    manager_fieldsets = (
        (None, {
            'fields': ('username', 'password'),
        }),
        ('Personal Info', {
            'fields': ('first_name', 'last_name', 'email'),
        }),
        ('Status', {
            'fields': ('is_active',),
            'description': 'Staff status and role are managed via the Role & Profile section below.',
        }),
    )

    # Add fieldsets (when creating a new user)
    superadmin_add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'password1', 'password2'),
        }),
    )

    manager_add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('username', 'password1', 'password2'),
        }),
    )

    def get_fieldsets(self, request, obj=None):
        if not obj:
            # Adding a new user
            if request.user.is_superuser:
                return self.superadmin_add_fieldsets
            return self.manager_add_fieldsets
        # Editing existing user
        if request.user.is_superuser:
            return self.superadmin_fieldsets
        return self.manager_fieldsets

    def get_readonly_fields(self, request, obj=None):
        """Managers cannot change is_staff directly — it's auto-set from role."""
        if not request.user.is_superuser:
            return ('is_staff', 'is_superuser', 'last_login', 'date_joined')
        return ('last_login', 'date_joined')

    # ── Queryset Filtering ────────────────────

    def get_queryset(self, request):
        """Managers cannot see superuser accounts."""
        qs = super().get_queryset(request)
        if not request.user.is_superuser:
            qs = qs.filter(is_superuser=False)
        return qs

    # ── Permission Restrictions ───────────────

    def has_module_permission(self, request):
        """Managers and superadmins can see the Users section in admin."""
        return request.user.is_active and request.user.is_staff

    def has_view_permission(self, request, obj=None):
        """Managers and superadmins can view users."""
        return request.user.is_active and request.user.is_staff

    def has_delete_permission(self, request, obj=None):
        """Only superadmins can delete users."""
        return request.user.is_superuser

    def has_add_permission(self, request):
        """Managers and superadmins can add users."""
        return request.user.is_active and request.user.is_staff

    def has_change_permission(self, request, obj=None):
        """Managers and superadmins can change users."""
        if obj and not request.user.is_superuser:
            # Managers cannot edit superuser accounts (safety net)
            if obj.is_superuser:
                return False
        return request.user.is_active and request.user.is_staff

    # ── Save Hook ─────────────────────────────

    def save_model(self, request, obj, form, change):
        """Auto-set is_staff based on role after save."""
        super().save_model(request, obj, form, change)

    def save_related(self, request, form, formsets, change):
        """After saving the inline (UserProfile), sync is_staff flag."""
        super().save_related(request, form, formsets, change)
        user = form.instance
        try:
            profile = user.profile
            if profile.role in ('staff', 'manager'):
                if not user.is_staff:
                    user.is_staff = True
                    user.save(update_fields=['is_staff'])
            elif profile.role == 'user':
                if user.is_staff and not user.is_superuser:
                    user.is_staff = False
                    user.save(update_fields=['is_staff'])
        except UserProfile.DoesNotExist:
            pass


# ─────────────────────────────────────────────
# Register Group back for superadmins only
# (via a proxy so we can control visibility)
# ─────────────────────────────────────────────

class GroupAdmin(admin.ModelAdmin):
    """Only visible to superadmins."""

    def has_module_permission(self, request):
        return request.user.is_superuser

    def has_view_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_add_permission(self, request):
        return request.user.is_superuser

    def has_change_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser


admin.site.register(Group, GroupAdmin)