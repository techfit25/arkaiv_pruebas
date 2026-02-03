#!/bin/bash

echo "🐾 Arkaiv Pets - Script de Desarrollo"
echo "====================================="

if [ "$1" = "dev" ]; then
    echo "🚀 Iniciando modo DESARROLLO..."
    echo "   • React: http://localhost:3000"
    echo "   • Django API: http://localhost:8000"
    echo ""
    
    # Iniciar Django en segundo plano
    echo "🐍 Iniciando Django..."
    cd backend
    source venv/bin/activate
    python manage.py runserver &
    DJANGO_PID=$!
    cd ..
    
    # Iniciar React
    echo "⚛️ Iniciando React..."
    npm start
    
    # Limpiar proceso de Django al salir
    echo "🧹 Limpiando procesos..."
    kill $DJANGO_PID
    
elif [ "$1" = "prod" ]; then
    echo "🚀 Iniciando modo PRODUCCIÓN..."
    echo "   • Todo en: http://localhost:8000"
    echo ""
    
    # Construir React
    echo "🔨 Construyendo React..."
    npm run build:prod
    
    # Iniciar Django
    echo "🐍 Iniciando Django..."
    cd backend
    source venv/bin/activate
    python manage.py collectstatic --noinput
    python manage.py runserver
    cd ..
    
else
    echo "❌ Uso: ./dev.sh [dev|prod]"
    echo ""
    echo "Modos disponibles:"
    echo "  dev   - React en puerto 3000, Django en 8000 (desarrollo)"
    echo "  prod  - Todo en puerto 8000 (producción)"
    echo ""
    echo "Ejemplos:"
    echo "  ./dev.sh dev   # Modo desarrollo"
    echo "  ./dev.sh prod  # Modo producción"
fi
