@echo off
chcp 65001 >nul
echo.
echo ============================================
echo   ARKAIV PETS - Iniciando Sistema
echo ============================================
echo.

cd /d "%~dp0"

REM Verificar que existe el entorno virtual
if not exist "backend\venv\Scripts\python.exe" (
    echo [ERROR] No se encontro el entorno virtual
    echo Ejecuta primero: setup-unified.bat
    pause
    exit /b 1
)

cd backend

echo [1/4] Limpiando archivos JS/CSS antiguos...
if exist "static\static\js" (
    del /q "static\static\js\*.js" 2>nul
    del /q "static\static\js\*.map" 2>nul
)
if exist "static\static\css" (
    del /q "static\static\css\*.css" 2>nul
    del /q "static\static\css\*.map" 2>nul
)

echo [2/4] Aplicando migraciones...
venv\Scripts\python.exe manage.py migrate --run-syncdb >nul 2>&1

echo [3/4] Verificando perfiles de usuario...
venv\Scripts\python.exe fix_profiles.py

echo.
echo [4/4] Iniciando servidor...
echo.
echo ============================================
echo   SERVIDOR LISTO
echo.
echo   URL: http://localhost:8000
echo.
echo   Credenciales Admin:
echo   Usuario: admin
echo   Password: admin123
echo.
echo   Presiona Ctrl+C para detener
echo ============================================
echo.

venv\Scripts\python.exe manage.py runserver
