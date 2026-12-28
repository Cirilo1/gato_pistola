@echo off
cd /d "%~dp0"
if not exist node_modules\.bin\expo.cmd (
  echo Execute INSTALAR.bat primeiro.
  pause
  exit /b 1
)
call npm start
pause
