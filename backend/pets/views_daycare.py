from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db.models import Q
from django.db import transaction
from datetime import datetime, timedelta
from .models import Pet, UserProfile, DaycareAssignment, VaccineRecord, DewormingRecord, DaycareReservation, DaycareService
from .utils.email import send_welcome_email, generate_temp_password
import json


def is_daycare(user):
    """Verifica si el usuario es guardería"""
    return hasattr(user, 'profile') and user.profile.role == 'daycare'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_dashboard(request):
    """Dashboard de la guardería con estadísticas y alertas"""
    if not is_daycare(request.user):
        return Response(
            {'error': 'No tienes permisos de guardería'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        today = datetime.now().date()
        
        # Mascotas asignadas activas
        active_assignments = DaycareAssignment.objects.filter(
            daycare=request.user,
            status='active'
        ).select_related('pet', 'pet__owner')
        
        # Estadísticas
        total_pets = active_assignments.count()
        pets_by_species = {}
        all_reminders = []
        urgent_reminders = []
        
        for assignment in active_assignments:
            pet = assignment.pet
            
            # Contar por especie
            species = pet.get_species_display()
            pets_by_species[species] = pets_by_species.get(species, 0) + 1
            
            # Obtener recordatorios
            reminders = pet.get_upcoming_reminders()
            for reminder in reminders:
                reminder['pet_id'] = pet.id
                reminder['pet_name'] = pet.name
                reminder['pet_species'] = pet.species
                reminder['owner_name'] = f"{pet.owner.first_name} {pet.owner.last_name}".strip()
                reminder['owner_phone'] = pet.owner.profile.phone if hasattr(pet.owner, 'profile') else None
                all_reminders.append(reminder)
                
                if reminder['days'] <= 7:
                    urgent_reminders.append(reminder)
        
        # Ordenar recordatorios por urgencia
        all_reminders.sort(key=lambda x: x['days'])
        urgent_reminders.sort(key=lambda x: x['days'])
        
        # Info del negocio
        profile = request.user.profile
        
        return Response({
            'business': {
                'name': profile.business_name,
                'phone': profile.business_phone,
                'opening_hours': profile.opening_hours,
            },
            'stats': {
                'total_pets': total_pets,
                'by_species': pets_by_species,
                'total_reminders': len(all_reminders),
                'urgent_reminders': len(urgent_reminders),
            },
            'urgent_reminders': urgent_reminders[:10],  # Top 10 urgentes
            'upcoming_reminders': all_reminders[:20],  # Top 20 próximos
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_pets_list(request):
    """Lista todas las mascotas asignadas a la guardería"""
    if not is_daycare(request.user):
        return Response(
            {'error': 'No tienes permisos de guardería'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Filtros
        status_filter = request.GET.get('status', 'active')
        species_filter = request.GET.get('species', None)
        search = request.GET.get('search', None)
        
        assignments = DaycareAssignment.objects.filter(
            daycare=request.user
        ).select_related('pet', 'pet__owner', 'pet__owner__profile')
        
        if status_filter:
            assignments = assignments.filter(status=status_filter)
        
        if species_filter:
            assignments = assignments.filter(pet__species=species_filter)
        
        if search:
            assignments = assignments.filter(
                Q(pet__name__icontains=search) |
                Q(pet__owner__first_name__icontains=search) |
                Q(pet__owner__last_name__icontains=search)
            )
        
        pets_data = []
        for assignment in assignments:
            pet = assignment.pet
            owner = pet.owner
            reminders = pet.get_upcoming_reminders()
            
            # Próxima desparasitación
            next_deworming = None
            deworming = pet.deworming_records.order_by('next_due_date').first()
            if deworming and deworming.next_due_date:
                days_until = (deworming.next_due_date - datetime.now().date()).days
                next_deworming = {
                    'date': deworming.next_due_date.isoformat(),
                    'days_until': days_until,
                    'product': deworming.product_name,
                    'is_overdue': days_until < 0
                }
            
            # Próxima vacuna
            next_vaccine = None
            for vaccine in pet.vaccine_records.all():
                if vaccine.booster_1_date:
                    days_until = (vaccine.booster_1_date - datetime.now().date()).days
                    if next_vaccine is None or days_until < next_vaccine['days_until']:
                        next_vaccine = {
                            'date': vaccine.booster_1_date.isoformat(),
                            'days_until': days_until,
                            'vaccine_name': vaccine.vaccine_name,
                            'is_overdue': days_until < 0
                        }
                if vaccine.booster_2_date:
                    days_until = (vaccine.booster_2_date - datetime.now().date()).days
                    if next_vaccine is None or days_until < next_vaccine['days_until']:
                        next_vaccine = {
                            'date': vaccine.booster_2_date.isoformat(),
                            'days_until': days_until,
                            'vaccine_name': vaccine.vaccine_name,
                            'is_overdue': days_until < 0
                        }
            
            pet_data = {
                'assignment_id': assignment.id,
                'assignment_status': assignment.status,
                'assignment_start': assignment.start_date.isoformat(),
                'assignment_end': assignment.end_date.isoformat() if assignment.end_date else None,
                'assignment_notes': assignment.notes,
                'can_view_medical': assignment.can_view_medical_history,
                'can_add_records': assignment.can_add_health_records,
                'can_view_owner': assignment.can_view_owner_contact,
                'pet': {
                    'id': pet.id,
                    'name': pet.name,
                    'species': pet.species,
                    'species_display': pet.get_species_display(),
                    'breed': pet.breed,
                    'age': pet.age,
                    'weight': float(pet.weight) if pet.weight else None,
                    'gender': pet.gender,
                    'gender_display': pet.get_gender_display() if pet.gender else None,
                    'status': pet.status,
                    'status_display': pet.get_status_display(),
                    'photo_url': pet.photo.url if pet.photo else None,
                    'has_chip': pet.has_chip,
                    'chip_number': pet.chip_number,
                },
                'owner': {
                    'id': owner.id,
                    'name': f"{owner.first_name} {owner.last_name}".strip(),
                    'email': owner.email if assignment.can_view_owner_contact else None,
                    'phone': owner.profile.phone if hasattr(owner, 'profile') and assignment.can_view_owner_contact else None,
                },
                'health': {
                    'next_deworming': next_deworming,
                    'next_vaccine': next_vaccine,
                    'upcoming_reminders': reminders[:3],
                    'total_reminders': len(reminders),
                    'urgent_count': len([r for r in reminders if r['days'] <= 7]),
                    'allergies_count': pet.allergies.count(),
                }
            }
            
            pets_data.append(pet_data)
        
        # Ordenar por urgencia de recordatorios
        pets_data.sort(
            key=lambda x: x['health']['urgent_count'] if x['health']['urgent_count'] > 0 else 999,
            reverse=True
        )
        
        return Response({
            'pets': pets_data,
            'total': len(pets_data)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_pet_detail(request, pet_id):
    """Detalle completo de una mascota asignada"""
    if not is_daycare(request.user):
        return Response(
            {'error': 'No tienes permisos de guardería'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Verificar que la mascota está asignada a esta guardería
        assignment = DaycareAssignment.objects.filter(
            daycare=request.user,
            pet_id=pet_id,
            status='active'
        ).select_related('pet', 'pet__owner').first()
        
        if not assignment:
            return Response(
                {'error': 'No tienes acceso a esta mascota'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        pet = assignment.pet
        owner = pet.owner
        
        # Datos básicos de la mascota
        pet_data = {
            'id': pet.id,
            'name': pet.name,
            'species': pet.species,
            'species_display': pet.get_species_display(),
            'breed': pet.breed,
            'birth_date': pet.birth_date.isoformat() if pet.birth_date else None,
            'age': pet.age,
            'weight': float(pet.weight) if pet.weight else None,
            'gender': pet.gender,
            'gender_display': pet.get_gender_display() if pet.gender else None,
            'status': pet.status,
            'status_display': pet.get_status_display(),
            'photo_url': pet.photo.url if pet.photo else None,
            'has_chip': pet.has_chip,
            'chip_number': pet.chip_number,
            'created_at': pet.created_at.isoformat(),
        }
        
        # Datos del dueño (si tiene permiso)
        owner_data = {
            'id': owner.id,
            'name': f"{owner.first_name} {owner.last_name}".strip(),
        }
        if assignment.can_view_owner_contact:
            owner_data['email'] = owner.email
            owner_data['phone'] = owner.profile.phone if hasattr(owner, 'profile') else None
            owner_data['address'] = owner.profile.address if hasattr(owner, 'profile') else None
        
        # Historial médico (si tiene permiso)
        medical_data = None
        if assignment.can_view_medical_history:
            # Vacunas
            vaccines = []
            for v in pet.vaccine_records.all().order_by('-date_administered'):
                vaccines.append({
                    'id': v.id,
                    'vaccine_name': v.vaccine_name,
                    'date': v.date_administered.isoformat(),
                    'veterinarian': v.veterinarian,
                    'booster_1': v.booster_1_date.isoformat() if v.booster_1_date else None,
                    'booster_2': v.booster_2_date.isoformat() if v.booster_2_date else None,
                    'notes': v.notes,
                })
            
            # Desparasitaciones
            dewormings = []
            for d in pet.deworming_records.all().order_by('-date_administered'):
                dewormings.append({
                    'id': d.id,
                    'product_name': d.product_name,
                    'date': d.date_administered.isoformat(),
                    'next_due': d.next_due_date.isoformat() if d.next_due_date else None,
                    'veterinarian': d.veterinarian,
                    'notes': d.notes,
                })
            
            # Alergias
            allergies = []
            for a in pet.allergies.all():
                allergies.append({
                    'id': a.id,
                    'name': a.name,
                    'severity': a.severity,
                    'severity_display': a.get_severity_display(),
                    'description': a.description,
                })
            
            # Registros de salud generales
            health_records = []
            for h in pet.health_records.all().order_by('-date')[:10]:
                health_records.append({
                    'id': h.id,
                    'type': h.record_type,
                    'type_display': h.get_record_type_display(),
                    'date': h.date.isoformat(),
                    'description': h.description,
                    'veterinarian': h.veterinarian,
                    'diagnosis': h.diagnosis,
                    'treatment': h.treatment,
                })
            
            # Alimentación
            feeding = []
            for f in pet.feeding_info.filter(is_active=True):
                feeding.append({
                    'id': f.id,
                    'food_type': f.food_type,
                    'brand': f.brand,
                    'quantity': f.quantity,
                    'frequency': f.frequency,
                    'special_notes': f.special_notes,
                })
            
            medical_data = {
                'vaccines': vaccines,
                'dewormings': dewormings,
                'allergies': allergies,
                'health_records': health_records,
                'feeding': feeding,
            }
        
        # Contactos de emergencia
        emergency_contacts = []
        for ec in pet.emergency_contacts.all():
            emergency_contacts.append({
                'id': ec.id,
                'name': ec.name,
                'phone': ec.phone,
                'relationship': ec.relationship,
                'is_primary': ec.is_primary,
            })
        
        # Recordatorios
        reminders = pet.get_upcoming_reminders()
        
        # ============================================
        # HISTORIAL DE VISITAS/RESERVAS
        # ============================================
        visits_history = []
        reservations = DaycareReservation.objects.filter(
            pet=pet,
            daycare=request.user
        ).select_related('service').order_by('-start_date')
        
        total_visits = 0
        total_days = 0
        total_spent = 0
        completed_visits = 0
        
        for res in reservations:
            # Calcular días de esta reserva
            days = (res.end_date - res.start_date).days + 1
            
            visit_data = {
                'id': res.id,
                'start_date': res.start_date.isoformat(),
                'end_date': res.end_date.isoformat(),
                'days': days,
                'status': res.status,
                'status_display': res.get_status_display(),
                'service_name': res.service.name if res.service else 'Sin servicio',
                'service_type': res.service.service_type if res.service else None,
                'total_price': float(res.total_price) if res.total_price else 0,
                'notes': res.notes,
                'created_at': res.created_at.isoformat() if hasattr(res, 'created_at') else None,
            }
            visits_history.append(visit_data)
            
            # Estadísticas
            total_visits += 1
            if res.status in ['confirmed', 'completed']:
                total_days += days
                total_spent += float(res.total_price) if res.total_price else 0
            if res.status == 'completed':
                completed_visits += 1
        
        # Resumen de visitas
        visits_summary = {
            'total_visits': total_visits,
            'completed_visits': completed_visits,
            'total_days': total_days,
            'total_spent': round(total_spent, 2),
            'last_visit': visits_history[0]['end_date'] if visits_history else None,
            'first_visit': visits_history[-1]['start_date'] if visits_history else None,
        }
        
        return Response({
            'assignment': {
                'id': assignment.id,
                'status': assignment.status,
                'start_date': assignment.start_date.isoformat(),
                'end_date': assignment.end_date.isoformat() if assignment.end_date else None,
                'notes': assignment.notes,
                'permissions': {
                    'can_view_medical': assignment.can_view_medical_history,
                    'can_add_records': assignment.can_add_health_records,
                    'can_view_owner': assignment.can_view_owner_contact,
                }
            },
            'pet': pet_data,
            'owner': owner_data,
            'medical': medical_data,
            'emergency_contacts': emergency_contacts,
            'reminders': reminders,
            'visits_history': visits_history,
            'visits_summary': visits_summary,
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_all_reminders(request):
    """Lista todos los recordatorios de todas las mascotas asignadas"""
    if not is_daycare(request.user):
        return Response(
            {'error': 'No tienes permisos de guardería'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        days_filter = int(request.GET.get('days', 30))
        type_filter = request.GET.get('type', None)  # vaccine, deworming, checkup
        
        assignments = DaycareAssignment.objects.filter(
            daycare=request.user,
            status='active'
        ).select_related('pet', 'pet__owner')
        
        all_reminders = []
        for assignment in assignments:
            pet = assignment.pet
            reminders = pet.get_upcoming_reminders()
            
            for reminder in reminders:
                if reminder['days'] <= days_filter:
                    if type_filter is None or reminder['type'] == type_filter:
                        reminder['pet_id'] = pet.id
                        reminder['pet_name'] = pet.name
                        reminder['pet_species'] = pet.species
                        reminder['pet_photo'] = pet.photo.url if pet.photo else None
                        reminder['owner_name'] = f"{pet.owner.first_name} {pet.owner.last_name}".strip()
                        reminder['owner_phone'] = pet.owner.profile.phone if hasattr(pet.owner, 'profile') else None
                        all_reminders.append(reminder)
        
        # Ordenar por días
        all_reminders.sort(key=lambda x: x['days'])
        
        # Agrupar por estado
        overdue = [r for r in all_reminders if r['days'] <= 0]
        urgent = [r for r in all_reminders if 0 < r['days'] <= 7]
        upcoming = [r for r in all_reminders if r['days'] > 7]
        
        return Response({
            'summary': {
                'total': len(all_reminders),
                'overdue': len(overdue),
                'urgent': len(urgent),
                'upcoming': len(upcoming),
            },
            'overdue': overdue,
            'urgent': urgent,
            'upcoming': upcoming,
            'all': all_reminders,
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def daycare_add_assignment(request):
    """Solicitar asignación de una mascota (el dueño debe aprobar)"""
    # Esta función puede ser usada por guarderías para solicitar 
    # o por dueños para asignar directamente
    
    try:
        data = json.loads(request.body)
        pet_id = data.get('pet_id')
        daycare_id = data.get('daycare_id')
        
        if not pet_id:
            return Response(
                {'error': 'Se requiere pet_id'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        pet = Pet.objects.get(id=pet_id)
        
        # Si es el dueño asignando
        if pet.owner == request.user:
            if not daycare_id:
                return Response(
                    {'error': 'Se requiere daycare_id'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            daycare = User.objects.get(id=daycare_id)
            if not hasattr(daycare, 'profile') or daycare.profile.role != 'daycare':
                return Response(
                    {'error': 'El usuario seleccionado no es una guardería'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            assignment_status = 'active'
        
        # Si es la guardería solicitando
        elif is_daycare(request.user):
            daycare = request.user
            assignment_status = 'pending'
        
        else:
            return Response(
                {'error': 'No tienes permisos para esta acción'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Verificar si ya existe una asignación activa
        existing = DaycareAssignment.objects.filter(
            daycare=daycare,
            pet=pet,
            status__in=['active', 'pending']
        ).exists()
        
        if existing:
            return Response(
                {'error': 'Ya existe una asignación activa o pendiente para esta mascota'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Parsear fechas
        start_date_str = data.get('start_date')
        if start_date_str:
            start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
        else:
            start_date = datetime.now().date()
        
        end_date_str = data.get('end_date')
        end_date = None
        if end_date_str:
            end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
        
        # Crear asignación
        assignment = DaycareAssignment.objects.create(
            daycare=daycare,
            pet=pet,
            status=assignment_status,
            start_date=start_date,
            end_date=end_date,
            notes=data.get('notes', ''),
            can_view_medical_history=data.get('can_view_medical', True),
            can_add_health_records=data.get('can_add_records', False),
            can_view_owner_contact=data.get('can_view_owner', True),
        )
        
        return Response({
            'message': 'Asignación creada exitosamente',
            'assignment_id': assignment.id,
            'status': assignment.status
        }, status=status.HTTP_201_CREATED)
        
    except Pet.DoesNotExist:
        return Response(
            {'error': 'Mascota no encontrada'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except User.DoesNotExist:
        return Response(
            {'error': 'Guardería no encontrada'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except json.JSONDecodeError:
        return Response(
            {'error': 'Datos JSON inválidos'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def daycare_update_assignment(request, assignment_id):
    """Actualizar o eliminar una asignación"""
    try:
        assignment = DaycareAssignment.objects.get(id=assignment_id)
        
        # DELETE - Eliminar/Desvincular asignación
        if request.method == 'DELETE':
            # Solo el dueño de la mascota puede eliminar la asignación
            if assignment.pet.owner == request.user:
                assignment.delete()
                return Response({
                    'message': 'Mascota desvinculada exitosamente'
                }, status=status.HTTP_200_OK)
            # La guardería puede marcarla como inactiva pero no eliminarla
            elif assignment.daycare == request.user:
                assignment.status = 'inactive'
                assignment.save()
                return Response({
                    'message': 'Asignación desactivada'
                }, status=status.HTTP_200_OK)
            else:
                return Response(
                    {'error': 'No tienes permisos para esta acción'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
        
        # PUT - Actualizar asignación
        data = json.loads(request.body)
        
        # El dueño puede aprobar/rechazar solicitudes pendientes
        if assignment.pet.owner == request.user:
            if 'status' in data:
                if data['status'] in ['active', 'inactive']:
                    assignment.status = data['status']
        
        # La guardería puede actualizar sus propias asignaciones
        elif assignment.daycare == request.user:
            if 'notes' in data:
                assignment.notes = data['notes']
            if 'end_date' in data:
                assignment.end_date = data['end_date']
            # Solo puede terminar (no reactivar sin permiso del dueño)
            if data.get('status') == 'inactive':
                assignment.status = 'inactive'
        
        else:
            return Response(
                {'error': 'No tienes permisos para esta acción'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        assignment.save()
        
        return Response({
            'message': 'Asignación actualizada exitosamente'
        }, status=status.HTTP_200_OK)
        
    except DaycareAssignment.DoesNotExist:
        return Response(
            {'error': 'Asignación no encontrada'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except json.JSONDecodeError:
        return Response(
            {'error': 'Datos JSON inválidos'}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_daycares(request):
    """Lista todas las guarderías disponibles (para que dueños puedan asignar)"""
    try:
        from .models import DaycareService, DaycareCapacity
        
        daycares = UserProfile.objects.filter(
            role='daycare',
            is_active=True
        ).select_related('user')
        
        daycares_data = []
        for profile in daycares:
            user = profile.user
            pets_count = DaycareAssignment.objects.filter(
                daycare=user,
                status='active'
            ).count()
            
            # Obtener servicios y capacidad
            services = DaycareService.objects.filter(
                daycare=user,
                is_active=True
            ).values('id', 'name', 'service_type', 'price')
            
            try:
                capacity = DaycareCapacity.objects.get(daycare=user)
                capacity_info = {
                    'max_capacity': capacity.max_capacity,
                    'accepts_dogs': capacity.accepts_dogs,
                    'accepts_cats': capacity.accepts_cats,
                    'accepts_other': capacity.accepts_other,
                }
            except DaycareCapacity.DoesNotExist:
                capacity_info = None
            
            daycares_data.append({
                'id': user.id,
                'username': user.username,
                'business_name': profile.business_name or f"{user.first_name} {user.last_name}",
                'business_address': profile.business_address,
                'business_phone': profile.business_phone,
                'business_email': profile.business_email,
                'business_description': profile.business_description,
                'opening_hours': profile.opening_hours,
                'pets_count': pets_count,
                'services': list(services),
                'capacity': capacity_info,
            })
        
        return Response({
            'daycares': daycares_data,
            'total': len(daycares_data)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# ============================================
# ENDPOINTS PARA CREAR DUEÑOS Y MASCOTAS
# ============================================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def daycare_create_owner(request):
    """
    Crea un nuevo dueño desde la guardería y envía email con credenciales.
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden crear dueños'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        data = json.loads(request.body) if request.body else {}
    except json.JSONDecodeError:
        data = request.data
    
    # Validar campos requeridos
    email = data.get('email')
    first_name = data.get('first_name', '')
    last_name = data.get('last_name', '')
    phone = data.get('phone', '')
    
    if not email:
        return Response(
            {'error': 'El email es requerido'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Verificar que el email no existe
    if User.objects.filter(email=email).exists():
        return Response(
            {'error': 'Ya existe un usuario con este email'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Verificar que el username no existe
    username = email.split('@')[0]
    base_username = username
    counter = 1
    while User.objects.filter(username=username).exists():
        username = f"{base_username}{counter}"
        counter += 1
    
    # Generar contraseña temporal
    temp_password = generate_temp_password()
    
    try:
        with transaction.atomic():
            # Crear usuario
            user = User.objects.create_user(
                username=username,
                email=email,
                password=temp_password,
                first_name=first_name,
                last_name=last_name
            )
            
            # Actualizar perfil
            profile = user.profile
            profile.role = 'owner'
            profile.phone = phone
            profile.address = data.get('address', '')
            profile.save()
            
            # Intentar enviar email
            email_sent = False
            try:
                email_sent = send_welcome_email(user, temp_password)
            except Exception as e:
                # No fallar si el email no se puede enviar
                pass
            
            return Response({
                'message': 'Dueño creado exitosamente',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'phone': profile.phone,
                },
                'email_sent': email_sent,
                'temp_password': temp_password if not email_sent else None,  # Solo mostrar si no se envió email
            }, status=status.HTTP_201_CREATED)
            
    except Exception as e:
        return Response(
            {'error': f'Error al crear usuario: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def daycare_create_pet(request):
    """
    Crea una mascota para un dueño existente (desde la guardería).
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden crear mascotas'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        data = json.loads(request.body) if request.body else {}
    except json.JSONDecodeError:
        data = request.data
    
    # Validar campos requeridos
    owner_id = data.get('owner_id')
    name = data.get('name')
    species = data.get('species')
    breed = data.get('breed', 'Mestizo')
    
    if not owner_id:
        return Response(
            {'error': 'Se requiere owner_id'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not name:
        return Response(
            {'error': 'El nombre es requerido'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not species:
        return Response(
            {'error': 'La especie es requerida'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Verificar que el dueño existe
    try:
        owner = User.objects.get(id=owner_id)
        if not hasattr(owner, 'profile') or owner.profile.role != 'owner':
            return Response(
                {'error': 'El usuario no es un dueño válido'},
                status=status.HTTP_400_BAD_REQUEST
            )
    except User.DoesNotExist:
        return Response(
            {'error': 'Dueño no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    try:
        # Parsear fecha de nacimiento si se proporciona
        birth_date = None
        if data.get('birth_date'):
            try:
                birth_date = datetime.strptime(data['birth_date'], '%Y-%m-%d').date()
            except ValueError:
                pass
        
        # Crear mascota
        pet = Pet.objects.create(
            owner=owner,
            name=name,
            species=species,
            breed=breed,
            gender=data.get('gender'),
            birth_date=birth_date,
            weight=data.get('weight', 0),
            has_chip=data.get('has_chip', False),
            chip_number=data.get('chip_number', ''),
            status=data.get('status', 'healthy'),
        )
        
        # Crear asignación automática a esta guardería si se solicita
        if data.get('auto_assign', True):
            DaycareAssignment.objects.create(
                daycare=request.user,
                pet=pet,
                status='active',
                start_date=datetime.now().date(),
                can_view_medical_history=True,
                can_add_health_records=True,
                can_view_owner_contact=True,
            )
        
        return Response({
            'message': 'Mascota creada exitosamente',
            'pet': {
                'id': pet.id,
                'name': pet.name,
                'species': pet.species,
                'species_display': pet.get_species_display(),
                'breed': pet.breed,
                'gender': pet.gender,
                'birth_date': pet.birth_date.isoformat() if pet.birth_date else None,
                'weight': float(pet.weight) if pet.weight else None,
                'owner_id': owner.id,
                'owner_name': f"{owner.first_name} {owner.last_name}".strip() or owner.username,
            },
            'auto_assigned': data.get('auto_assign', True),
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': f'Error al crear mascota: {str(e)}'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_list_owners(request):
    """
    Lista los dueños que tienen mascotas asignadas a esta guardería.
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden ver esta lista'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Obtener dueños con mascotas asignadas
        assignments = DaycareAssignment.objects.filter(
            daycare=request.user
        ).select_related('pet__owner', 'pet__owner__profile')
        
        # Usar set para evitar duplicados
        owner_ids = set()
        owners_data = []
        
        for assignment in assignments:
            owner = assignment.pet.owner
            if owner.id not in owner_ids:
                owner_ids.add(owner.id)
                
                # Contar mascotas de este dueño asignadas
                pets_count = Pet.objects.filter(
                    owner=owner,
                    daycare_assignments__daycare=request.user
                ).distinct().count()
                
                owners_data.append({
                    'id': owner.id,
                    'username': owner.username,
                    'email': owner.email,
                    'name': f"{owner.first_name} {owner.last_name}".strip() or owner.username,
                    'phone': owner.profile.phone if hasattr(owner, 'profile') else None,
                    'pets_count': pets_count,
                })
        
        # También incluir todos los dueños del sistema para poder crear mascotas
        all_owners = UserProfile.objects.filter(
            role='owner',
            is_active=True
        ).select_related('user')
        
        for profile in all_owners:
            if profile.user.id not in owner_ids:
                owner_ids.add(profile.user.id)
                owners_data.append({
                    'id': profile.user.id,
                    'username': profile.user.username,
                    'email': profile.user.email,
                    'name': f"{profile.user.first_name} {profile.user.last_name}".strip() or profile.user.username,
                    'phone': profile.phone,
                    'pets_count': 0,
                    'not_assigned': True,
                })
        
        return Response({
            'owners': owners_data,
            'total': len(owners_data)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
