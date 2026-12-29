@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instala Node.js LTS desde https://nodejs.org/es/download y vuelve a abrir este archivo. & pause & exit /b)
call npm install --no-audit --no-fund
set ABRIR=1
if not exist .env copy .env.example .env >nul
findstr /r /c:"^TIKTOK_USER=[A-Za-z0-9@]" .env >nul || notepad .env
node servidor.js
pause
