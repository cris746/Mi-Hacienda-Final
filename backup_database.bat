@echo off
setlocal

echo Iniciando proceso de backup para la base de datos Mi_Hacienda...

REM Usando la ruta absoluta de PostgreSQL 17
set PG_DUMP_PATH="C:\Program Files\PostgreSQL\17\bin\pg_dump.exe"

if not exist %PG_DUMP_PATH% (
    echo [ERROR] No se encontro pg_dump en la ruta: %PG_DUMP_PATH%
    echo Por favor, verifica la instalacion de PostgreSQL 17.
    pause
    exit /b 1
)

REM Obtener fecha y hora en un formato consistente independiente del idioma
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
set TIMESTAMP=%datetime:~0,4%-%datetime:~4,2%-%datetime:~6,2%_%datetime:~8,2%-%datetime:~10,2%-%datetime:~12,2%
set FILENAME=database_backups\Mi_Hacienda_%TIMESTAMP%.backup

echo.
echo Se guardara en: %FILENAME%
echo.
echo Si PostgreSQL requiere contrasena para el usuario postgres, por favor ingresala a continuacion.
echo.

REM Ejecutar pg_dump
%PG_DUMP_PATH% -h localhost -p 5432 -U postgres -F c -f "%FILENAME%" Mi_Hacienda

if %errorlevel% equ 0 (
    echo.
    echo Backup generado exitosamente!
) else (
    echo.
    echo [ERROR] Hubo un problema al generar el backup.
)

pause
endlocal
