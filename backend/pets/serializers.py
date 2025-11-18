from rest_framework import serializers
from .models import (
    Pet, HealthRecord, EmergencyContact, Allergy, FeedingInfo, 
    Alert, VaccineRecord, DewormingRecord, AlternativeTreatment,
    EmergencyVeterinary, EmergencyTransport, PetInsurance, Veterinarian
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
    age = serializers.ReadOnlyField()  # Incluir explícitamente el campo age calculado
    upcoming_reminders = serializers.SerializerMethodField()
    next_deworming_date = serializers.SerializerMethodField()
    next_vaccine_date = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Pet
        fields = '__all__'
        read_only_fields = ['owner']  # El owner se asigna automáticamente en perform_create
    
    def get_photo_url(self, obj):
        """Devuelve la URL completa de la foto si existe"""
        try:
            # Verificar si el objeto tiene el atributo photo
            if not hasattr(obj, 'photo'):
                return None
            
            photo_field = obj.photo
            
            # Si photo es None o está vacío, devolver None
            if not photo_field:
                return None
            
            # Verificar si tiene el atributo 'name' (indica que es un ImageField con archivo)
            if hasattr(photo_field, 'name'):
                # Si name está vacío, no hay archivo
                if not photo_field.name:
                    return None
                
                # Intentar obtener la URL
                try:
                    photo_url = photo_field.url
                    request = self.context.get('request')
                    if request:
                        return request.build_absolute_uri(photo_url)
                    return photo_url
                except (ValueError, AttributeError):
                    return None
        except Exception:
            # Capturar cualquier otro error y devolver None
            return None
    
    def get_upcoming_reminders(self, obj):
        try:
            return obj.get_upcoming_reminders()
        except Exception:
            return []
    
    def get_next_deworming_date(self, obj):
        try:
            next_date = obj.get_next_deworming_date()
            if next_date:
                return {
                    'date': next_date,
                    'days_until': (next_date - datetime.now().date()).days,
                    'is_overdue': next_date < datetime.now().date()
                }
        except Exception:
            pass
        return None
    
    def get_next_vaccine_date(self, obj):
        try:
            next_date = obj.get_next_vaccine_date()
            if next_date:
                return {
                    'date': next_date,
                    'days_until': (next_date - datetime.now().date()).days,
                    'is_overdue': next_date < datetime.now().date()
                }
        except Exception:
            pass
        return None


class PetListSerializer(serializers.ModelSerializer):
    species_display = serializers.CharField(source='get_species_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    gender_display = serializers.CharField(source='get_gender_display', read_only=True)
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    age = serializers.ReadOnlyField()  # Incluir explícitamente el campo age calculado
    last_visit = serializers.SerializerMethodField()
    upcoming_reminders = serializers.SerializerMethodField()
    hasRecords = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()
    
    # Incluir registros para el calendario (con manejo seguro de errores)
    deworming_records = serializers.SerializerMethodField()
    vaccine_records = serializers.SerializerMethodField()
    health_records = serializers.SerializerMethodField()
    
    class Meta:
        model = Pet
        fields = ['id', 'name', 'species', 'species_display', 'breed', 'birth_date', 'age', 'gender', 'gender_display', 
                 'weight', 'status', 'status_display', 'owner_name', 'photo', 'photo_url', 'last_visit', 'upcoming_reminders', 
                 'hasRecords', 'deworming_records', 'vaccine_records', 'health_records']
    
    def get_photo_url(self, obj):
        """Devuelve la URL completa de la foto si existe"""
        try:
            # Verificar si el objeto tiene el atributo photo
            if not hasattr(obj, 'photo'):
                return None
            
            photo_field = obj.photo
            
            # Si photo es None o está vacío, devolver None
            if not photo_field:
                return None
            
            # Verificar si tiene el atributo 'name' (indica que es un ImageField con archivo)
            if hasattr(photo_field, 'name'):
                # Si name está vacío, no hay archivo
                if not photo_field.name:
                    return None
                
                # Intentar obtener la URL
                try:
                    photo_url = photo_field.url
                    request = self.context.get('request')
                    if request:
                        return request.build_absolute_uri(photo_url)
                    return photo_url
                except (ValueError, AttributeError):
                    return None
        except Exception:
            # Capturar cualquier otro error y devolver None
            return None
    
    def get_last_visit(self, obj):
        try:
            last_record = obj.health_records.order_by('-date').first()
            return last_record.date if last_record else None
        except Exception:
            return None
    
    def get_upcoming_reminders(self, obj):
        try:
            return obj.get_upcoming_reminders()
        except Exception:
            return []
    
    def get_deworming_records(self, obj):
        try:
            records = obj.deworming_records.all()
            return DewormingRecordSerializer(records, many=True).data
        except Exception:
            return []
    
    def get_vaccine_records(self, obj):
        try:
            records = obj.vaccine_records.all()
            return VaccineRecordSerializer(records, many=True).data
        except Exception:
            return []
    
    def get_health_records(self, obj):
        try:
            records = obj.health_records.all()
            return HealthRecordSerializer(records, many=True).data
        except Exception:
            return []
    
    def get_hasRecords(self, obj):
        try:
            # Una mascota tiene registros si tiene al menos una vacuna, desparasitación o consulta médica
            return obj.health_records.exists() or obj.vaccine_records.exists() or obj.deworming_records.exists()
        except Exception:
            return False


class PetDetailSerializer(PetSerializer):
    """Serializer detallado para vista individual de mascota"""
    class Meta(PetSerializer.Meta):
        fields = '__all__'
