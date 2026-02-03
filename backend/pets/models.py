from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save
from django.dispatch import receiver
from datetime import datetime, timedelta


class UserProfile(models.Model):
    """Perfil extendido de usuario con roles"""
    ROLE_CHOICES = [
        ('owner', 'Dueño'),
        ('daycare', 'Guardería'),
        ('vet', 'Veterinaria'),
        ('admin', 'Administrador'),
    ]
    
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='owner', verbose_name="Rol")
    phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Teléfono")
    address = models.TextField(blank=True, null=True, verbose_name="Dirección")
    
    # Campos específicos para Guardería/Veterinaria
    business_name = models.CharField(max_length=200, blank=True, null=True, verbose_name="Nombre del negocio")
    business_address = models.TextField(blank=True, null=True, verbose_name="Dirección del negocio")
    business_phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Teléfono del negocio")
    business_email = models.EmailField(blank=True, null=True, verbose_name="Email del negocio")
    business_description = models.TextField(blank=True, null=True, verbose_name="Descripción del negocio")
    business_logo = models.ImageField(upload_to='business_logos/', blank=True, null=True, verbose_name="Logo")
    
    # Horarios (para guardería/veterinaria)
    opening_hours = models.CharField(max_length=100, blank=True, null=True, verbose_name="Horario de apertura")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de registro")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Última actualización")
    is_active = models.BooleanField(default=True, verbose_name="¿Está activo?")
    
    class Meta:
        verbose_name = "Perfil de usuario"
        verbose_name_plural = "Perfiles de usuarios"
    
    def __str__(self):
        return f"{self.user.username} - {self.get_role_display()}"
    
    @property
    def is_admin(self):
        return self.role == 'admin'
    
    @property
    def is_daycare(self):
        return self.role == 'daycare'
    
    @property
    def is_vet(self):
        return self.role == 'vet'
    
    @property
    def is_owner(self):
        return self.role == 'owner'


# Signal para crear UserProfile automáticamente
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)

@receiver(post_save, sender=User)
def save_user_profile(sender, instance, **kwargs):
    if hasattr(instance, 'profile'):
        instance.profile.save()


class DaycareAssignment(models.Model):
    """Asignación de mascotas a guarderías"""
    STATUS_CHOICES = [
        ('active', 'Activo'),
        ('inactive', 'Inactivo'),
        ('pending', 'Pendiente'),
    ]
    
    daycare = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='daycare_assignments',
        verbose_name="Guardería",
        limit_choices_to={'profile__role': 'daycare'}
    )
    pet = models.ForeignKey(
        'Pet', 
        on_delete=models.CASCADE, 
        related_name='daycare_assignments',
        verbose_name="Mascota"
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active', verbose_name="Estado")
    
    # Información de la asignación
    start_date = models.DateField(verbose_name="Fecha de inicio")
    end_date = models.DateField(blank=True, null=True, verbose_name="Fecha de fin")
    notes = models.TextField(blank=True, null=True, verbose_name="Notas")
    
    # Permisos de la guardería sobre la mascota
    can_view_medical_history = models.BooleanField(default=True, verbose_name="Ver historial médico")
    can_add_health_records = models.BooleanField(default=False, verbose_name="Agregar registros de salud")
    can_view_owner_contact = models.BooleanField(default=True, verbose_name="Ver contacto del dueño")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de asignación")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Última actualización")
    
    class Meta:
        verbose_name = "Asignación a guardería"
        verbose_name_plural = "Asignaciones a guarderías"
        unique_together = ['daycare', 'pet', 'start_date']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.pet.name} → {self.daycare.profile.business_name or self.daycare.username}"
    
    @property
    def is_active(self):
        today = datetime.now().date()
        if self.end_date:
            return self.start_date <= today <= self.end_date and self.status == 'active'
        return self.start_date <= today and self.status == 'active'


