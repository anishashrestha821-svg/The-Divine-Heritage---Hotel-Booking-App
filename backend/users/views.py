from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate

from .serializers import RegisterSerializer
from .models import UserProfile


def get_user_role(user):
    """
    Return the role string based on the role hierarchy:
    1. Superuser → 'Admin'
    2. Manager (profile.role == 'manager') → 'Manager'
    3. Staff (profile.role == 'staff') → 'Staff'
    4. Otherwise → 'Guest'
    """
    if user.is_superuser:
        return 'Admin'
    try:
        role = user.profile.role
        if role == 'manager':
            return 'Manager'
        elif role == 'staff':
            return 'Staff'
    except UserProfile.DoesNotExist:
        pass
    return 'Guest'


def get_user_data(user):
    """Return user data dict including role information."""
    role = get_user_role(user)
    return {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'role': role,
    }


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)

            return Response(
                {
                    'message': 'User registered successfully',
                    'token': token.key,
                    'user': get_user_data(user)
                },
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username or not password:
            return Response(
                {'message': 'Username and password are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(
            username=username,
            password=password
        )

        if user is not None:
            token, created = Token.objects.get_or_create(
                user=user
            )

            return Response({
                'message': 'Login successful',
                'token': token.key,
                'user': get_user_data(user)
            })

        return Response(
            {
                'message': 'Invalid username or password'
            },
            status=status.HTTP_401_UNAUTHORIZED
        )


class MeView(APIView):
    def get(self, request):
        if not request.user.is_authenticated:
            return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(get_user_data(request.user))

    def patch(self, request):
        if not request.user.is_authenticated:
            return Response({'error': 'Not authenticated'}, status=status.HTTP_401_UNAUTHORIZED)
        user = request.user
        email = request.data.get('email')
        first_name = request.data.get('first_name')
        last_name = request.data.get('last_name')

        if email is not None:
            user.email = email.strip()
        if first_name is not None:
            user.first_name = first_name.strip()
        if last_name is not None:
            user.last_name = last_name.strip()

        user.save()
        return Response({
            'message': 'Profile updated successfully',
            'user': get_user_data(user)
        })