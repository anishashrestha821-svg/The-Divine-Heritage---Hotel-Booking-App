from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status

from .models import UserProfile


class UsersTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_user_registration_success(self):
        response = self.client.post('/api/users/register/', {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'password123'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username='testuser').exists())

    def test_user_registration_duplicate_username(self):
        User.objects.create_user(username='existinguser', password='password123')
        response = self.client.post('/api/users/register/', {
            'username': 'existinguser',
            'email': 'existing@example.com',
            'password': 'password123'
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_login_success(self):
        User.objects.create_user(username='loginuser', password='password123')
        response = self.client.post('/api/users/login/', {
            'username': 'loginuser',
            'password': 'password123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)

    def test_user_login_invalid_credentials(self):
        User.objects.create_user(username='loginuser', password='password123')
        response = self.client.post('/api/users/login/', {
            'username': 'loginuser',
            'password': 'wrongpassword'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class UserProfileTests(TestCase):
    """Tests for the UserProfile model and signal."""

    def test_profile_auto_created_on_user_creation(self):
        """UserProfile should be automatically created when a User is created."""
        user = User.objects.create_user(username='newuser', password='pass123')
        self.assertTrue(hasattr(user, 'profile'))
        self.assertEqual(user.profile.role, 'user')

    def test_default_role_is_user(self):
        """New users should default to the 'user' role."""
        user = User.objects.create_user(username='guestuser', password='pass123')
        self.assertEqual(user.profile.role, 'user')

    def test_manager_role(self):
        """Setting role to manager should work."""
        user = User.objects.create_user(username='mgr', password='pass123', is_staff=True)
        user.profile.role = 'manager'
        user.profile.save()
        self.assertEqual(user.profile.role, 'manager')

    def test_staff_role(self):
        """Setting role to staff should work."""
        user = User.objects.create_user(username='staffuser', password='pass123', is_staff=True)
        user.profile.role = 'staff'
        user.profile.save()
        self.assertEqual(user.profile.role, 'staff')

    def test_profile_str(self):
        """Profile __str__ should show username and role."""
        user = User.objects.create_user(username='strtest', password='pass123')
        self.assertIn('strtest', str(user.profile))
        self.assertIn('User', str(user.profile))


class RoleInAPITests(TestCase):
    """Tests that the API returns correct role information."""

    def setUp(self):
        self.client = APIClient()

    def test_guest_role_in_login_response(self):
        """Regular user should get 'Guest' role in login response."""
        User.objects.create_user(username='guest', password='pass123')
        response = self.client.post('/api/users/login/', {
            'username': 'guest',
            'password': 'pass123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['role'], 'Guest')

    def test_staff_role_in_login_response(self):
        """Staff user should get 'Staff' role in login response."""
        user = User.objects.create_user(username='staff', password='pass123', is_staff=True)
        user.profile.role = 'staff'
        user.profile.save()
        response = self.client.post('/api/users/login/', {
            'username': 'staff',
            'password': 'pass123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['role'], 'Staff')

    def test_manager_role_in_login_response(self):
        """Manager user should get 'Manager' role in login response."""
        user = User.objects.create_user(username='manager', password='pass123', is_staff=True)
        user.profile.role = 'manager'
        user.profile.save()
        response = self.client.post('/api/users/login/', {
            'username': 'manager',
            'password': 'pass123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['role'], 'Manager')

    def test_admin_role_in_login_response(self):
        """Superuser should get 'Admin' role in login response."""
        User.objects.create_superuser(username='admin', password='pass123')
        response = self.client.post('/api/users/login/', {
            'username': 'admin',
            'password': 'pass123'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['role'], 'Admin')

    def test_me_endpoint_returns_role(self):
        """The /me/ endpoint should return the correct role."""
        user = User.objects.create_user(username='metest', password='pass123')
        from rest_framework.authtoken.models import Token
        token, _ = Token.objects.get_or_create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        response = self.client.get('/api/users/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['role'], 'Guest')

    def test_register_returns_guest_role(self):
        """Newly registered user should get 'Guest' role."""
        response = self.client.post('/api/users/register/', {
            'username': 'newreg',
            'email': 'new@test.com',
            'password': 'pass123'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['user']['role'], 'Guest')


class ManagerAdminAccessTests(TestCase):
    """Tests for manager restrictions in Django admin."""

    def setUp(self):
        self.client = APIClient()

        # Create a superadmin
        self.superadmin = User.objects.create_superuser(
            username='superadmin', password='super123'
        )

        # Create a manager
        self.manager = User.objects.create_user(
            username='manager', password='mgr123', is_staff=True
        )
        self.manager.profile.role = 'manager'
        self.manager.profile.save()

        # Create a regular user
        self.regular_user = User.objects.create_user(
            username='regular', password='reg123'
        )

    def test_manager_can_access_admin(self):
        """Manager should be able to log into Django admin."""
        self.client.login(username='manager', password='mgr123')
        response = self.client.get('/admin/')
        self.assertEqual(response.status_code, 200)

    def test_regular_user_cannot_access_admin(self):
        """Regular user should not be able to access Django admin."""
        self.client.login(username='regular', password='reg123')
        response = self.client.get('/admin/')
        # Should redirect to login page
        self.assertEqual(response.status_code, 302)

    def test_manager_cannot_see_superusers(self):
        """Manager should not see superuser accounts in user list."""
        self.client.login(username='manager', password='mgr123')
        response = self.client.get('/admin/auth/user/')
        self.assertEqual(response.status_code, 200)
        # The superadmin should not appear in the response
        self.assertNotContains(response, 'superadmin')

    def test_manager_cannot_delete_users(self):
        """Manager should not have delete permission for users."""
        self.client.login(username='manager', password='mgr123')
        response = self.client.post(
            f'/admin/auth/user/{self.regular_user.pk}/delete/',
            follow=True
        )
        # Should be forbidden (403) or redirect
        self.assertIn(response.status_code, [403, 200])
        # User should still exist
        self.assertTrue(User.objects.filter(username='regular').exists())
