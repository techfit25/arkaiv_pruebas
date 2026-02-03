@echo off
echo ========================================
echo   ARKAIV PETS - Construyendo Frontend
echo ========================================
echo.

echo [1/4] Limpiando build anterior...
if exist "build" rd /s /q "build"

echo [2/4] Instalando dependencias...
call npm install

echo [3/4] Construyendo React...
call npm run build

echo [4/4] Copiando a backend\static...
if exist "backend\static\static" rd /s /q "backend\static\static"
xcopy /s /y "build\*" "backend\static\"

echo.
echo ========================================
echo   Frontend construido exitosamente!
echo   Ahora ejecuta: start-dev.bat
echo ========================================
pause
