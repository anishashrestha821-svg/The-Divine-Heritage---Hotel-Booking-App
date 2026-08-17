from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth.models import User
from users.models import UserProfile


class Command(BaseCommand):
    help = 'Create a manager (sub-admin) user with Django admin access'

    def add_arguments(self, parser):
        parser.add_argument('--username', type=str, required=True, help='Manager username')
        parser.add_argument('--password', type=str, required=True, help='Manager password')
        parser.add_argument('--email', type=str, default='', help='Manager email (optional)')

    def handle(self, *args, **options):
        username = options['username']
        password = options['password']
        email = options.get('email', '')

        if User.objects.filter(username=username).exists():
            raise CommandError(f'User "{username}" already exists.')

        # Create the user with is_staff=True for Django admin access
        user = User.objects.create_user(
            username=username,
            password=password,
            email=email,
            is_staff=True,
            is_superuser=False,
        )

        # Set the role to manager
        # The signal creates the profile automatically, so we just update it
        profile, created = UserProfile.objects.get_or_create(user=user)
        profile.role = 'manager'
        profile.save()

        self.stdout.write(self.style.SUCCESS(
            f'Manager "{username}" created successfully.\n'
            f'  - is_staff: True (Django admin access)\n'
            f'  - is_superuser: False\n'
            f'  - role: Manager\n'
            f'  - Login at /admin/ to manage hotel and users.'
        ))
