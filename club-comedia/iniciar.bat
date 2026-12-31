@echo off
title Motor de El Tomatazo - NO CERRAR
cd /d "%~dp0"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
where node >nul 2>nul || (echo Instala Node.js LTS desde https://nodejs.org/es/download y vuelve a abrir este archivo. & pause & exit /b)
if not exist ..\refugio-9\node_modules (pushd ..\refugio-9 & call npm install --no-audit --no-fund & popd)
if not exist ..\refugio-9\.env copy ..\refugio-9\.env.example ..\refugio-9\.env >nul
findstr /r /c:"^TIKTOK_USER=[A-Za-z0-9@]" ..\refugio-9\.env >nul || notepad ..\refugio-9\.env
set ABRIR=1
:otra
node servidor.js
if %errorlevel%==3 (pause & exit /b)
echo El motor se paro. Vuelve a arrancar solo...
set ABRIR=
timeout /t 2 /nobreak >nul
goto otra
