@echo off
rem Installe Atelier Voix (Python, PyTorch, coqui-tts, modele XTTS-v2, raccourci).
rem Options : -Verifier  -Cpu  -ModelDir "C:\chemin\xtts_v2"  -AccepterTout
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" %*
set "CODE=%ERRORLEVEL%"
echo.
if not "%CODE%"=="0" echo L'installation s'est arretee (code %CODE%). Lis le message ci-dessus.
pause
exit /b %CODE%