class Pet(models.Model):
    SPECIES_CHOICES = [
        ('dog', 'Perro'),
        ('cat', 'Gato'),
        ('bird', 'Ave'),
        ('rabbit', 'Conejo'),
        ('other', 'Otro'),
    ]
    
    STATUS_CHOICES = [
        ('healthy', 'Saludable'),
        ('treatment', 'En tratamiento'),
        ('recovery', 'En recuperación'),
        ('chronic', 'Condición crónica'),
    ]
    
    GENDER_CHOICES = [
        ('male', 'Macho'),
        ('female', 'Hembra'),
    ]
    
    # Información básica
    name = models.CharField(max_length=100, verbose_name="Nombre")
    species = models.CharField(max_length=20, choices=SPECIES_CHOICES, verbose_name="Especie")
    breed = models.CharField(max_length=100, verbose_name="Raza")
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True, null=True, verbose_name="Género")
    birth_date = models.DateField(blank=True, null=True, verbose_name="Fecha de nacimiento")
    weight = models.DecimalField(max_digits=5, decimal_places=2, verbose_name="Peso (kg)")
    has_chip = models.BooleanField(default=False, verbose_name="¿Tiene chip?")
    chip_number = models.CharField(max_length=50, blank=True, null=True, verbose_name="Número de chip")
    blood_type = models.CharField(max_length=10, blank=True, null=True, verbose_name="Tipo de sangre")
    
    # Relaciones
    owner = models.ForeignKey(User, on_delete=models.CASCADE, verbose_name="Dueño")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='healthy', verbose_name="Estado")
    
    # Archivos
    photo = models.ImageField(upload_to='pets/', blank=True, null=True, verbose_name="Foto")
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de creación")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Última actualización")
    
    class Meta:
        verbose_name = "Mascota"
        verbose_name_plural = "Mascotas"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.get_species_display()})"
    
    @property
    def age(self):
        """Calcula la edad actual de la mascota"""
        if self.birth_date:
            today = datetime.now().date()
            age = today.year - self.birth_date.year
            if today.month < self.birth_date.month or (today.month == self.birth_date.month and today.day < self.birth_date.day):
                age -= 1
            return age
        return None
    
    def get_next_deworming_date(self):
        """Obtiene la fecha de la próxima desparasitación"""
        last_deworming = self.health_records.filter(
            record_type='deworming'
        ).order_by('-date').first()
        
        if last_deworming:
            # Desparasitación cada 3 meses por defecto
            return last_deworming.date + timedelta(days=90)
        return None
    
    def get_next_vaccine_date(self):
        """Obtiene la fecha de la próxima vacuna"""
        last_vaccine = self.health_records.filter(
            record_type='vaccine'
        ).order_by('-date').order_by('-date').first()
        
        if last_vaccine:
            # Vacuna anual por defecto
            return last_vaccine.date + timedelta(days=365)
        return None
    
    def get_upcoming_reminders(self):
        """Obtiene recordatorios próximos (próximos 30 días)"""
        reminders = []
        today = datetime.now().date()
        
        # Verificar desparasitación (desde deworming_records)
        for deworming in self.deworming_records.all():
            if deworming.next_due_date and deworming.next_due_date <= today + timedelta(days=30):
                days_until = (deworming.next_due_date - today).days
                if days_until <= 0:
                    reminders.append({
                        'type': 'deworming',
                        'message': f'Desparasitación de {self.name} ({deworming.product_name}) está atrasada',
                        'days': abs(days_until),
                        'due_date': deworming.next_due_date
                    })
                else:
                    reminders.append({
                        'type': 'deworming',
                        'message': f'Desparasitación de {self.name} ({deworming.product_name}) en {days_until} días',
                        'days': days_until,
                        'due_date': deworming.next_due_date
                    })
        
        # Verificar refuerzos de vacunas
        for vaccine in self.vaccine_records.all():
            # Verificar primer refuerzo
            if vaccine.booster_1_date and vaccine.booster_1_date <= today + timedelta(days=30):
                days_until = (vaccine.booster_1_date - today).days
                if days_until <= 0:
                    reminders.append({
                        'type': 'vaccine',
                        'message': f'1er Refuerzo de {vaccine.vaccine_name} para {self.name} está atrasado',
                        'days': abs(days_until),
                        'due_date': vaccine.booster_1_date
                    })
                else:
                    reminders.append({
                        'type': 'vaccine',
                        'message': f'1er Refuerzo de {vaccine.vaccine_name} para {self.name} en {days_until} días',
                        'days': days_until,
                        'due_date': vaccine.booster_1_date
                    })
            
            # Verificar segundo refuerzo
            if vaccine.booster_2_date and vaccine.booster_2_date <= today + timedelta(days=30):
                days_until = (vaccine.booster_2_date - today).days
                if days_until <= 0:
                    reminders.append({
                        'type': 'vaccine',
                        'message': f'2do Refuerzo de {vaccine.vaccine_name} para {self.name} está atrasado',
                        'days': abs(days_until),
                        'due_date': vaccine.booster_2_date
                    })
                else:
                    reminders.append({
                        'type': 'vaccine',
                        'message': f'2do Refuerzo de {vaccine.vaccine_name} para {self.name} en {days_until} días',
                        'days': days_until,
                        'due_date': vaccine.booster_2_date
                    })
        
        # Verificar citas de seguimiento (health_records con next_due_date)
        for record in self.health_records.filter(next_due_date__isnull=False):
            if record.next_due_date <= today + timedelta(days=30):
                days_until = (record.next_due_date - today).days
                if days_until <= 0:
                    reminders.append({
                        'type': 'checkup',
                        'message': f'Cita de seguimiento para {self.name} está atrasada',
                        'days': abs(days_until),
                        'due_date': record.next_due_date
                    })
                else:
                    reminders.append({
                        'type': 'checkup',
                        'message': f'Cita de seguimiento para {self.name} en {days_until} días',
                        'days': days_until,
                        'due_date': record.next_due_date
                    })
        
        # Ordenar por fecha más cercana
        reminders.sort(key=lambda x: x['days'])
        
        return reminders


