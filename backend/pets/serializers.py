from rest_framework import serializers
from .models import (
    Pet, HealthRecord, EmergencyContact, Allergy, FeedingInfo, 
    Alert, VaccineRecord, DewormingRecord, AlternativeTreatment,
    EmergencyVeterinary, EmergencyTransport, PetInsurance, Veterinarian,
    DaycareService, DaycareCapacity, DaycareReservation
)
from datetime import datetime


class VeterinarianSerializer(serializers.ModelSerializer):
    class Meta:
        model = Veterinarian
        fields = '__all__'


class EmergencyContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmergencyContact
        fields = '__all__'


class AllergySerializer(serializers.ModelSerializer):
    severity_display = serializers.CharField(source='get_severity_display', read_only=True)
    
    class Meta:
        model = Allergy
        fields = '__all__'


class FeedingInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = FeedingInfo
        fields = '__all__'


class AlertSerializer(serializers.ModelSerializer):
    alert_type_display = serializers.CharField(source='get_alert_type_display', read_only=True)
    
    class Meta:
        model = Alert
        fields = '__all__'


class VaccineRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = VaccineRecord
        fields = '__all__'


class DewormingRecordSerializer(serializers.ModelSerializer):
    days_until_next = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()
    
    class Meta:
        model = DewormingRecord
        fields = '__all__'
    
    def get_days_until_next(self, obj):
        if obj.next_due_date:
            today = datetime.now().date()
            delta = obj.next_due_date - today
            return delta.days
        return None
    
    def get_is_overdue(self, obj):
        days_until = self.get_days_until_next(obj)
        return days_until is not None and days_until < 0


class AlternativeTreatmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = AlternativeTreatment
        fields = '__all__'


class EmergencyVeterinarySerializer(serializers.ModelSerializer):
    class Meta:
        model = EmergencyVeterinary
        fields = '__all__'


class EmergencyTransportSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmergencyTransport
        fields = '__all__'


class PetInsuranceSerializer(serializers.ModelSerializer):
    class Meta:
        model = PetInsurance
        fields = '__all__'


class HealthRecordSerializer(serializers.ModelSerializer):
    record_type_display = serializers.CharField(source='get_record_type_display', read_only=True)
    days_until_next = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()
    
    class Meta:
        model = HealthRecord
        fields = '__all__'
    
    def get_days_until_next(self, obj):
        return obj.get_days_until_next()
    
    def get_is_overdue(self, obj):
        return obj.is_overdue()


