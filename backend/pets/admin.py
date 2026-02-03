from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from .models import (
    Pet, HealthRecord, EmergencyContact, Allergy, FeedingInfo, 
    Alert, VaccineRecord, DewormingRecord, AlternativeTreatment,
    EmergencyVeterinary, EmergencyTransport, PetInsurance,
    UserProfile, DaycareAssignment, DaycareService, DaycareReservation, DaycareCapacity
)


# =============================================
# PERFIL DE USUARIO (INLINE EN USER)
# =============================================

class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name = 'Perfil'
    verbose_name_plural = 'Perfil'
    fk_name = 'user'
    fields = ('role', 'phone', 'address', 'business_name', 'business_phone', 'is_active')


class UserAdmin(BaseUserAdmin):
    inlines = (UserProfileInline,)
    list_display = ('username', 'email', 'first_name', 'last_name', 'get_role', 'is_staff', 'is_active')
    list_filter = BaseUserAdmin.list_filter + ('profile__role',)
    
    def get_role(self, obj):
        if hasattr(obj, 'profile'):
            return obj.profile.get_role_display()
        return '-'
    get_role.short_description = 'Rol'
    get_role.admin_order_field = 'profile__role'
    
    def get_inline_instances(self, request, obj=None):
        if not obj:
            return []
        return super().get_inline_instances(request, obj)


