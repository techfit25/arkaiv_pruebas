from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    PetViewSet, HealthRecordViewSet, EmergencyContactViewSet,
    AllergyViewSet, FeedingInfoViewSet, AlertViewSet,
    VaccineRecordViewSet, DewormingRecordViewSet,
    AlternativeTreatmentViewSet, EmergencyVeterinaryViewSet,
    EmergencyTransportViewSet, PetInsuranceViewSet, VeterinarianViewSet
)
from .views_auth import (
    register_user, login_user, logout_user, 
    get_user_profile, update_user_profile
)
from .views_admin import (
    admin_dashboard, admin_users_list, admin_user_detail,
    admin_update_user, admin_delete_user, admin_all_reminders,
    admin_create_user, admin_pets_list
)
from .views_daycare import (
    daycare_dashboard, daycare_pets_list, daycare_pet_detail,
    daycare_all_reminders, daycare_add_assignment, 
    daycare_update_assignment, list_daycares,
    daycare_create_owner, daycare_create_pet, daycare_list_owners
)
from .views_reservations import (
    daycare_services, daycare_service_detail,
    daycare_capacity, daycare_reservations, daycare_reservation_detail,
    daycare_calendar, daycare_availability, daycare_public_services,
    owner_reservations
)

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
    path('auth/profile/update/', update_user_profile, name='profile-update'),
    
    # Rutas de administración
    path('admin/dashboard/', admin_dashboard, name='admin-dashboard'),
    path('admin/users/', admin_users_list, name='admin-users'),
    path('admin/users/create/', admin_create_user, name='admin-create-user'),
    path('admin/users/<int:user_id>/', admin_user_detail, name='admin-user-detail'),
    path('admin/users/<int:user_id>/update/', admin_update_user, name='admin-update-user'),
    path('admin/users/<int:user_id>/delete/', admin_delete_user, name='admin-delete-user'),
    path('admin/reminders/', admin_all_reminders, name='admin-reminders'),
    path('admin/pets/', admin_pets_list, name='admin-pets'),
    
    # Rutas de guardería
    path('daycare/dashboard/', daycare_dashboard, name='daycare-dashboard'),
    path('daycare/pets/', daycare_pets_list, name='daycare-pets'),
    path('daycare/pets/<int:pet_id>/', daycare_pet_detail, name='daycare-pet-detail'),
    path('daycare/reminders/', daycare_all_reminders, name='daycare-reminders'),
    path('daycare/assignments/', daycare_add_assignment, name='daycare-add-assignment'),
    path('daycare/assignments/<int:assignment_id>/', daycare_update_assignment, name='daycare-update-assignment'),
    
    # Lista de guarderías (para dueños)
    path('daycares/', list_daycares, name='list-daycares'),
    
    # ============================================
    # Rutas para crear dueños y mascotas (guardería)
    # ============================================
    path('daycare/create-owner/', daycare_create_owner, name='daycare-create-owner'),
    path('daycare/create-pet/', daycare_create_pet, name='daycare-create-pet'),
    path('daycare/owners/', daycare_list_owners, name='daycare-list-owners'),
    
    # ============================================
    # Rutas de reservas (guardería)
    # ============================================
    path('daycare/services/', daycare_services, name='daycare-services'),
    path('daycare/services/<int:service_id>/', daycare_service_detail, name='daycare-service-detail'),
    path('daycare/capacity/', daycare_capacity, name='daycare-capacity'),
    path('daycare/reservations/', daycare_reservations, name='daycare-reservations'),
    path('daycare/reservations/<int:reservation_id>/', daycare_reservation_detail, name='daycare-reservation-detail'),
    path('daycare/calendar/', daycare_calendar, name='daycare-calendar'),
    
    # ============================================
    # Rutas públicas de guarderías (para dueños)
    # ============================================
    path('daycares/<int:daycare_id>/availability/', daycare_availability, name='daycare-availability'),
    path('daycares/<int:daycare_id>/services/', daycare_public_services, name='daycare-public-services'),
    
    # ============================================
    # Rutas de reservas (dueños)
    # ============================================
    path('reservations/', owner_reservations, name='owner-reservations'),
]
