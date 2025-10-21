from django.contrib import admin
from .models import (
    Pet, HealthRecord, EmergencyContact, Allergy, FeedingInfo, 
    Alert, VaccineRecord, DewormingRecord, AlternativeTreatment,
    EmergencyVeterinary, EmergencyTransport, PetInsurance
)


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
