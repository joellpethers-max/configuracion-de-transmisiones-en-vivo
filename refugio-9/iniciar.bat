@echo off
title Motor de Refugio 9 - NO CERRAR
cd /d "%~dp0"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
where node >nul 2>nul || (echo Instala Node.js LTS desde https://nodejs.org/es/download y vuelve a abrir este archivo. & pause & exit /b)
if not exist node_modules call npm install --no-audit --no-fund
set ABRIR=1
if not exist .env copy .env.example .env >nul
findstr /r /c:"^TIKTOK_USER=[A-Za-z0-9@]" .env >nul || notepad .env
:otra
node servidor.js
if %errorlevel%==3 (pause & exit /b)
echo El motor se paro. Vuelve a arrancar solo...
set ABRIR=
timeout /t 2 /nobreak >nul
goto otra
