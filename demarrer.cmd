@echo off
rem Lance Atelier Voix sur http://127.0.0.1:7860
chcp 65001 >nul
setlocal
cd /d "%~dp0"
if exist "%~dp0config.local.cmd" call "%~dp0config.local.cmd"
if not defined XTTS_PYTHON if exist "%~dp0.venv\Scripts\python.exe" set "XTTS_PYTHON=%~dp0.venv\Scripts\python.exe"
if not defined XTTS_PYTHON set "XTTS_PYTHON=%LOCALAPPDATA%\tts\venv\Scripts\python.exe"
if not exist "%XTTS_PYTHON%" (
  echo Environnement Python introuvable : %XTTS_PYTHON%
  echo Lance d'abord installer.cmd
  pause
  exit /b 1
)
if not defined XTTS_MODEL_DIR if exist "%~dp0models\xtts_v2\model.pth" set "XTTS_MODEL_DIR=%~dp0models\xtts_v2"
set COQUI_TOS_AGREED=1
set PYTHONIOENCODING=utf-8
cd /d "%~dp0server"
echo Chargement du modele XTTS-v2 (environ 1 a 2 minutes)...
start "" /b cmd /c "timeout /t 4 >nul & start http://127.0.0.1:7860"
"%XTTS_PYTHON%" app.py
pause