# Re-register UserAdmin
admin.site.unregister(User)
admin.site.register(User, UserAdmin)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'role', 'phone', 'business_name', 'is_active', 'created_at']
    list_filter = ['role', 'is_active', 'created_at']
    search_fields = ['user__username', 'user__email', 'phone', 'business_name']
    list_editable = ['role', 'is_active']
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Usuario', {
            'fields': ('user', 'role', 'is_active')
        }),
        ('Información Personal', {
            'fields': ('phone', 'address')
        }),
        ('Información de Negocio (Guardería/Veterinaria)', {
            'fields': ('business_name', 'business_address', 'business_phone', 
                      'business_email', 'business_description', 'business_logo', 'opening_hours'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


# =============================================
# GUARDERÍA - MODELOS
# =============================================

@admin.register(DaycareAssignment)
class DaycareAssignmentAdmin(admin.ModelAdmin):
    list_display = ['pet', 'daycare', 'status', 'start_date', 'end_date', 'created_at']
    list_filter = ['status', 'start_date', 'created_at']
    search_fields = ['pet__name', 'daycare__username', 'daycare__profile__business_name']
    list_editable = ['status']
    readonly_fields = ['created_at', 'updated_at']
    raw_id_fields = ['pet', 'daycare']


@admin.register(DaycareService)
class DaycareServiceAdmin(admin.ModelAdmin):
    list_display = ['name', 'daycare', 'service_type', 'price', 'is_active']
    list_filter = ['service_type', 'is_active', 'created_at']
    search_fields = ['name', 'daycare__username', 'daycare__profile__business_name']
    list_editable = ['price', 'is_active']
    raw_id_fields = ['daycare']


@admin.register(DaycareReservation)
class DaycareReservationAdmin(admin.ModelAdmin):
    list_display = ['pet', 'daycare', 'start_date', 'end_date', 'status', 'total_price', 'created_at']
    list_filter = ['status', 'start_date', 'created_at']
    search_fields = ['pet__name', 'daycare__username', 'owner__username']
    list_editable = ['status']
    readonly_fields = ['created_at', 'updated_at']
    raw_id_fields = ['pet', 'daycare', 'owner', 'service']
    fieldsets = (
        ('Reserva', {
            'fields': ('pet', 'owner', 'daycare', 'service')
        }),
        ('Fechas', {
            'fields': ('start_date', 'end_date', 'start_time', 'end_time')
        }),
        ('Estado y Precio', {
            'fields': ('status', 'total_price', 'created_by')
        }),
        ('Notas', {
            'fields': ('notes',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(DaycareCapacity)
class DaycareCapacityAdmin(admin.ModelAdmin):
    list_display = ['daycare', 'max_capacity', 'accepts_dogs', 'accepts_cats', 'accepts_other']
    list_filter = ['accepts_dogs', 'accepts_cats', 'accepts_other']
    search_fields = ['daycare__username', 'daycare__profile__business_name']
    raw_id_fields = ['daycare']


@admin.register(Pet)
class PetAdmin(admin.ModelAdmin):
    list_display = ['name', 'species', 'breed', 'gender', 'age', 'weight', 'owner', 'status', 'has_chip']
    list_filter = ['species', 'gender', 'status', 'has_chip', 'created_at']
    search_fields = ['name', 'breed', 'owner__username']
    readonly_fields = ['age', 'created_at', 'updated_at']
    fieldsets = (
        ('Información Básica', {
            'fields': ('name', 'species', 'breed', 'gender', 'birth_date', 'weight', 'photo')
        }),
        ('Identificación', {
            'fields': ('has_chip', 'chip_number')
        }),
        ('Estado', {
            'fields': ('status', 'owner')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(HealthRecord)
class HealthRecordAdmin(admin.ModelAdmin):
    list_display = ['pet', 'record_type', 'veterinarian', 'date', 'is_recurring', 'next_due_date']
    list_filter = ['record_type', 'date', 'is_recurring', 'created_at']
    search_fields = ['pet__name', 'veterinarian', 'description']
    readonly_fields = ['created_at']
    fieldsets = (
        ('Información General', {
            'fields': ('pet', 'record_type', 'veterinarian', 'date')
        }),
        ('Detalles Médicos', {
            'fields': ('description', 'diagnosis', 'treatment', 'medications', 'discharge_date')
        }),
        ('Recordatorios', {
            'fields': ('is_recurring', 'recurrence_months', 'next_due_date', 'reminder_notes')
        }),
        ('Otros', {
            'fields': ('cost', 'notes', 'created_at')
        }),
    )


@admin.register(EmergencyContact)
class EmergencyContactAdmin(admin.ModelAdmin):
    list_display = ['pet', 'name', 'phone', 'relationship', 'is_primary']
    list_filter = ['relationship', 'is_primary']
    search_fields = ['pet__name', 'name', 'phone']


@admin.register(Allergy)
class AllergyAdmin(admin.ModelAdmin):
    list_display = ['pet', 'name', 'severity', 'discovered_date']
    list_filter = ['severity', 'discovered_date']
    search_fields = ['pet__name', 'name']


@admin.register(FeedingInfo)
class FeedingInfoAdmin(admin.ModelAdmin):
    list_display = ['pet', 'food_type', 'brand', 'quantity', 'frequency', 'is_active']
    list_filter = ['is_active']
    search_fields = ['pet__name', 'food_type', 'brand']


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ['pet', 'alert_type', 'title', 'is_active', 'created_at']
    list_filter = ['alert_type', 'is_active', 'created_at']
    search_fields = ['pet__name', 'title', 'description']


@admin.register(VaccineRecord)
class VaccineRecordAdmin(admin.ModelAdmin):
    list_display = ['pet', 'vaccine_name', 'date_administered', 'has_booster', 'veterinarian']
    list_filter = ['vaccine_name', 'date_administered', 'has_booster']
    search_fields = ['pet__name', 'vaccine_name', 'veterinarian']
    fieldsets = (
        ('Información de la Vacuna', {
            'fields': ('pet', 'vaccine_name', 'date_administered', 'veterinarian')
        }),
        ('Refuerzos', {
            'fields': ('has_booster', 'booster_1_date', 'booster_2_date')
        }),
        ('Archivos', {
            'fields': ('sticker_photo', 'notes')
        }),
    )


@admin.register(DewormingRecord)
class DewormingRecordAdmin(admin.ModelAdmin):
    list_display = ['pet', 'product_name', 'date_administered', 'next_due_date', 'veterinarian']
    list_filter = ['date_administered', 'next_due_date']
    search_fields = ['pet__name', 'product_name', 'veterinarian']


@admin.register(AlternativeTreatment)
class AlternativeTreatmentAdmin(admin.ModelAdmin):
    list_display = ['pet', 'treatment_name', 'treatment_type', 'start_date', 'end_date', 'practitioner']
    list_filter = ['treatment_type', 'start_date', 'end_date']
    search_fields = ['pet__name', 'treatment_name', 'practitioner']


@admin.register(EmergencyVeterinary)
class EmergencyVeterinaryAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'phone', 'emergency_phone', 'is_24h']
    list_filter = ['is_24h', 'city']
    search_fields = ['name', 'city', 'phone']


@admin.register(EmergencyTransport)
class EmergencyTransportAdmin(admin.ModelAdmin):
    list_display = ['name', 'service_type', 'coverage_area', 'phone', 'is_24h']
    list_filter = ['service_type', 'is_24h']
    search_fields = ['name', 'service_type', 'coverage_area']


@admin.register(PetInsurance)
class PetInsuranceAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_partner', 'website']
    list_filter = ['is_partner']
    search_fields = ['name', 'description']
