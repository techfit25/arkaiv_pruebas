#!/bin/bash

echo "🐾 Configurando Arkaiv Pets - Sistema Unificado en un Solo Puerto"
echo "=================================================================="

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

# Construir React para producción
echo "🔨 Construyendo React para producción..."
npm run build:prod

# Configurar backend Django
echo "🐍 Configurando backend Django..."
cd backend

# Crear directorios necesarios
echo "📁 Creando directorios necesarios..."
mkdir -p static templates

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

# Recolectar archivos estáticos
echo "📦 Recolectando archivos estáticos..."
python manage.py collectstatic --noinput

# Crear superusuario
echo "👤 Creando superusuario para Django Admin..."
echo "Por favor ingresa los datos del superusuario:"
python manage.py createsuperuser

echo ""
echo "🎉 ¡Configuración completada!"
echo ""
echo "🌐 Tu app Arkaiv Pets está lista en:"
echo "   http://localhost:8000"
echo ""
echo "📱 URLs principales:"
echo "   • App principal: http://localhost:8000"
echo "   • Admin Django: http://localhost:8000/admin"
echo "   • API: http://localhost:8000/api/"
echo ""
echo "🚀 Para ejecutar el sistema:"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python manage.py runserver"
echo ""
echo "✨ Ventajas de esta configuración:"
echo "   • ✅ Un solo puerto (8000)"
echo "   • ✅ No hay problemas de CORS"
echo "   • ✅ Fácil despliegue en producción"
echo "   • ✅ React y Django integrados"
echo ""
echo "¡Gracias por usar Arkaiv Pets! 🐾❤️"
