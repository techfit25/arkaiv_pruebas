from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db.models import Count, Q
from datetime import datetime, timedelta
from .models import Pet, UserProfile, DaycareAssignment, HealthRecord, VaccineRecord, DewormingRecord
import json


def is_admin(user):
    """Verifica si el usuario es administrador"""
    return hasattr(user, 'profile') and user.profile.role == 'admin'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):
    """Dashboard principal del administrador con estadísticas generales"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        today = datetime.now().date()
        thirty_days_ago = today - timedelta(days=30)
        
        # Estadísticas de usuarios
        total_users = User.objects.count()
        users_by_role = UserProfile.objects.values('role').annotate(count=Count('id'))
        new_users_30d = User.objects.filter(date_joined__gte=thirty_days_ago).count()
        active_users = UserProfile.objects.filter(is_active=True).count()
        
        # Estadísticas de mascotas
        total_pets = Pet.objects.count()
        pets_by_species = Pet.objects.values('species').annotate(count=Count('id'))
        new_pets_30d = Pet.objects.filter(created_at__gte=thirty_days_ago).count()
        
        # Estadísticas de registros de salud
        total_health_records = HealthRecord.objects.count()
        total_vaccines = VaccineRecord.objects.count()
        total_dewormings = DewormingRecord.objects.count()
        
        # Recordatorios próximos (en los próximos 7 días)
        upcoming_vaccines = VaccineRecord.objects.filter(
            Q(booster_1_date__gte=today, booster_1_date__lte=today + timedelta(days=7)) |
            Q(booster_2_date__gte=today, booster_2_date__lte=today + timedelta(days=7))
        ).count()
        
        upcoming_dewormings = DewormingRecord.objects.filter(
            next_due_date__gte=today,
            next_due_date__lte=today + timedelta(days=7)
        ).count()
        
        # Usuarios sin mascotas
        users_without_pets = User.objects.filter(
            profile__role='owner'
        ).annotate(
            pet_count=Count('pet')
        ).filter(pet_count=0).count()
        
        # Guarderías activas
        active_daycares = UserProfile.objects.filter(role='daycare', is_active=True).count()
        total_daycare_assignments = DaycareAssignment.objects.filter(status='active').count()
        
        return Response({
            'users': {
                'total': total_users,
                'by_role': {item['role']: item['count'] for item in users_by_role},
                'new_last_30_days': new_users_30d,
                'active': active_users,
                'without_pets': users_without_pets,
            },
            'pets': {
                'total': total_pets,
                'by_species': {item['species']: item['count'] for item in pets_by_species},
                'new_last_30_days': new_pets_30d,
            },
            'health': {
                'total_records': total_health_records,
                'total_vaccines': total_vaccines,
                'total_dewormings': total_dewormings,
                'upcoming_vaccines_7d': upcoming_vaccines,
                'upcoming_dewormings_7d': upcoming_dewormings,
            },
            'daycares': {
                'active': active_daycares,
                'total_assignments': total_daycare_assignments,
            }
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_users_list(request):
    """Lista todos los usuarios con sus detalles"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Filtros opcionales
        role_filter = request.GET.get('role', None)
        search = request.GET.get('search', None)
        
        users = User.objects.all().select_related('profile').prefetch_related('pet_set')
        
        if role_filter:
            users = users.filter(profile__role=role_filter)
        
        if search:
            users = users.filter(
                Q(username__icontains=search) |
                Q(email__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search)
            )
        
        users_data = []
        for user in users:
            pets = user.pet_set.all()
            profile = user.profile if hasattr(user, 'profile') else None
            
            # Contar recordatorios por mascota
            total_reminders = 0
            upcoming_reminders = 0
            for pet in pets:
                reminders = pet.get_upcoming_reminders()
                total_reminders += len(reminders)
                upcoming_reminders += len([r for r in reminders if r['days'] <= 7])
            
            user_data = {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'full_name': f"{user.first_name} {user.last_name}".strip(),
                'date_joined': user.date_joined.isoformat(),
                'last_login': user.last_login.isoformat() if user.last_login else None,
                'is_active': profile.is_active if profile else True,
                'role': profile.role if profile else 'owner',
                'role_display': profile.get_role_display() if profile else 'Dueño',
                'phone': profile.phone if profile else None,
                'pets_count': pets.count(),
                'pets': [
                    {
                        'id': pet.id,
                        'name': pet.name,
                        'species': pet.species,
                        'species_display': pet.get_species_display(),
                        'breed': pet.breed,
                        'has_health_records': pet.health_records.exists(),
                        'has_vaccines': pet.vaccine_records.exists(),
                        'has_dewormings': pet.deworming_records.exists(),
                    }
                    for pet in pets
                ],
                'total_reminders': total_reminders,
                'upcoming_reminders_7d': upcoming_reminders,
            }
            
            # Si es guardería, agregar info del negocio
            if profile and profile.role == 'daycare':
                user_data['business'] = {
                    'name': profile.business_name,
                    'address': profile.business_address,
                    'phone': profile.business_phone,
                    'assigned_pets': DaycareAssignment.objects.filter(
                        daycare=user, status='active'
                    ).count()
                }
            
            users_data.append(user_data)
        
        return Response({
            'users': users_data,
            'total': len(users_data)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_user_detail(request, user_id):
    """Detalle completo de un usuario específico"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        user = User.objects.select_related('profile').prefetch_related(
            'pet_set__health_records',
            'pet_set__vaccine_records',
            'pet_set__deworming_records',
            'pet_set__allergies',
            'pet_set__emergency_contacts'
        ).get(id=user_id)
        
        profile = user.profile if hasattr(user, 'profile') else None
        pets = user.pet_set.all()
        
        pets_data = []
        for pet in pets:
            reminders = pet.get_upcoming_reminders()
            pets_data.append({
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
                'has_chip': pet.has_chip,
                'photo_url': pet.photo.url if pet.photo else None,
                'created_at': pet.created_at.isoformat(),
                'health_records_count': pet.health_records.count(),
                'vaccines_count': pet.vaccine_records.count(),
                'dewormings_count': pet.deworming_records.count(),
                'allergies_count': pet.allergies.count(),
                'emergency_contacts_count': pet.emergency_contacts.count(),
                'upcoming_reminders': reminders[:5],  # Top 5 recordatorios
            })
        
        user_data = {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'full_name': f"{user.first_name} {user.last_name}".strip(),
            'date_joined': user.date_joined.isoformat(),
            'last_login': user.last_login.isoformat() if user.last_login else None,
            'is_active': profile.is_active if profile else True,
            'role': profile.role if profile else 'owner',
            'role_display': profile.get_role_display() if profile else 'Dueño',
            'phone': profile.phone if profile else None,
            'address': profile.address if profile else None,
            'profile_created_at': profile.created_at.isoformat() if profile else None,
            'pets': pets_data,
            'pets_count': len(pets_data),
        }
        
        # Info de negocio para guardería/vet
        if profile and profile.role in ['daycare', 'vet']:
            user_data['business'] = {
                'name': profile.business_name,
                'address': profile.business_address,
                'phone': profile.business_phone,
                'email': profile.business_email,
                'description': profile.business_description,
                'opening_hours': profile.opening_hours,
            }
            
            if profile.role == 'daycare':
                assignments = DaycareAssignment.objects.filter(daycare=user).select_related('pet')
                user_data['daycare_assignments'] = [
                    {
                        'id': a.id,
                        'pet_id': a.pet.id,
                        'pet_name': a.pet.name,
                        'owner_name': f"{a.pet.owner.first_name} {a.pet.owner.last_name}",
                        'status': a.status,
                        'start_date': a.start_date.isoformat(),
                        'end_date': a.end_date.isoformat() if a.end_date else None,
                    }
                    for a in assignments
                ]
        
        return Response(user_data, status=status.HTTP_200_OK)
        
    except User.DoesNotExist:
        return Response(
            {'error': 'Usuario no encontrado'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def admin_update_user(request, user_id):
    """Actualizar datos de un usuario (admin)"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        user = User.objects.get(id=user_id)
        data = json.loads(request.body)
        
        # Actualizar datos básicos
        if 'first_name' in data:
            user.first_name = data['first_name']
        if 'last_name' in data:
            user.last_name = data['last_name']
        if 'email' in data:
            if User.objects.filter(email=data['email']).exclude(id=user_id).exists():
                return Response(
                    {'error': 'El email ya está en uso'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.email = data['email']
        user.save()
        
        # Actualizar perfil
        if hasattr(user, 'profile'):
            profile = user.profile
            if 'role' in data:
                profile.role = data['role']
            if 'is_active' in data:
                profile.is_active = data['is_active']
            if 'phone' in data:
                profile.phone = data['phone']
            if 'address' in data:
                profile.address = data['address']
            
            # Datos de negocio
            if profile.role in ['daycare', 'vet']:
                if 'business_name' in data:
                    profile.business_name = data['business_name']
                if 'business_address' in data:
                    profile.business_address = data['business_address']
                if 'business_phone' in data:
                    profile.business_phone = data['business_phone']
                if 'business_email' in data:
                    profile.business_email = data['business_email']
            
            profile.save()
        
        return Response({
            'message': 'Usuario actualizado exitosamente'
        }, status=status.HTTP_200_OK)
        
    except User.DoesNotExist:
        return Response(
            {'error': 'Usuario no encontrado'}, 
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


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def admin_delete_user(request, user_id):
    """Eliminar/desactivar un usuario"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        user = User.objects.get(id=user_id)
        
        # No permitir eliminar al propio admin
        if user.id == request.user.id:
            return Response(
                {'error': 'No puedes eliminarte a ti mismo'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # En lugar de eliminar, desactivamos
        if hasattr(user, 'profile'):
            user.profile.is_active = False
            user.profile.save()
        
        user.is_active = False
        user.save()
        
        return Response({
            'message': 'Usuario desactivado exitosamente'
        }, status=status.HTTP_200_OK)
        
    except User.DoesNotExist:
        return Response(
            {'error': 'Usuario no encontrado'}, 
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_all_reminders(request):
    """Obtiene todos los recordatorios de todas las mascotas"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Filtros
        days_ahead = int(request.GET.get('days', 30))
        species_filter = request.GET.get('species', None)
        
        pets = Pet.objects.all().select_related('owner')
        
        if species_filter:
            pets = pets.filter(species=species_filter)
        
        all_reminders = []
        for pet in pets:
            reminders = pet.get_upcoming_reminders()
            for reminder in reminders:
                if reminder['days'] <= days_ahead:
                    reminder['pet_id'] = pet.id
                    reminder['pet_name'] = pet.name
                    reminder['pet_species'] = pet.species
                    reminder['owner_id'] = pet.owner.id
                    reminder['owner_name'] = f"{pet.owner.first_name} {pet.owner.last_name}".strip()
                    reminder['owner_email'] = pet.owner.email
                    all_reminders.append(reminder)
        
        # Ordenar por días
        all_reminders.sort(key=lambda x: x['days'])
        
        return Response({
            'reminders': all_reminders,
            'total': len(all_reminders)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_create_user(request):
    """Crear un nuevo usuario (cualquier rol) desde admin"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        data = json.loads(request.body)
        
        # Validar campos requeridos
        required_fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role']
        for field in required_fields:
            if not data.get(field):
                return Response(
                    {'error': f'El campo {field} es requerido'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Verificar duplicados
        if User.objects.filter(username=data['username']).exists():
            return Response(
                {'error': 'El nombre de usuario ya existe'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if User.objects.filter(email=data['email']).exists():
            return Response(
                {'error': 'El email ya está registrado'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Validar rol
        valid_roles = ['owner', 'daycare', 'vet', 'admin']
        if data['role'] not in valid_roles:
            return Response(
                {'error': 'Rol inválido'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Crear usuario
        user = User.objects.create_user(
            username=data['username'],
            email=data['email'],
            password=data['password'],
            first_name=data['first_name'],
            last_name=data['last_name']
        )
        
        # Actualizar perfil
        if hasattr(user, 'profile'):
            user.profile.role = data['role']
            user.profile.phone = data.get('phone', '')
            user.profile.address = data.get('address', '')
            
            if data['role'] in ['daycare', 'vet']:
                user.profile.business_name = data.get('business_name', '')
                user.profile.business_address = data.get('business_address', '')
                user.profile.business_phone = data.get('business_phone', '')
                user.profile.business_email = data.get('business_email', '')
                user.profile.business_description = data.get('business_description', '')
                user.profile.opening_hours = data.get('opening_hours', '')
            
            user.profile.save()
        
        return Response({
            'message': 'Usuario creado exitosamente',
            'user_id': user.id
        }, status=status.HTTP_201_CREATED)
        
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
def admin_pets_list(request):
    """Lista todas las mascotas para el panel de admin"""
    if not is_admin(request.user):
        return Response(
            {'error': 'No tienes permisos de administrador'}, 
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        # Filtros opcionales
        species_filter = request.GET.get('species', None)
        search = request.GET.get('search', None)
        status_filter = request.GET.get('status', None)
        
        pets = Pet.objects.all().select_related('owner', 'owner__profile')
        
        if species_filter:
            pets = pets.filter(species=species_filter)
        
        if status_filter:
            pets = pets.filter(status=status_filter)
        
        if search:
            pets = pets.filter(
                Q(name__icontains=search) |
                Q(breed__icontains=search) |
                Q(owner__first_name__icontains=search) |
                Q(owner__last_name__icontains=search) |
                Q(owner__email__icontains=search)
            )
        
        pets_data = []
        for pet in pets:
            owner = pet.owner
            owner_name = f"{owner.first_name} {owner.last_name}".strip() if owner else 'Sin dueño'
            
            pets_data.append({
                'id': pet.id,
                'name': pet.name,
                'species': pet.species,
                'species_display': pet.get_species_display(),
                'breed': pet.breed,
                'gender': pet.gender,
                'gender_display': pet.get_gender_display() if pet.gender else None,
                'age': pet.age,
                'weight': float(pet.weight) if pet.weight else None,
                'status': pet.status,
                'status_display': pet.get_status_display(),
                'has_chip': pet.has_chip,
                'chip_number': pet.chip_number if pet.has_chip else None,
                'photo': pet.photo.url if pet.photo else None,
                'owner_id': owner.id if owner else None,
                'owner_name': owner_name,
                'owner_email': owner.email if owner else None,
                'created_at': pet.created_at.isoformat(),
                'health_records_count': pet.health_records.count(),
                'vaccines_count': pet.vaccine_records.count(),
                'dewormings_count': pet.deworming_records.count(),
            })
        
        # Estadísticas rápidas
        stats = {
            'total': len(pets_data),
            'by_species': {},
            'by_status': {},
            'with_chip': sum(1 for p in pets_data if p['has_chip']),
            'without_chip': sum(1 for p in pets_data if not p['has_chip']),
        }
        
        for pet in pets_data:
            species = pet['species']
            pet_status = pet['status']
            stats['by_species'][species] = stats['by_species'].get(species, 0) + 1
            stats['by_status'][pet_status] = stats['by_status'].get(pet_status, 0) + 1
        
        return Response({
            'pets': pets_data,
            'stats': stats,
            'total': len(pets_data)
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
