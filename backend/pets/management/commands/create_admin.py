from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from pets.models import UserProfile


class Command(BaseCommand):
    help = 'Crea un usuario administrador'

    def add_arguments(self, parser):
        parser.add_argument('--username', type=str, default='admin')
        parser.add_argument('--email', type=str, default='admin@arkaiv.com')
        parser.add_argument('--password', type=str, default='admin123')
        parser.add_argument('--first_name', type=str, default='Admin')
        parser.add_argument('--last_name', type=str, default='Arkaiv')

    def handle(self, *args, **options):
        username = options['username']
        email = options['email']
        password = options['password']
        first_name = options['first_name']
        last_name = options['last_name']

        # Verificar si ya existe
        if User.objects.filter(username=username).exists():
            user = User.objects.get(username=username)
            self.stdout.write(
                self.style.WARNING(f'Usuario {username} ya existe.')
            )
        else:
            # Crear usuario
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name
            )
            self.stdout.write(
                self.style.SUCCESS(f'Usuario {username} creado exitosamente.')
            )

        # Actualizar o crear perfil como admin
        if hasattr(user, 'profile'):
            user.profile.role = 'admin'
            user.profile.save()
        else:
            UserProfile.objects.create(user=user, role='admin')
        
        self.stdout.write(
            self.style.SUCCESS(f'Usuario {username} configurado como administrador.')
        )
        self.stdout.write(
            self.style.SUCCESS(f'Credenciales: {username} / {password}')
        )
