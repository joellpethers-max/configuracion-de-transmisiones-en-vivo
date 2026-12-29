@echo off
title Demo de Refugio 9
cd /d "%~dp0"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
where node >nul 2>nul || (echo Instala Node.js LTS desde https://nodejs.org/es/download y vuelve a abrir este archivo. & pause & exit /b)
if not exist node_modules call npm install --no-audit --no-fund
set ABRIR=1
node servidor.js --demo
pause
