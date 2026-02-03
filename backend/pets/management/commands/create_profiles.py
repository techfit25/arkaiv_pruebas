from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from pets.models import UserProfile


class Command(BaseCommand):
    help = 'Crea perfiles para usuarios existentes que no lo tengan'

    def handle(self, *args, **options):
        users_without_profile = User.objects.filter(profile__isnull=True)
        count = 0
        
        for user in users_without_profile:
            UserProfile.objects.create(user=user, role='owner')
            count += 1
            self.stdout.write(
                self.style.SUCCESS(f'Perfil creado para {user.username}')
            )
        
        if count == 0:
            self.stdout.write(
                self.style.SUCCESS('Todos los usuarios ya tienen perfil.')
            )
        else:
            self.stdout.write(
                self.style.SUCCESS(f'Se crearon {count} perfiles.')
            )
