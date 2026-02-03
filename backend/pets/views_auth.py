from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import UserProfile
import json


@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def register_user(request):
    """Registrar nuevo usuario"""
    try:
        data = json.loads(request.body)
        
        # Validar datos requeridos
        required_fields = ['username', 'email', 'password', 'first_name', 'last_name']
        for field in required_fields:
            if not data.get(field):
                return Response(
                    {'error': f'El campo {field} es requerido'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Verificar si el usuario ya existe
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
        
        # Obtener rol (por defecto 'owner')
        role = data.get('role', 'owner')
        if role not in ['owner', 'daycare', 'vet', 'admin']:
            role = 'owner'
        
        # Solo admins pueden crear otros admins
        if role == 'admin':
            if not request.user.is_authenticated:
                return Response(
                    {'error': 'No tienes permisos para crear administradores'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
            if not hasattr(request.user, 'profile') or request.user.profile.role != 'admin':
                return Response(
                    {'error': 'No tienes permisos para crear administradores'}, 
                    status=status.HTTP_403_FORBIDDEN
                )
        
        # Crear nuevo usuario
        user = User.objects.create_user(
            username=data['username'],
            email=data['email'],
            password=data['password'],
            first_name=data['first_name'],
            last_name=data['last_name']
        )
        
        # Actualizar perfil con rol y datos adicionales
        if hasattr(user, 'profile'):
            user.profile.role = role
            user.profile.phone = data.get('phone', '')
            user.profile.address = data.get('address', '')
            
            # Si es guardería o veterinaria, guardar datos del negocio
            if role in ['daycare', 'vet']:
                user.profile.business_name = data.get('business_name', '')
                user.profile.business_address = data.get('business_address', '')
                user.profile.business_phone = data.get('business_phone', '')
                user.profile.business_email = data.get('business_email', '')
                user.profile.business_description = data.get('business_description', '')
                user.profile.opening_hours = data.get('opening_hours', '')
            
            user.profile.save()
        
        # Crear token de autenticación
        token, created = Token.objects.get_or_create(user=user)
        
        return Response({
            'message': 'Usuario creado exitosamente',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'full_name': f"{user.first_name} {user.last_name}".strip(),
                'role': user.profile.role if hasattr(user, 'profile') else 'owner',
                'role_display': user.profile.get_role_display() if hasattr(user, 'profile') else 'Dueño',
            }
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


@api_view(['POST'])
@permission_classes([AllowAny])
@csrf_exempt
def login_user(request):
    """Iniciar sesión de usuario"""
    try:
        data = json.loads(request.body)
        
        username = data.get('username') or data.get('email')
        password = data.get('password')
        
        if not username or not password:
            return Response(
                {'error': 'Usuario/email y contraseña son requeridos'}, 
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Autenticar usuario
        user = authenticate(username=username, password=password)
        
        if user is None:
            # Intentar autenticar por email
            try:
                user_obj = User.objects.get(email=username)
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                pass
        
        if user is None:
            return Response(
                {'error': 'Credenciales inválidas'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        # Verificar si el usuario está activo
        if hasattr(user, 'profile') and not user.profile.is_active:
            return Response(
                {'error': 'Tu cuenta ha sido desactivada. Contacta al administrador.'}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Crear o obtener token
        token, created = Token.objects.get_or_create(user=user)
        
        # Obtener información del perfil
        profile_data = {}
        if hasattr(user, 'profile'):
            profile_data = {
                'role': user.profile.role,
                'role_display': user.profile.get_role_display(),
                'phone': user.profile.phone,
                'is_admin': user.profile.is_admin,
                'is_daycare': user.profile.is_daycare,
                'is_vet': user.profile.is_vet,
                'is_owner': user.profile.is_owner,
            }
            
            # Si es guardería o vet, incluir datos del negocio
            if user.profile.role in ['daycare', 'vet']:
                profile_data.update({
                    'business_name': user.profile.business_name,
                    'business_address': user.profile.business_address,
                    'business_phone': user.profile.business_phone,
                    'business_email': user.profile.business_email,
                    'business_description': user.profile.business_description,
                    'opening_hours': user.profile.opening_hours,
                })
        
        return Response({
            'message': 'Login exitoso',
            'token': token.key,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'full_name': f"{user.first_name} {user.last_name}".strip(),
                **profile_data
            }
        }, status=status.HTTP_200_OK)
        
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


@api_view(['POST'])
def logout_user(request):
    """Cerrar sesión de usuario"""
    try:
        # Eliminar token si existe
        if hasattr(request, 'user') and request.user.is_authenticated:
            Token.objects.filter(user=request.user).delete()
        
        return Response({
            'message': 'Logout exitoso'
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
def get_user_profile(request):
    """Obtener perfil del usuario autenticado"""
    try:
        if not request.user.is_authenticated:
            return Response(
                {'error': 'Usuario no autenticado'}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        user = request.user
        profile_data = {}
        
        if hasattr(user, 'profile'):
            profile_data = {
                'role': user.profile.role,
                'role_display': user.profile.get_role_display(),
                'phone': user.profile.phone,
                'address': user.profile.address,
                'is_admin': user.profile.is_admin,
                'is_daycare': user.profile.is_daycare,
                'is_vet': user.profile.is_vet,
                'is_owner': user.profile.is_owner,
                'created_at': user.profile.created_at.isoformat() if user.profile.created_at else None,
            }
            
            if user.profile.role in ['daycare', 'vet']:
                profile_data.update({
                    'business_name': user.profile.business_name,
                    'business_address': user.profile.business_address,
                    'business_phone': user.profile.business_phone,
                    'business_email': user.profile.business_email,
                    'business_description': user.profile.business_description,
                    'opening_hours': user.profile.opening_hours,
                })
        
        return Response({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'full_name': f"{user.first_name} {user.last_name}".strip(),
                **profile_data
            }
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)}, 
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_user_profile(request):
    """Actualizar perfil del usuario"""
    try:
        user = request.user
        data = json.loads(request.body)
        
        # Actualizar datos del usuario
        if 'first_name' in data:
            user.first_name = data['first_name']
        if 'last_name' in data:
            user.last_name = data['last_name']
        if 'email' in data:
            # Verificar que el email no esté en uso
            if User.objects.filter(email=data['email']).exclude(id=user.id).exists():
                return Response(
                    {'error': 'El email ya está en uso'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.email = data['email']
        user.save()
        
        # Actualizar perfil
        if hasattr(user, 'profile'):
            profile = user.profile
            if 'phone' in data:
                profile.phone = data['phone']
            if 'address' in data:
                profile.address = data['address']
            
            # Datos de negocio (solo para daycare/vet)
            if profile.role in ['daycare', 'vet']:
                if 'business_name' in data:
                    profile.business_name = data['business_name']
                if 'business_address' in data:
                    profile.business_address = data['business_address']
                if 'business_phone' in data:
                    profile.business_phone = data['business_phone']
                if 'business_email' in data:
                    profile.business_email = data['business_email']
                if 'business_description' in data:
                    profile.business_description = data['business_description']
                if 'opening_hours' in data:
                    profile.opening_hours = data['opening_hours']
            
            profile.save()
        
        return Response({
            'message': 'Perfil actualizado exitosamente'
        }, status=status.HTTP_200_OK)
        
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
