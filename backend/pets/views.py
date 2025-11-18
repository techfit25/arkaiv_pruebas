from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.shortcuts import get_object_or_404
from .models import (
    Pet, HealthRecord, EmergencyContact, Allergy, FeedingInfo, 
    Alert, VaccineRecord, DewormingRecord, AlternativeTreatment,
    EmergencyVeterinary, EmergencyTransport, PetInsurance, Veterinarian
)
from .serializers import (
    PetSerializer, PetListSerializer, PetDetailSerializer, HealthRecordSerializer,
    EmergencyContactSerializer, AllergySerializer, FeedingInfoSerializer,
    AlertSerializer, VaccineRecordSerializer, DewormingRecordSerializer,
    AlternativeTreatmentSerializer, EmergencyVeterinarySerializer,
    EmergencyTransportSerializer, PetInsuranceSerializer, VeterinarianSerializer
)


class PetViewSet(viewsets.ModelViewSet):
    queryset = Pet.objects.all()
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    
    def get_queryset(self):
        """Filtrar mascotas por usuario autenticado"""
        return Pet.objects.filter(owner=self.request.user)
    
    def perform_create(self, serializer):
        """Asignar automáticamente el usuario autenticado como dueño"""
        import logging
        logger = logging.getLogger(__name__)
        
        # Log para debugging
        logger.info(f"Creating pet. Files in request: {self.request.FILES}")
        logger.info(f"Data in request: {self.request.data}")
        
        serializer.save(owner=self.request.user)
        
        logger.info(f"Pet created successfully with photo: {serializer.instance.photo}")
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PetDetailSerializer
        elif self.action == 'list':
            return PetListSerializer
        return PetSerializer
    
    def get_serializer_context(self):
        """Agregar request al contexto del serializer"""
        context = super().get_serializer_context()
        context['request'] = self.request
        return context
    
    @action(detail=True, methods=['get'])
    def health_records(self, request, pk=None):
        """Obtener historial médico de una mascota"""
        pet = self.get_object()
        records = pet.health_records.all()
        serializer = HealthRecordSerializer(records, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def vaccine_records(self, request, pk=None):
        """Obtener registro de vacunas de una mascota"""
        pet = self.get_object()
        records = pet.vaccine_records.all()
        serializer = VaccineRecordSerializer(records, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def deworming_records(self, request, pk=None):
        """Obtener registro de desparasitación de una mascota"""
        pet = self.get_object()
        records = pet.deworming_records.all()
        serializer = DewormingRecordSerializer(records, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def emergency_contacts(self, request, pk=None):
        """Obtener contactos de emergencia de una mascota"""
        pet = self.get_object()
        contacts = pet.emergency_contacts.all()
        serializer = EmergencyContactSerializer(contacts, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def allergies(self, request, pk=None):
        """Obtener alergias de una mascota"""
        pet = self.get_object()
        allergies = pet.allergies.all()
        serializer = AllergySerializer(allergies, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def feeding_info(self, request, pk=None):
        """Obtener información de alimentación de una mascota"""
        pet = self.get_object()
        feeding = pet.feeding_info.filter(is_active=True)
        serializer = FeedingInfoSerializer(feeding, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def alerts(self, request, pk=None):
        """Obtener alertas activas de una mascota"""
        pet = self.get_object()
        alerts = pet.alerts.filter(is_active=True)
        serializer = AlertSerializer(alerts, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def alternative_treatments(self, request, pk=None):
        """Obtener tratamientos alternativos de una mascota"""
        pet = self.get_object()
        treatments = pet.alternative_treatments.all()
        serializer = AlternativeTreatmentSerializer(treatments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def reminders(self, request, pk=None):
        """Obtener recordatorios próximos de una mascota"""
        pet = self.get_object()
        reminders = pet.get_upcoming_reminders()
        return Response(reminders)
    
    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def emergency(self, request, pk=None):
        """Obtener información de emergencia pública de una mascota"""
        pet = get_object_or_404(Pet, pk=pk)
        
        # Solo devolver información esencial de emergencia
        emergency_data = {
            'id': pet.id,
            'name': pet.name,
            'species': pet.species,
            'species_display': pet.get_species_display(),
            'breed': pet.breed,
            'gender': pet.gender,
            'gender_display': pet.get_gender_display() if pet.gender else '',
            'age': pet.age,
            'weight': float(pet.weight) if pet.weight else None,
            'chip_number': pet.chip_number,
            'emergency_contacts': [],
            'veterinarians': [],
            'allergies': [],
            'last_health_record': None
        }
        
        # Contactos de emergencia
        for contact in pet.emergency_contacts.all():
            emergency_data['emergency_contacts'].append({
                'name': contact.name,
                'phone': contact.phone,
                'relationship': contact.relationship,
                'is_primary': contact.is_primary
            })
        
        # Veterinarios
        for vet in pet.veterinarians.all():
            emergency_data['veterinarians'].append({
                'name': vet.name,
                'clinic': vet.clinic,
                'phone': vet.phone,
                'address': vet.address,
                'is_primary': vet.is_primary
            })
        
        # Alergias (información crítica)
        for allergy in pet.allergies.all():
            emergency_data['allergies'].append({
                'name': allergy.name,
                'severity': allergy.severity,
                'description': allergy.description
            })
        
        # Último registro médico (solo info básica)
        last_record = pet.health_records.order_by('-date').first()
        if last_record:
            emergency_data['last_health_record'] = {
                'date': last_record.date,
                'veterinarian': last_record.veterinarian,
                'diagnosis': last_record.diagnosis
            }
        
        return Response(emergency_data)


class HealthRecordViewSet(viewsets.ModelViewSet):
    queryset = HealthRecord.objects.all()
    serializer_class = HealthRecordSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return HealthRecord.objects.filter(pet__owner=self.request.user)


class VeterinarianViewSet(viewsets.ModelViewSet):
    queryset = Veterinarian.objects.all()
    serializer_class = VeterinarianSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Veterinarian.objects.filter(pet__owner=self.request.user)


class EmergencyContactViewSet(viewsets.ModelViewSet):
    queryset = EmergencyContact.objects.all()
    serializer_class = EmergencyContactSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return EmergencyContact.objects.filter(pet__owner=self.request.user)


class AllergyViewSet(viewsets.ModelViewSet):
    queryset = Allergy.objects.all()
    serializer_class = AllergySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Allergy.objects.filter(pet__owner=self.request.user)


class FeedingInfoViewSet(viewsets.ModelViewSet):
    queryset = FeedingInfo.objects.all()
    serializer_class = FeedingInfoSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return FeedingInfo.objects.filter(pet__owner=self.request.user)


class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Alert.objects.filter(pet__owner=self.request.user)


class VaccineRecordViewSet(viewsets.ModelViewSet):
    queryset = VaccineRecord.objects.all()
    serializer_class = VaccineRecordSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return VaccineRecord.objects.filter(pet__owner=self.request.user)


class DewormingRecordViewSet(viewsets.ModelViewSet):
    queryset = DewormingRecord.objects.all()
    serializer_class = DewormingRecordSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return DewormingRecord.objects.filter(pet__owner=self.request.user)


class AlternativeTreatmentViewSet(viewsets.ModelViewSet):
    queryset = AlternativeTreatment.objects.all()
    serializer_class = AlternativeTreatmentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return AlternativeTreatment.objects.filter(pet__owner=self.request.user)


class EmergencyVeterinaryViewSet(viewsets.ModelViewSet):
    queryset = EmergencyVeterinary.objects.all()
    serializer_class = EmergencyVeterinarySerializer
    permission_classes = [AllowAny]
    
    @action(detail=False, methods=['get'])
    def by_city(self, request):
        """Obtener veterinarias por ciudad"""
        city = request.query_params.get('city', '')
        if city:
            queryset = self.queryset.filter(city__icontains=city)
        else:
            queryset = self.queryset.all()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class EmergencyTransportViewSet(viewsets.ModelViewSet):
    queryset = EmergencyTransport.objects.all()
    serializer_class = EmergencyTransportSerializer
    permission_classes = [AllowAny]
    
    @action(detail=False, methods=['get'])
    def by_area(self, request):
        """Obtener transportes por área de cobertura"""
        area = request.query_params.get('area', '')
        if area:
            queryset = self.queryset.filter(coverage_area__icontains=area)
        else:
            queryset = self.queryset.all()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class PetInsuranceViewSet(viewsets.ModelViewSet):
    queryset = PetInsurance.objects.all()
    serializer_class = PetInsuranceSerializer
    permission_classes = [AllowAny]
    
    @action(detail=False, methods=['get'])
    def partners(self, request):
        """Obtener solo seguros que son socios"""
        queryset = self.queryset.filter(is_partner=True)
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
