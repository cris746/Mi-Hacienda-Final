@echo off
setlocal
echo Iniciando proceso de backup para fotos y media de Mi_Hacienda...
echo.

set "TIMESTAMP=%date:~6,4%-%date:~3,2%-%date:~0,2%_%time:~0,2%-%time:~3,2%-%time:~6,2%"
set "TIMESTAMP=%TIMESTAMP: =0%"
set "BACKUP_FILE=database_backups\Mi_Hacienda_Media_%TIMESTAMP%.zip"

echo Empaquetando la carpeta backend/uploads...
powershell Compress-Archive -Path "backend/uploads/*" -DestinationPath "%BACKUP_FILE%" -Force

if %ERRORLEVEL% equ 0 (
    echo.
    echo Backup de media generado exitosamente en:
    echo %BACKUP_FILE%
) else (
    echo.
    echo ERROR: Hubo un problema al generar el backup de media.
)

echo.
pause
