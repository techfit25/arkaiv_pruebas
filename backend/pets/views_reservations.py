"""
Views para el sistema de reservas de guardería.
Incluye endpoints para servicios, capacidad y reservas.
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.db.models import Count, Q, Sum
from django.db import transaction
from datetime import datetime, timedelta
import json

from .models import (
    Pet, UserProfile, DaycareService, DaycareCapacity, DaycareReservation
)
from .serializers import (
    DaycareServiceSerializer, DaycareCapacitySerializer,
    DaycareReservationSerializer, DaycareReservationCreateSerializer
)


def is_daycare(user):
    """Verifica si el usuario es guardería"""
    return hasattr(user, 'profile') and user.profile.role == 'daycare'


def is_owner(user):
    """Verifica si el usuario es dueño"""
    return hasattr(user, 'profile') and user.profile.role == 'owner'


# ============================================
# ENDPOINTS DE SERVICIOS Y PRECIOS
# ============================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def daycare_services(request):
    """
    GET: Lista servicios de la guardería actual
    POST: Crea un nuevo servicio
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden gestionar servicios'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    if request.method == 'GET':
        services = DaycareService.objects.filter(daycare=request.user)
        serializer = DaycareServiceSerializer(services, many=True)
        return Response({
            'services': serializer.data,
            'total': services.count()
        })
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body) if request.body else {}
        except json.JSONDecodeError:
            data = request.data
        
        serializer = DaycareServiceSerializer(data=data)
        if serializer.is_valid():
            serializer.save(daycare=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def daycare_service_detail(request, service_id):
    """
    GET: Obtiene un servicio específico
    PUT: Actualiza un servicio
    DELETE: Elimina un servicio
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden gestionar servicios'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    try:
        service = DaycareService.objects.get(id=service_id, daycare=request.user)
    except DaycareService.DoesNotExist:
        return Response(
            {'error': 'Servicio no encontrado'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = DaycareServiceSerializer(service)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body) if request.body else {}
        except json.JSONDecodeError:
            data = request.data
        
        serializer = DaycareServiceSerializer(service, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        service.delete()
        return Response({'message': 'Servicio eliminado'}, status=status.HTTP_204_NO_CONTENT)


# ============================================
# ENDPOINTS DE CAPACIDAD
# ============================================

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def daycare_capacity(request):
    """
    GET: Obtiene la configuración de capacidad
    PUT: Actualiza la configuración de capacidad
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden gestionar capacidad'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Obtener o crear capacidad
    capacity, created = DaycareCapacity.objects.get_or_create(
        daycare=request.user,
        defaults={'max_capacity': 10}
    )
    
    if request.method == 'GET':
        serializer = DaycareCapacitySerializer(capacity)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body) if request.body else {}
        except json.JSONDecodeError:
            data = request.data
        
        serializer = DaycareCapacitySerializer(capacity, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ============================================
# ENDPOINTS DE RESERVAS (GUARDERÍA)
# ============================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def daycare_reservations(request):
    """
    GET: Lista reservas de la guardería
    POST: Crea una reserva (desde la guardería)
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden acceder a estas reservas'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    if request.method == 'GET':
        # Filtros
        status_filter = request.GET.get('status')
        start_date = request.GET.get('start_date')
        end_date = request.GET.get('end_date')
        
        reservations = DaycareReservation.objects.filter(
            daycare=request.user
        ).select_related('pet', 'owner', 'service')
        
        if status_filter:
            reservations = reservations.filter(status=status_filter)
        
        if start_date:
            reservations = reservations.filter(start_date__gte=start_date)
        
        if end_date:
            reservations = reservations.filter(end_date__lte=end_date)
        
        serializer = DaycareReservationSerializer(
            reservations, 
            many=True, 
            context={'request': request}
        )
        
        # Estadísticas
        stats = {
            'total': reservations.count(),
            'pending': reservations.filter(status='pending').count(),
            'confirmed': reservations.filter(status='confirmed').count(),
            'completed': reservations.filter(status='completed').count(),
            'cancelled': reservations.filter(status='cancelled').count(),
        }
        
        return Response({
            'reservations': serializer.data,
            'stats': stats
        })
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body) if request.body else {}
        except json.JSONDecodeError:
            data = request.data
        
        # Validar que la mascota existe
        pet_id = data.get('pet_id')
        if not pet_id:
            return Response(
                {'error': 'Se requiere pet_id'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            pet = Pet.objects.get(id=pet_id)
        except Pet.DoesNotExist:
            return Response(
                {'error': 'Mascota no encontrada'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Crear la reserva
        service = None
        if data.get('service_id'):
            try:
                service = DaycareService.objects.get(
                    id=data['service_id'],
                    daycare=request.user
                )
            except DaycareService.DoesNotExist:
                pass
        
        try:
            start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
            end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()
        except (KeyError, ValueError):
            return Response(
                {'error': 'Fechas inválidas o faltantes'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        reservation = DaycareReservation.objects.create(
            daycare=request.user,
            pet=pet,
            owner=pet.owner,
            service=service,
            start_date=start_date,
            end_date=end_date,
            start_time=data.get('start_time'),
            end_time=data.get('end_time'),
            status='confirmed',  # Creada por guardería = confirmada
            total_price=data.get('total_price', 0),
            notes=data.get('notes', ''),
            created_by='daycare'
        )
        
        serializer = DaycareReservationSerializer(
            reservation,
            context={'request': request}
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def daycare_reservation_detail(request, reservation_id):
    """
    GET: Obtiene detalle de una reserva
    PUT: Actualiza estado de la reserva
    DELETE: Cancela la reserva
    """
    try:
        if is_daycare(request.user):
            reservation = DaycareReservation.objects.get(
                id=reservation_id,
                daycare=request.user
            )
        elif is_owner(request.user):
            reservation = DaycareReservation.objects.get(
                id=reservation_id,
                owner=request.user
            )
        else:
            return Response(
                {'error': 'No tienes permisos'},
                status=status.HTTP_403_FORBIDDEN
            )
    except DaycareReservation.DoesNotExist:
        return Response(
            {'error': 'Reserva no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if request.method == 'GET':
        serializer = DaycareReservationSerializer(
            reservation,
            context={'request': request}
        )
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        try:
            data = json.loads(request.body) if request.body else {}
        except json.JSONDecodeError:
            data = request.data
        
        # La guardería puede confirmar/completar
        # El dueño solo puede cancelar
        new_status = data.get('status')
        
        if is_daycare(request.user):
            if new_status in ['confirmed', 'cancelled', 'completed']:
                reservation.status = new_status
        elif is_owner(request.user):
            if new_status == 'cancelled':
                reservation.status = 'cancelled'
        
        if 'notes' in data:
            reservation.notes = data['notes']
        
        reservation.save()
        
        serializer = DaycareReservationSerializer(
            reservation,
            context={'request': request}
        )
        return Response(serializer.data)
    
    elif request.method == 'DELETE':
        reservation.status = 'cancelled'
        reservation.save()
        return Response({'message': 'Reserva cancelada'})


# ============================================
# ENDPOINTS DE CALENDARIO Y DISPONIBILIDAD
# ============================================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_calendar(request):
    """
    Calendario de la guardería con reservas y disponibilidad
    """
    if not is_daycare(request.user):
        return Response(
            {'error': 'Solo las guarderías pueden ver su calendario'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # Parámetros de fecha
    start_date_str = request.GET.get('start_date')
    end_date_str = request.GET.get('end_date')
    
    today = datetime.now().date()
    
    if start_date_str:
        start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
    else:
        # Por defecto: inicio del mes actual
        start_date = today.replace(day=1)
    
    if end_date_str:
        end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
    else:
        # Por defecto: fin del mes siguiente
        if today.month == 12:
            end_date = today.replace(year=today.year + 1, month=2, day=1) - timedelta(days=1)
        else:
            next_month = today.month + 2 if today.month < 11 else 1
            year = today.year if today.month < 11 else today.year + 1
            end_date = today.replace(year=year, month=next_month, day=1) - timedelta(days=1)
    
    # Obtener reservas en el rango
    reservations = DaycareReservation.objects.filter(
        daycare=request.user,
        status__in=['pending', 'confirmed'],
        start_date__lte=end_date,
        end_date__gte=start_date
    ).select_related('pet', 'owner', 'service')
    
    # Obtener capacidad
    try:
        capacity = DaycareCapacity.objects.get(daycare=request.user)
        max_capacity = capacity.max_capacity
    except DaycareCapacity.DoesNotExist:
        max_capacity = 10
    
    # Construir datos del calendario
    calendar_data = []
    current_date = start_date
    
    while current_date <= end_date:
        # Contar reservas para este día
        day_reservations = [
            r for r in reservations
            if r.start_date <= current_date <= r.end_date
        ]
        
        occupied = len(day_reservations)
        available = max(0, max_capacity - occupied)
        
        day_data = {
            'date': current_date.isoformat(),
            'occupied': occupied,
            'available': available,
            'max_capacity': max_capacity,
            'is_full': available == 0,
            'reservations': [
                {
                    'id': r.id,
                    'pet_name': r.pet.name,
                    'pet_species': r.pet.species,
                    'owner_name': f"{r.owner.first_name} {r.owner.last_name}".strip(),
                    'status': r.status,
                    'service_name': r.service.name if r.service else None,
                }
                for r in day_reservations
            ]
        }
        
        calendar_data.append(day_data)
        current_date += timedelta(days=1)
    
    # Resumen
    reservations_serializer = DaycareReservationSerializer(
        reservations,
        many=True,
        context={'request': request}
    )
    
    return Response({
        'calendar': calendar_data,
        'reservations': reservations_serializer.data,
        'max_capacity': max_capacity,
        'date_range': {
            'start': start_date.isoformat(),
            'end': end_date.isoformat()
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_availability(request, daycare_id):
    """
    Disponibilidad pública de una guardería específica (para dueños)
    """
    try:
        daycare = User.objects.get(id=daycare_id)
        if not hasattr(daycare, 'profile') or daycare.profile.role != 'daycare':
            return Response(
                {'error': 'La guardería no existe'},
                status=status.HTTP_404_NOT_FOUND
            )
    except User.DoesNotExist:
        return Response(
            {'error': 'Guardería no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Parámetros de fecha
    start_date_str = request.GET.get('start_date')
    end_date_str = request.GET.get('end_date')
    
    today = datetime.now().date()
    
    if start_date_str:
        start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
    else:
        start_date = today
    
    if end_date_str:
        end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
    else:
        end_date = today + timedelta(days=60)
    
    # Obtener reservas confirmadas
    reservations = DaycareReservation.objects.filter(
        daycare=daycare,
        status__in=['pending', 'confirmed'],
        start_date__lte=end_date,
        end_date__gte=start_date
    )
    
    # Obtener capacidad
    try:
        capacity = DaycareCapacity.objects.get(daycare=daycare)
        max_capacity = capacity.max_capacity
        accepted_species = capacity.get_accepted_species()
    except DaycareCapacity.DoesNotExist:
        max_capacity = 10
        accepted_species = ['dog', 'cat']
    
    # Construir disponibilidad
    availability = []
    current_date = start_date
    
    while current_date <= end_date:
        day_count = sum(
            1 for r in reservations
            if r.start_date <= current_date <= r.end_date
        )
        
        available = max(0, max_capacity - day_count)
        
        availability.append({
            'date': current_date.isoformat(),
            'available': available,
            'is_available': available > 0,
            'is_full': available == 0
        })
        
        current_date += timedelta(days=1)
    
    # Obtener servicios activos
    services = DaycareService.objects.filter(
        daycare=daycare,
        is_active=True
    )
    services_serializer = DaycareServiceSerializer(services, many=True)
    
    # Info de la guardería
    profile = daycare.profile
    
    return Response({
        'daycare': {
            'id': daycare.id,
            'business_name': profile.business_name or f"{daycare.first_name} {daycare.last_name}",
            'business_address': profile.business_address,
            'business_phone': profile.business_phone,
            'business_email': profile.business_email,
            'business_description': profile.business_description,
            'opening_hours': profile.opening_hours,
        },
        'capacity': {
            'max': max_capacity,
            'accepted_species': accepted_species
        },
        'services': services_serializer.data,
        'availability': availability,
        'date_range': {
            'start': start_date.isoformat(),
            'end': end_date.isoformat()
        }
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def daycare_public_services(request, daycare_id):
    """
    Servicios públicos de una guardería (para que dueños vean precios)
    """
    try:
        daycare = User.objects.get(id=daycare_id)
        if not hasattr(daycare, 'profile') or daycare.profile.role != 'daycare':
            return Response(
                {'error': 'La guardería no existe'},
                status=status.HTTP_404_NOT_FOUND
            )
    except User.DoesNotExist:
        return Response(
            {'error': 'Guardería no encontrada'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    services = DaycareService.objects.filter(
        daycare=daycare,
        is_active=True
    )
    serializer = DaycareServiceSerializer(services, many=True)
    
    return Response({
        'services': serializer.data,
        'total': services.count()
    })


# ============================================
# ENDPOINTS DE RESERVAS (DUEÑOS)
# ============================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def owner_reservations(request):
    """
    GET: Lista reservas del dueño
    POST: Crea una nueva reserva
    """
    if request.method == 'GET':
        status_filter = request.GET.get('status')
        
        reservations = DaycareReservation.objects.filter(
            owner=request.user
        ).select_related('daycare', 'pet', 'service')
        
        if status_filter:
            reservations = reservations.filter(status=status_filter)
        
        serializer = DaycareReservationSerializer(
            reservations,
            many=True,
            context={'request': request}
        )
        
        # Estadísticas
        stats = {
            'total': reservations.count(),
            'pending': reservations.filter(status='pending').count(),
            'confirmed': reservations.filter(status='confirmed').count(),
            'completed': reservations.filter(status='completed').count(),
        }
        
        return Response({
            'reservations': serializer.data,
            'stats': stats
        })
    
    elif request.method == 'POST':
        try:
            data = json.loads(request.body) if request.body else {}
        except json.JSONDecodeError:
            data = request.data
        
        # Validaciones
        daycare_id = data.get('daycare_id')
        pet_id = data.get('pet_id')
        
        if not daycare_id or not pet_id:
            return Response(
                {'error': 'Se requiere daycare_id y pet_id'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verificar guardería
        try:
            daycare = User.objects.get(id=daycare_id)
            if not hasattr(daycare, 'profile') or daycare.profile.role != 'daycare':
                return Response(
                    {'error': 'La guardería no existe'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except User.DoesNotExist:
            return Response(
                {'error': 'Guardería no encontrada'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Verificar mascota
        try:
            pet = Pet.objects.get(id=pet_id, owner=request.user)
        except Pet.DoesNotExist:
            return Response(
                {'error': 'Mascota no encontrada o no te pertenece'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Verificar disponibilidad de especie
        try:
            capacity = DaycareCapacity.objects.get(daycare=daycare)
            accepted = capacity.get_accepted_species()
            if pet.species not in accepted:
                return Response(
                    {'error': f'Esta guardería no acepta {pet.get_species_display()}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except DaycareCapacity.DoesNotExist:
            pass  # No hay restricciones
        
        # Servicio (opcional)
        service = None
        if data.get('service_id'):
            try:
                service = DaycareService.objects.get(
                    id=data['service_id'],
                    daycare=daycare,
                    is_active=True
                )
            except DaycareService.DoesNotExist:
                return Response(
                    {'error': 'Servicio no disponible'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Fechas
        try:
            start_date = datetime.strptime(data['start_date'], '%Y-%m-%d').date()
            end_date = datetime.strptime(data['end_date'], '%Y-%m-%d').date()
        except (KeyError, ValueError):
            return Response(
                {'error': 'Fechas inválidas o faltantes'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if end_date < start_date:
            return Response(
                {'error': 'La fecha de fin debe ser posterior a la de inicio'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if start_date < datetime.now().date():
            return Response(
                {'error': 'No puedes hacer reservas en fechas pasadas'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Verificar disponibilidad
        try:
            capacity = DaycareCapacity.objects.get(daycare=daycare)
            max_capacity = capacity.max_capacity
        except DaycareCapacity.DoesNotExist:
            max_capacity = 10
        
        # Verificar cada día del rango
        current_date = start_date
        while current_date <= end_date:
            day_count = DaycareReservation.objects.filter(
                daycare=daycare,
                status__in=['pending', 'confirmed'],
                start_date__lte=current_date,
                end_date__gte=current_date
            ).count()
            
            if day_count >= max_capacity:
                return Response(
                    {'error': f'No hay disponibilidad para el día {current_date}'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            current_date += timedelta(days=1)
        
        # Calcular precio
        total_price = data.get('total_price', 0)
        if service and not total_price:
            days = (end_date - start_date).days + 1
            if service.service_type == 'full_day':
                total_price = float(service.price) * days
            elif service.service_type == 'week':
                weeks = days / 7
                total_price = float(service.price) * weeks
            else:
                total_price = float(service.price)
        
        # Crear reserva
        reservation = DaycareReservation.objects.create(
            daycare=daycare,
            pet=pet,
            owner=request.user,
            service=service,
            start_date=start_date,
            end_date=end_date,
            start_time=data.get('start_time'),
            end_time=data.get('end_time'),
            status='pending',  # Pendiente de confirmación
            total_price=total_price,
            notes=data.get('notes', ''),
            created_by='owner'
        )
        
        serializer = DaycareReservationSerializer(
            reservation,
            context={'request': request}
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)
