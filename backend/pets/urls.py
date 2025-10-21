from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    PetViewSet, HealthRecordViewSet, EmergencyContactViewSet,
    AllergyViewSet, FeedingInfoViewSet, AlertViewSet,
    VaccineRecordViewSet, DewormingRecordViewSet,
    AlternativeTreatmentViewSet, EmergencyVeterinaryViewSet,
    EmergencyTransportViewSet, PetInsuranceViewSet, VeterinarianViewSet
)
from .views_auth import register_user, login_user, logout_user, get_user_profile

router = DefaultRouter()
router.register(r'pets', PetViewSet)
router.register(r'veterinarians', VeterinarianViewSet)
router.register(r'health-records', HealthRecordViewSet)
router.register(r'emergency-contacts', EmergencyContactViewSet)
router.register(r'allergies', AllergyViewSet)
router.register(r'feeding-info', FeedingInfoViewSet)
router.register(r'alerts', AlertViewSet)
router.register(r'vaccine-records', VaccineRecordViewSet)
router.register(r'deworming-records', DewormingRecordViewSet)
router.register(r'alternative-treatments', AlternativeTreatmentViewSet)
router.register(r'emergency-veterinaries', EmergencyVeterinaryViewSet)
router.register(r'emergency-transports', EmergencyTransportViewSet)
router.register(r'pet-insurances', PetInsuranceViewSet)

urlpatterns = [
    path('', include(router.urls)),
    # Rutas de autenticación
    path('auth/register/', register_user, name='register'),
    path('auth/login/', login_user, name='login'),
    path('auth/logout/', logout_user, name='logout'),
    path('auth/profile/', get_user_profile, name='profile'),
]
