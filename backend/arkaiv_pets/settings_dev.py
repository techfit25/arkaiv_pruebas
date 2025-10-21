"""
Configuración de desarrollo para Arkaiv Pets
Permite alternar entre modo desarrollo (React en puerto 3000) y producción (todo en puerto 8000)
"""

from .settings import *

# Modo desarrollo: React corre en puerto 3000, Django en 8000
DEVELOPMENT_MODE = True

if DEVELOPMENT_MODE:
    # Habilitar CORS para desarrollo
    CORS_ALLOWED_ORIGINS = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]
    CORS_ALLOW_CREDENTIALS = True
    
    # No servir React desde Django en desarrollo
    REACT_APP_DIR = None
else:
    # Modo producción: todo desde Django
    CORS_ALLOWED_ORIGINS = []
    CORS_ALLOW_CREDENTIALS = False
