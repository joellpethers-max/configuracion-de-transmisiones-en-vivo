@echo off
title Prueba de El Tomatazo
cd /d "%~dp0"
if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
if not exist ..\refugio-9\node_modules (pushd ..\refugio-9 & call npm install --no-audit --no-fund & popd)
set ABRIR=1
node servidor.js --demo
pause
