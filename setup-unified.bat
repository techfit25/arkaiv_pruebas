@echo off
echo 🐾 Configurando Arkaiv Pets - Sistema Unificado en un Solo Puerto
echo ==================================================================

REM Verificar si Node.js está instalado
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org/
    pause
    exit /b 1
)

REM Verificar si Python está instalado
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Python no está instalado. Por favor instálalo desde https://python.org/
    pause
    exit /b 1
)

echo ✅ Node.js y Python están instalados

REM Instalar dependencias del frontend
echo 📦 Instalando dependencias del frontend...
call npm install

REM Construir React para producción
echo 🔨 Construyendo React para producción...
call npm run build:prod

REM Configurar backend Django
echo 🐍 Configurando backend Django...
cd backend

REM Crear directorios necesarios
echo 📁 Creando directorios necesarios...
if not exist "static" mkdir static
if not exist "templates" mkdir templates

REM Crear entorno virtual
echo 🔧 Creando entorno virtual...
python -m venv venv

REM Activar entorno virtual
echo 🚀 Activando entorno virtual...
call venv\Scripts\activate.bat

REM Instalar dependencias de Python
echo 📦 Instalando dependencias de Python...
pip install -r requirements.txt

REM Instalar django-filter
pip install django-filter

REM Ejecutar migraciones
echo 🗄️ Ejecutando migraciones...
python manage.py makemigrations
python manage.py migrate

REM Recolectar archivos estáticos
echo 📦 Recolectando archivos estáticos...
python manage.py collectstatic --noinput

REM Crear superusuario
echo 👤 Creando superusuario para Django Admin...
echo Por favor ingresa los datos del superusuario:
python manage.py createsuperuser

echo.
echo 🎉 ¡Configuración completada!
echo.
echo 🌐 Tu app Arkaiv Pets está lista en:
echo    http://localhost:8000
echo.
echo 📱 URLs principales:
echo    • App principal: http://localhost:8000
echo    • Admin Django: http://localhost:8000/admin
echo    • API: http://localhost:8000/api/
echo.
echo 🚀 Para ejecutar el sistema:
echo    cd backend
echo    venv\Scripts\activate.bat
echo    python manage.py runserver
echo.
echo ✨ Ventajas de esta configuración:
echo    • ✅ Un solo puerto (8000)
echo    • ✅ No hay problemas de CORS
echo    • ✅ Fácil despliegue en producción
echo    • ✅ React y Django integrados
echo.
echo ¡Gracias por usar Arkaiv Pets! 🐾❤️
pause