class PetSerializer(serializers.ModelSerializer):
    species_display = serializers.CharField(source='get_species_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    gender_display = serializers.CharField(source='get_gender_display', read_only=True)
    
    # Owner es de solo lectura - se asigna automáticamente en perform_create
    owner = serializers.PrimaryKeyRelatedField(read_only=True)
    
    # Relaciones
    veterinarians = VeterinarianSerializer(many=True, read_only=True)
    health_records = HealthRecordSerializer(many=True, read_only=True)
    emergency_contacts = EmergencyContactSerializer(many=True, read_only=True)
    allergies = AllergySerializer(many=True, read_only=True)
    feeding_info = FeedingInfoSerializer(many=True, read_only=True)
    alerts = AlertSerializer(many=True, read_only=True)
    vaccine_records = VaccineRecordSerializer(many=True, read_only=True)
    deworming_records = DewormingRecordSerializer(many=True, read_only=True)
    alternative_treatments = AlternativeTreatmentSerializer(many=True, read_only=True)
    
    # Campos calculados
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    age = serializers.ReadOnlyField()
    upcoming_reminders = serializers.SerializerMethodField()
    next_deworming_date = serializers.SerializerMethodField()
    next_vaccine_date = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()
    daycare_assignments = serializers.SerializerMethodField()
    daycare_visits = serializers.SerializerMethodField()
    
    class Meta:
        model = Pet
        fields = '__all__'
    
    def get_daycare_visits(self, obj):
        """Obtiene el historial de visitas/reservas a guarderías"""
        reservations = DaycareReservation.objects.filter(
            pet=obj
        ).select_related('daycare', 'daycare__profile', 'service').order_by('-start_date')
        
        visits = []
        total_visits = 0
        total_days = 0
        total_spent = 0
        completed_visits = 0
        
        for res in reservations:
            days = (res.end_date - res.start_date).days + 1
            daycare_profile = res.daycare.profile if hasattr(res.daycare, 'profile') else None
            
            visits.append({
                'id': res.id,
                'daycare_id': res.daycare.id,
                'daycare_name': daycare_profile.business_name if daycare_profile else f"{res.daycare.first_name} {res.daycare.last_name}",
                'start_date': res.start_date.isoformat(),
                'end_date': res.end_date.isoformat(),
                'days': days,
                'status': res.status,
                'status_display': res.get_status_display(),
                'service_name': res.service.name if res.service else 'Sin servicio',
                'total_price': float(res.total_price) if res.total_price else 0,
                'notes': res.notes,
            })
            
            total_visits += 1
            if res.status in ['confirmed', 'completed']:
                total_days += days
                total_spent += float(res.total_price) if res.total_price else 0
            if res.status == 'completed':
                completed_visits += 1
        
        return {
            'history': visits,
            'summary': {
                'total_visits': total_visits,
                'completed_visits': completed_visits,
                'total_days': total_days,
                'total_spent': round(total_spent, 2),
                'last_visit': visits[0]['end_date'] if visits else None,
                'first_visit': visits[-1]['start_date'] if visits else None,
            }
        }
    
    def get_daycare_assignments(self, obj):
        """Obtiene las guarderías donde está asignada la mascota"""
        from .models import DaycareAssignment
        assignments = DaycareAssignment.objects.filter(
            pet=obj,
            status__in=['active', 'pending']
        ).select_related('daycare', 'daycare__profile')
        
        result = []
        for assignment in assignments:
            daycare = assignment.daycare
            profile = daycare.profile if hasattr(daycare, 'profile') else None
            result.append({
                'id': assignment.id,
                'daycare_id': daycare.id,
                'daycare_name': profile.business_name if profile else f"{daycare.first_name} {daycare.last_name}",
                'daycare_phone': profile.business_phone if profile else None,
                'daycare_address': profile.business_address if profile else None,
                'start_date': assignment.start_date.isoformat() if assignment.start_date else None,
                'end_date': assignment.end_date.isoformat() if assignment.end_date else None,
                'status': assignment.status,
            })
        return result
    
    def get_photo_url(self, obj):
        """Devuelve la URL completa de la foto si existe"""
        try:
            if obj.photo and obj.photo.name:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.photo.url)
                return obj.photo.url
        except (ValueError, AttributeError):
            # Si hay un error accediendo a la foto, devolver None
            pass
        return None
    
    def get_upcoming_reminders(self, obj):
        return obj.get_upcoming_reminders()
    
    def get_next_deworming_date(self, obj):
        next_date = obj.get_next_deworming_date()
        if next_date:
            return {
                'date': next_date,
                'days_until': (next_date - datetime.now().date()).days,
                'is_overdue': next_date < datetime.now().date()
            }
        return None
    
    def get_next_vaccine_date(self, obj):
        next_date = obj.get_next_vaccine_date()
        if next_date:
            return {
                'date': next_date,
                'days_until': (next_date - datetime.now().date()).days,
                'is_overdue': next_date < datetime.now().date()
            }
        return None


