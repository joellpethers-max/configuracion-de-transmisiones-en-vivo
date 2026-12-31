@echo off
rem Abre los mejores clips del dia y la pagina oficial de TikTok para subirlos
set "C=%USERPROFILE%\Videos\Clips El Tomatazo"
if not exist "%C%\PARA PUBLICAR" (echo Todavia no hay clips. Haz un directo primero. & pause & exit /b)
start "" explorer "%C%\PARA PUBLICAR"
if exist "%C%\textos para publicar.txt" start "" notepad "%C%\textos para publicar.txt"
start "" https://www.tiktok.com/tiktokstudio/upload