class Veterinarian(models.Model):
    """Veterinarios asociados a las mascotas"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='veterinarians', verbose_name="Mascota")
    name = models.CharField(max_length=200, verbose_name="Nombre")
    clinic = models.CharField(max_length=200, blank=True, null=True, verbose_name="Clínica/Hospital")
    phone = models.CharField(max_length=20, verbose_name="Teléfono")
    email = models.EmailField(blank=True, null=True, verbose_name="Email")
    address = models.TextField(blank=True, null=True, verbose_name="Dirección")
    specialty = models.CharField(max_length=100, blank=True, null=True, verbose_name="Especialidad")
    is_primary = models.BooleanField(default=False, verbose_name="¿Es veterinario principal?")
    
    class Meta:
        verbose_name = "Veterinario"
        verbose_name_plural = "Veterinarios"
    
    def __str__(self):
        return f"{self.name} - {self.clinic or 'Sin clínica'}"


class EmergencyContact(models.Model):
    """Contactos de emergencia para la mascota"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='emergency_contacts', verbose_name="Mascota")
    name = models.CharField(max_length=100, verbose_name="Nombre")
    phone = models.CharField(max_length=20, verbose_name="Teléfono")
    relationship = models.CharField(max_length=50, verbose_name="Relación", default="Tutor")
    is_primary = models.BooleanField(default=False, verbose_name="¿Es contacto principal?")
    
    class Meta:
        verbose_name = "Contacto de emergencia"
        verbose_name_plural = "Contactos de emergencia"
    
    def __str__(self):
        return f"{self.name} - {self.phone}"


class Allergy(models.Model):
    """Alergias de la mascota"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='allergies', verbose_name="Mascota")
    name = models.CharField(max_length=100, verbose_name="Nombre de la alergia")
    description = models.TextField(blank=True, null=True, verbose_name="Descripción")
    severity = models.CharField(max_length=20, choices=[
        ('mild', 'Leve'),
        ('moderate', 'Moderada'),
        ('severe', 'Severa')
    ], default='mild', verbose_name="Severidad")
    discovered_date = models.DateField(verbose_name="Fecha de descubrimiento")
    
    class Meta:
        verbose_name = "Alergia"
        verbose_name_plural = "Alergias"
    
    def __str__(self):
        return f"{self.name} - {self.pet.name}"


class FeedingInfo(models.Model):
    """Información de alimentación de la mascota"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='feeding_info', verbose_name="Mascota")
    food_type = models.CharField(max_length=100, verbose_name="Tipo de alimento")
    brand = models.CharField(max_length=100, blank=True, null=True, verbose_name="Marca")
    quantity = models.CharField(max_length=50, verbose_name="Cantidad")
    frequency = models.CharField(max_length=100, verbose_name="Frecuencia")
    special_notes = models.TextField(blank=True, null=True, verbose_name="Notas especiales")
    is_active = models.BooleanField(default=True, verbose_name="¿Está activo?")
    
    class Meta:
        verbose_name = "Información de alimentación"
        verbose_name_plural = "Información de alimentación"
    
    def __str__(self):
        return f"{self.food_type} - {self.pet.name}"


