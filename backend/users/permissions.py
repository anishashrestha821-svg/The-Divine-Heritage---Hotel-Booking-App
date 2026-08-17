from rest_framework.permissions import BasePermission


class IsManager(BasePermission):
    """
    Allows access only to users with the 'manager' role.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        try:
            return request.user.profile.role == 'manager'
        except Exception:
            return False


class IsStaffOrManager(BasePermission):
    """
    Allows access to users with 'staff' or 'manager' role,
    or superusers.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True
        try:
            return request.user.profile.role in ('staff', 'manager')
        except Exception:
            return False


class IsSuperAdmin(BasePermission):
    """
    Allows access only to superusers.
    """

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.is_superuser
