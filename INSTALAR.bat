@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Instale Node.js 24 LTS em https://nodejs.org/
  pause
  exit /b 1
)
call npm ci
if errorlevel 1 (
  echo Erro na instalacao. Confira o terminal.
  pause
  exit /b 1
)
echo Instalacao finalizada. Execute INICIAR.bat.
pause