class Alert(models.Model):
    """Alertas para la mascota"""
    ALERT_TYPES = [
        ('lost', 'Mascota perdida'),
        ('transfusion', 'Necesita transfusión'),
        ('medical', 'Alerta médica'),
        ('other', 'Otra')
    ]
    
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='alerts', verbose_name="Mascota")
    alert_type = models.CharField(max_length=20, choices=ALERT_TYPES, verbose_name="Tipo de alerta")
    title = models.CharField(max_length=200, verbose_name="Título")
    description = models.TextField(verbose_name="Descripción")
    is_active = models.BooleanField(default=True, verbose_name="¿Está activa?")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de creación")
    
    class Meta:
        verbose_name = "Alerta"
        verbose_name_plural = "Alertas"
    
    def __str__(self):
        return f"{self.title} - {self.pet.name}"


class HealthRecord(models.Model):
    RECORD_TYPES = [
        ('vaccine', 'Vacuna'),
        ('deworming', 'Desparasitación'),
        ('consultation', 'Consulta'),
        ('treatment', 'Tratamiento'),
        ('surgery', 'Cirugía'),
        ('test', 'Examen'),
        ('other', 'Otro'),
    ]
    
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='health_records', verbose_name="Mascota")
    record_type = models.CharField(max_length=20, choices=RECORD_TYPES, verbose_name="Tipo de registro")
    description = models.TextField(verbose_name="Descripción")
    veterinarian = models.CharField(max_length=200, verbose_name="Veterinario")
    date = models.DateField(verbose_name="Fecha")
    cost = models.DecimalField(max_digits=8, decimal_places=2, blank=True, null=True, verbose_name="Costo")
    notes = models.TextField(blank=True, null=True, verbose_name="Notas adicionales")
    
    # Campos para seguimiento temporal
    next_due_date = models.DateField(blank=True, null=True, verbose_name="Próxima fecha programada")
    reminder_notes = models.TextField(blank=True, null=True, verbose_name="Notas para recordatorio")
    is_recurring = models.BooleanField(default=False, verbose_name="Es recurrente")
    recurrence_months = models.IntegerField(default=0, verbose_name="Meses hasta próxima vez")
    
    # Campos adicionales del MVP
    diagnosis = models.TextField(blank=True, null=True, verbose_name="Diagnóstico")
    treatment = models.TextField(blank=True, null=True, verbose_name="Tratamiento")
    medications = models.TextField(blank=True, null=True, verbose_name="Medicamentos recetados")
    discharge_date = models.DateField(blank=True, null=True, verbose_name="Fecha de alta médica")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de creación")
    
    class Meta:
        verbose_name = "Registro de salud"
        verbose_name_plural = "Registros de salud"
        ordering = ['-date']
    
    def __str__(self):
        return f"{self.pet.name} - {self.get_record_type_display()} ({self.date})"
    
    def save(self, *args, **kwargs):
        # Calcular automáticamente la próxima fecha si es recurrente
        if self.is_recurring and self.recurrence_months > 0:
            from datetime import date
            self.next_due_date = self.date + timedelta(days=self.recurrence_months * 30)
        super().save(*args, **kwargs)
    
    def get_days_until_next(self):
        """Obtiene días hasta la próxima fecha programada"""
        if self.next_due_date:
            today = datetime.now().date()
            delta = self.next_due_date - today
            return delta.days
        return None
    
    def is_overdue(self):
        """Verifica si está atrasado"""
        days_until = self.get_days_until_next()
        return days_until is not None and days_until < 0


class VaccineRecord(models.Model):
    """Registro específico de vacunas con refuerzos"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='vaccine_records', verbose_name="Mascota")
    vaccine_name = models.CharField(max_length=100, verbose_name="Nombre de la vacuna")
    date_administered = models.DateField(verbose_name="Fecha de aplicación")
    has_booster = models.BooleanField(default=False, verbose_name="¿Tiene refuerzo?")
    booster_1_date = models.DateField(blank=True, null=True, verbose_name="Fecha del primer refuerzo")
    booster_2_date = models.DateField(blank=True, null=True, verbose_name="Fecha del segundo refuerzo")
    sticker_photo = models.URLField(blank=True, null=True, verbose_name="Foto del sticker")
    veterinarian = models.CharField(max_length=200, verbose_name="Veterinario")
    notes = models.TextField(blank=True, null=True, verbose_name="Notas")
    
    class Meta:
        verbose_name = "Registro de vacuna"
        verbose_name_plural = "Registros de vacunas"
        ordering = ['-date_administered']
    
    def __str__(self):
        return f"{self.vaccine_name} - {self.pet.name}"


class DewormingRecord(models.Model):
    """Registro específico de desparasitación"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='deworming_records', verbose_name="Mascota")
    product_name = models.CharField(max_length=100, verbose_name="Nombre del producto")
    date_administered = models.DateField(verbose_name="Fecha de aplicación")
    next_due_date = models.DateField(verbose_name="Próxima fecha")
    veterinarian = models.CharField(max_length=200, verbose_name="Veterinario")
    notes = models.TextField(blank=True, null=True, verbose_name="Notas")
    
    class Meta:
        verbose_name = "Registro de desparasitación"
        verbose_name_plural = "Registros de desparasitación"
        ordering = ['-date_administered']
    
    def __str__(self):
        return f"{self.product_name} - {self.pet.name}"


