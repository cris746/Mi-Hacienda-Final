@echo off
setlocal

echo =================================================================
echo                      ADVERTENCIA CRITICA
echo =================================================================
echo Estas a punto de RESTAURAR la base de datos Mi_Hacienda.
echo Esta operacion sobrescribira todos los datos actuales.
echo Cualquier cambio posterior al backup se perdera irremediablemente.
echo =================================================================
echo.

set /p CONFIRMACION="Para continuar, escribe exactamente RESTAURAR: "

if not "%CONFIRMACION%"=="RESTAURAR" (
    echo.
    echo Has cancelado la operacion. No se ha modificado la base de datos.
    pause
    exit /b 0
)

echo.
echo Archivos disponibles en la carpeta database_backups:
dir /b database_backups\*.backup
echo.

set /p BACKUP_FILE="Escribe el nombre del archivo que deseas restaurar (incluyendo .backup): "

if not exist "database_backups\%BACKUP_FILE%" (
    echo.
    echo [ERROR] No se encontro el archivo database_backups\%BACKUP_FILE%.
    pause
    exit /b 1
)

echo.
echo Iniciando proceso de restauracion desde %BACKUP_FILE%...
echo.
echo [NOTA] En esta FASE 1, la restauracion esta deshabilitada por seguridad.
echo El comando real seria:
echo pg_restore -h localhost -p 5432 -U postgres -d Mi_Hacienda -c -1 "database_backups\%BACKUP_FILE%"
echo.
echo Simulacion terminada exitosamente.

pause
endlocal
