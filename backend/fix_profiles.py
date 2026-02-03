#!/usr/bin/env python
"""
Script para verificar y arreglar los perfiles de usuario
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'arkaiv_pets.settings')
django.setup()

from django.contrib.auth.models import User
from pets.models import UserProfile

print("=" * 50)
print("  Verificando perfiles de usuario")
print("=" * 50)
print()

# Obtener todos los usuarios
users = User.objects.all()
fixed_count = 0

for user in users:
    has_profile = hasattr(user, 'profile')
    
    if not has_profile:
        # Crear perfil si no existe
        role = 'admin' if user.is_superuser else 'owner'
        UserProfile.objects.create(user=user, role=role)
        print(f"[CREADO] Perfil para {user.username} (rol: {role})")
        fixed_count += 1
    else:
        # Si es superusuario, asegurarse de que tenga rol admin
        if user.is_superuser and user.profile.role != 'admin':
            user.profile.role = 'admin'
            user.profile.save()
            print(f"[ARREGLADO] {user.username} ahora tiene rol: admin")
            fixed_count += 1
        else:
            print(f"[OK] {user.username} - rol: {user.profile.role}")

print()
print("=" * 50)
print(f"  Perfiles arreglados: {fixed_count}")
print("=" * 50)
