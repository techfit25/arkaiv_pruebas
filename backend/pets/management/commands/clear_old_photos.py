from django.core.management.base import BaseCommand
from pets.models import Pet


class Command(BaseCommand):
    help = 'Limpia las referencias a fotos antiguas que ya no existen'

    def handle(self, *args, **options):
        # Contar mascotas con fotos
        pets_with_photos = Pet.objects.exclude(photo='').count()
        
        self.stdout.write(f'Encontradas {pets_with_photos} mascotas con referencias a fotos')
        
        if pets_with_photos > 0:
            # Limpiar todas las referencias a fotos
            Pet.objects.all().update(photo='')
            
            self.stdout.write(
                self.style.SUCCESS(
                    f'✅ {pets_with_photos} referencias limpiadas exitosamente'
                )
            )
            self.stdout.write(
                self.style.WARNING(
                    '⚠️  Ahora puedes volver a subir las fotos - irán a Cloudinary'
                )
            )
        else:
            self.stdout.write(
                self.style.SUCCESS('✅ No hay referencias antiguas que limpiar')
            )

