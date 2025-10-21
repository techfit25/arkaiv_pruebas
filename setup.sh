#!/bin/bash

echo "🐾 Configurando Arkaiv Pets - Sistema de Historiales de Salud"
echo "================================================================"

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org/"
    exit 1
fi

# Verificar si Python está instalado
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 no está instalado. Por favor instálalo desde https://python.org/"
    exit 1
fi

echo "✅ Node.js y Python 3 están instalados"

# Instalar dependencias del frontend
echo "📦 Instalando dependencias del frontend..."
npm install

# Configurar backend Django
echo "🐍 Configurando backend Django..."
cd backend

# Crear entorno virtual
echo "🔧 Creando entorno virtual..."
python3 -m venv venv

# Activar entorno virtual
echo "🚀 Activando entorno virtual..."
source venv/bin/activate

# Instalar dependencias de Python
echo "📦 Instalando dependencias de Python..."
pip install -r requirements.txt

# Instalar django-filter (requerido por las vistas)
pip install django-filter

# Ejecutar migraciones
echo "🗄️ Ejecutando migraciones..."
python manage.py makemigrations
python manage.py migrate

# Crear superusuario
echo "👤 Creando superusuario para Django Admin..."
echo "Por favor ingresa los datos del superusuario:"
python manage.py createsuperuser

echo ""
echo "🎉 ¡Configuración completada!"
echo ""
echo "Para ejecutar el sistema:"
echo ""
echo "Frontend (React):"
echo "  npm start"
echo "  http://localhost:3000"
echo ""
echo "Backend (Django):"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  python manage.py runserver"
echo "  http://localhost:8000"
echo ""
echo "Django Admin:"
echo "  http://localhost:8000/admin"
echo ""
echo "¡Gracias por usar Arkaiv Pets! 🐾❤️"
