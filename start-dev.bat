@echo off
echo ========================================
echo   ARKAIV PETS - Iniciando Servidor
echo ========================================
echo.

cd backend

echo [1/3] Limpiando archivos estaticos antiguos...
if exist "static\static\js" rd /s /q "static\static\js"
if exist "static\static\css" rd /s /q "static\static\css"

echo [2/3] Aplicando migraciones...
venv\Scripts\python.exe manage.py migrate --run-syncdb

echo [3/3] Iniciando servidor Django...
echo.
echo ========================================
echo   Servidor disponible en:
echo   http://localhost:8000
echo.
echo   Usuario admin: admin
echo   Password: admin123
echo ========================================
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

venv\Scripts\python.exe manage.py runserver
