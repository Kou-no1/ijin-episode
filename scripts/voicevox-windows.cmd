@echo off
setlocal
cd /d "%~dp0\.."
where node >nul 2>nul || (echo Install Node.js 18 or newer.& pause & exit /b 1)
where ffmpeg >nul 2>nul || (echo Install FFmpeg and add it to PATH.& pause & exit /b 1)
:menu
echo.
echo VOICEVOX Shikoku Metan - Ijin Episode Audio
echo Start VOICEVOX before generating audio.
echo 1. Generate one sample
echo 2. Generate or resume all episodes
echo 3. Report generation and review status
echo 4. Check release readiness
echo 5. Exit
choice /C 12345 /N /M "Select: "
if errorlevel 5 exit /b 0
if errorlevel 4 (node scripts/generate-metan.cjs --check-release & goto done)
if errorlevel 3 (node scripts/generate-metan.cjs --report & goto done)
if errorlevel 2 (node scripts/generate-metan.cjs & goto done)
if errorlevel 1 (node scripts/generate-metan.cjs --sample & goto done)
:done
echo.
pause
goto menu
