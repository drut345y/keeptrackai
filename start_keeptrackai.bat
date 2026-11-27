@echo off
cd /d "%~dp0"
title KeepTrackAI Local Server
echo ========================================================
echo               KeepTrackAI Local Server
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js is not installed on this computer!
  echo Please install Node.js LTS from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] First-time setup detected: installing dependencies...
  call npm install
  if %errorlevel% neq 0 (
    echo [ERROR] npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo [2/2] Starting KeepTrackAI server at http://localhost:5173 ...
echo.
echo * Keep this window OPEN while using KeepTrackAI.
echo * To stop the server later, simply close this window.
echo.
echo Launching your browser in 2 seconds...
timeout /t 2 /nobreak >nul
start http://localhost:5173
call npm run dev
pause