class PetListSerializer(serializers.ModelSerializer):
    species_display = serializers.CharField(source='get_species_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    gender_display = serializers.CharField(source='get_gender_display', read_only=True)
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    age = serializers.ReadOnlyField()
    last_visit = serializers.SerializerMethodField()
    upcoming_reminders = serializers.SerializerMethodField()
    hasRecords = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()
    daycare_assignments = serializers.SerializerMethodField()
    
    # Incluir registros para el calendario
    deworming_records = DewormingRecordSerializer(many=True, read_only=True)
    vaccine_records = VaccineRecordSerializer(many=True, read_only=True)
    health_records = HealthRecordSerializer(many=True, read_only=True)
    
    class Meta:
        model = Pet
        fields = ['id', 'name', 'species', 'species_display', 'breed', 'birth_date', 'age', 'gender', 'gender_display', 
                 'weight', 'status', 'status_display', 'owner_name', 'photo', 'photo_url', 'last_visit', 'upcoming_reminders', 
                 'hasRecords', 'deworming_records', 'vaccine_records', 'health_records', 'daycare_assignments']
    
    def get_photo_url(self, obj):
        """Devuelve la URL completa de la foto si existe"""
        try:
            if obj.photo and obj.photo.name:
                request = self.context.get('request')
                if request:
                    return request.build_absolute_uri(obj.photo.url)
                return obj.photo.url
        except (ValueError, AttributeError):
            # Si hay un error accediendo a la foto, devolver None
            pass
        return None
    
    def get_last_visit(self, obj):
        last_record = obj.health_records.order_by('-date').first()
        return last_record.date if last_record else None
    
    def get_upcoming_reminders(self, obj):
        return obj.get_upcoming_reminders()
    
    def get_hasRecords(self, obj):
        # Una mascota tiene registros si tiene al menos una vacuna, desparasitación o consulta médica
        return obj.health_records.exists() or obj.vaccine_records.exists() or obj.deworming_records.exists()
    
    def get_daycare_assignments(self, obj):
        """Obtiene las guarderías donde está asignada la mascota"""
        from .models import DaycareAssignment
        assignments = DaycareAssignment.objects.filter(
            pet=obj,
            status__in=['active', 'pending']
        ).select_related('daycare', 'daycare__profile')
        
        result = []
        for assignment in assignments:
            daycare = assignment.daycare
            profile = daycare.profile if hasattr(daycare, 'profile') else None
            result.append({
                'id': assignment.id,
                'daycare_id': daycare.id,
                'daycare_name': profile.business_name if profile else f"{daycare.first_name} {daycare.last_name}",
                'daycare_phone': profile.business_phone if profile else None,
                'daycare_address': profile.business_address if profile else None,
                'start_date': assignment.start_date.isoformat() if assignment.start_date else None,
                'end_date': assignment.end_date.isoformat() if assignment.end_date else None,
                'status': assignment.status,
            })
        return result


class PetDetailSerializer(PetSerializer):
    """Serializer detallado para vista individual de mascota"""
    class Meta(PetSerializer.Meta):
        fields = '__all__'


# ============================================
# SERIALIZERS PARA SISTEMA DE RESERVAS
# ============================================

class DaycareServiceSerializer(serializers.ModelSerializer):
    """Serializer para servicios de guardería"""
    service_type_display = serializers.CharField(source='get_service_type_display', read_only=True)
    daycare = serializers.PrimaryKeyRelatedField(read_only=True)
    
    class Meta:
        model = DaycareService
        fields = [
            'id', 'daycare', 'name', 'service_type', 'service_type_display',
            'price', 'description', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class DaycareCapacitySerializer(serializers.ModelSerializer):
    """Serializer para capacidad de guardería"""
    daycare = serializers.PrimaryKeyRelatedField(read_only=True)
    accepted_species = serializers.SerializerMethodField()
    
    class Meta:
        model = DaycareCapacity
        fields = [
            'id', 'daycare', 'max_capacity', 'accepts_dogs', 'accepts_cats',
            'accepts_other', 'accepted_species', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_accepted_species(self, obj):
        return obj.get_accepted_species()


class DaycareReservationSerializer(serializers.ModelSerializer):
    """Serializer para reservas de guardería"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    created_by_display = serializers.CharField(source='get_created_by_display', read_only=True)
    pet_name = serializers.CharField(source='pet.name', read_only=True)
    pet_species = serializers.CharField(source='pet.species', read_only=True)
    pet_photo = serializers.SerializerMethodField()
    owner_name = serializers.SerializerMethodField()
    owner_phone = serializers.SerializerMethodField()
    owner_email = serializers.CharField(source='owner.email', read_only=True)
    daycare_name = serializers.SerializerMethodField()
    service_name = serializers.CharField(source='service.name', read_only=True, allow_null=True)
    service_type = serializers.CharField(source='service.service_type', read_only=True, allow_null=True)
    duration_days = serializers.ReadOnlyField()
    is_active = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    
    class Meta:
        model = DaycareReservation
        fields = [
            'id', 'daycare', 'pet', 'owner', 'service',
            'pet_name', 'pet_species', 'pet_photo',
            'owner_name', 'owner_phone', 'owner_email',
            'daycare_name', 'service_name', 'service_type',
            'start_date', 'end_date', 'start_time', 'end_time',
            'status', 'status_display', 'total_price', 'notes',
            'created_by', 'created_by_display',
            'duration_days', 'is_active', 'is_upcoming',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_pet_photo(self, obj):
        if obj.pet.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.pet.photo.url)
            return obj.pet.photo.url
        return None
    
    def get_owner_name(self, obj):
        return f"{obj.owner.first_name} {obj.owner.last_name}".strip() or obj.owner.username
    
    def get_owner_phone(self, obj):
        if hasattr(obj.owner, 'profile'):
            return obj.owner.profile.phone
        return None
    
    def get_daycare_name(self, obj):
        if hasattr(obj.daycare, 'profile') and obj.daycare.profile.business_name:
            return obj.daycare.profile.business_name
        return f"{obj.daycare.first_name} {obj.daycare.last_name}".strip() or obj.daycare.username


class DaycareReservationCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear reservas"""
    class Meta:
        model = DaycareReservation
        fields = [
            'daycare', 'pet', 'service',
            'start_date', 'end_date', 'start_time', 'end_time',
            'total_price', 'notes'
        ]
    
    def validate(self, data):
        # Validar que la fecha de fin sea posterior a la de inicio
        if data['end_date'] < data['start_date']:
            raise serializers.ValidationError(
                "La fecha de fin debe ser posterior a la fecha de inicio"
            )
        
        # Validar que la mascota pertenece al usuario
        request = self.context.get('request')
        if request and data['pet'].owner != request.user:
            raise serializers.ValidationError(
                "Solo puedes reservar para tus propias mascotas"
            )
        
        return data