class AlternativeTreatment(models.Model):
    """Tratamientos alternativos para la mascota"""
    pet = models.ForeignKey(Pet, on_delete=models.CASCADE, related_name='alternative_treatments', verbose_name="Mascota")
    treatment_name = models.CharField(max_length=100, verbose_name="Nombre del tratamiento")
    treatment_type = models.CharField(max_length=100, verbose_name="Tipo de tratamiento")
    description = models.TextField(verbose_name="Descripción")
    start_date = models.DateField(verbose_name="Fecha de inicio")
    end_date = models.DateField(blank=True, null=True, verbose_name="Fecha de finalización")
    practitioner = models.CharField(max_length=200, verbose_name="Practicante")
    notes = models.TextField(blank=True, null=True, verbose_name="Notas")
    
    class Meta:
        verbose_name = "Tratamiento alternativo"
        verbose_name_plural = "Tratamientos alternativos"
    
    def __str__(self):
        return f"{self.treatment_name} - {self.pet.name}"


class EmergencyVeterinary(models.Model):
    """Veterinarias de emergencia"""
    name = models.CharField(max_length=200, verbose_name="Nombre de la veterinaria")
    address = models.TextField(verbose_name="Dirección")
    phone = models.CharField(max_length=20, verbose_name="Teléfono")
    emergency_phone = models.CharField(max_length=20, blank=True, null=True, verbose_name="Teléfono de emergencia")
    is_24h = models.BooleanField(default=False, verbose_name="¿Es 24 horas?")
    city = models.CharField(max_length=100, verbose_name="Ciudad")
    
    class Meta:
        verbose_name = "Veterinaria de emergencia"
        verbose_name_plural = "Veterinarias de emergencia"
    
    def __str__(self):
        return f"{self.name} - {self.city}"


class EmergencyTransport(models.Model):
    """Transportes de emergencia"""
    name = models.CharField(max_length=200, verbose_name="Nombre del servicio")
    phone = models.CharField(max_length=20, verbose_name="Teléfono")
    service_type = models.CharField(max_length=100, verbose_name="Tipo de servicio")
    coverage_area = models.CharField(max_length=200, verbose_name="Área de cobertura")
    is_24h = models.BooleanField(default=False, verbose_name="¿Es 24 horas?")
    
    class Meta:
        verbose_name = "Transporte de emergencia"
        verbose_name_plural = "Transportes de emergencia"
    
    def __str__(self):
        return f"{self.name} - {self.service_type}"


class PetInsurance(models.Model):
    """Seguros para mascotas"""
    name = models.CharField(max_length=200, verbose_name="Nombre de la aseguradora")
    logo = models.URLField(blank=True, null=True, verbose_name="Logo")
    website = models.URLField(blank=True, null=True, verbose_name="Sitio web")
    description = models.TextField(blank=True, null=True, verbose_name="Descripción")
    is_partner = models.BooleanField(default=False, verbose_name="¿Es socio?")
    
    class Meta:
        verbose_name = "Seguro para mascotas"
        verbose_name_plural = "Seguros para mascotas"
    
    def __str__(self):
        return self.name


# ============================================
# MODELOS PARA SISTEMA DE RESERVAS DE GUARDERÍA
# ============================================

class DaycareService(models.Model):
    """Servicios y precios ofrecidos por la guardería"""
    SERVICE_TYPE_CHOICES = [
        ('hour', 'Por hora'),
        ('half_day', 'Medio día'),
        ('full_day', 'Día completo'),
        ('week', 'Semana'),
    ]
    
    daycare = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='daycare_services',
        verbose_name="Guardería",
        limit_choices_to={'profile__role': 'daycare'}
    )
    name = models.CharField(max_length=100, verbose_name="Nombre del servicio")
    service_type = models.CharField(
        max_length=20, 
        choices=SERVICE_TYPE_CHOICES, 
        verbose_name="Tipo de servicio"
    )
    price = models.DecimalField(max_digits=8, decimal_places=2, verbose_name="Precio")
    description = models.TextField(blank=True, verbose_name="Descripción")
    is_active = models.BooleanField(default=True, verbose_name="¿Está activo?")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de creación")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Última actualización")
    
    class Meta:
        verbose_name = "Servicio de guardería"
        verbose_name_plural = "Servicios de guardería"
        ordering = ['service_type', 'price']
    
    def __str__(self):
        return f"{self.name} - {self.get_service_type_display()} (${self.price})"


class DaycareCapacity(models.Model):
    """Capacidad y configuración de la guardería"""
    daycare = models.OneToOneField(
        User, 
        on_delete=models.CASCADE, 
        related_name='daycare_capacity',
        verbose_name="Guardería",
        limit_choices_to={'profile__role': 'daycare'}
    )
    max_capacity = models.IntegerField(default=10, verbose_name="Capacidad máxima")
    accepts_dogs = models.BooleanField(default=True, verbose_name="¿Acepta perros?")
    accepts_cats = models.BooleanField(default=True, verbose_name="¿Acepta gatos?")
    accepts_other = models.BooleanField(default=False, verbose_name="¿Acepta otras especies?")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de creación")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Última actualización")
    
    class Meta:
        verbose_name = "Capacidad de guardería"
        verbose_name_plural = "Capacidades de guarderías"
    
    def __str__(self):
        return f"Capacidad de {self.daycare.profile.business_name or self.daycare.username}: {self.max_capacity}"
    
    def get_accepted_species(self):
        """Retorna lista de especies aceptadas"""
        species = []
        if self.accepts_dogs:
            species.append('dog')
        if self.accepts_cats:
            species.append('cat')
        if self.accepts_other:
            species.extend(['bird', 'rabbit', 'other'])
        return species


class DaycareReservation(models.Model):
    """Reservas de mascotas en guarderías"""
    STATUS_CHOICES = [
        ('pending', 'Pendiente'),
        ('confirmed', 'Confirmada'),
        ('cancelled', 'Cancelada'),
        ('completed', 'Completada'),
    ]
    
    CREATED_BY_CHOICES = [
        ('owner', 'Dueño'),
        ('daycare', 'Guardería'),
    ]
    
    daycare = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='received_reservations',
        verbose_name="Guardería",
        limit_choices_to={'profile__role': 'daycare'}
    )
    pet = models.ForeignKey(
        Pet, 
        on_delete=models.CASCADE, 
        related_name='reservations',
        verbose_name="Mascota"
    )
    owner = models.ForeignKey(
        User, 
        on_delete=models.CASCADE, 
        related_name='made_reservations',
        verbose_name="Dueño"
    )
    service = models.ForeignKey(
        DaycareService, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='reservations',
        verbose_name="Servicio"
    )
    
    # Fechas y horarios
    start_date = models.DateField(verbose_name="Fecha de inicio")
    end_date = models.DateField(verbose_name="Fecha de fin")
    start_time = models.TimeField(null=True, blank=True, verbose_name="Hora de inicio")
    end_time = models.TimeField(null=True, blank=True, verbose_name="Hora de fin")
    
    # Estado y precios
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='pending',
        verbose_name="Estado"
    )
    total_price = models.DecimalField(
        max_digits=8, 
        decimal_places=2, 
        verbose_name="Precio total"
    )
    notes = models.TextField(blank=True, verbose_name="Notas")
    created_by = models.CharField(
        max_length=20, 
        choices=CREATED_BY_CHOICES, 
        default='owner',
        verbose_name="Creado por"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de creación")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Última actualización")
    
    class Meta:
        verbose_name = "Reserva de guardería"
        verbose_name_plural = "Reservas de guardería"
        ordering = ['-start_date', '-created_at']
    
    def __str__(self):
        return f"{self.pet.name} @ {self.daycare.profile.business_name or self.daycare.username} ({self.start_date} - {self.end_date})"
    
    @property
    def duration_days(self):
        """Calcula la duración en días"""
        return (self.end_date - self.start_date).days + 1
    
    @property
    def is_active(self):
        """Verifica si la reserva está activa actualmente"""
        today = datetime.now().date()
        return (
            self.status == 'confirmed' and 
            self.start_date <= today <= self.end_date
        )
    
    @property
    def is_upcoming(self):
        """Verifica si la reserva es futura"""
        today = datetime.now().date()
        return self.status in ['pending', 'confirmed'] and self.start_date > today
