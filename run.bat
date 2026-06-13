@echo off
title AgriVision AI - Start Development Servers
color 0A
cls

echo.
echo ========================================
echo    AGRIVISION AI - Development Server
echo ========================================
echo.

REM Set Node.js path
set PATH=C:\Program Files\nodejs;%PATH%

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js found
echo.

REM Navigate to project directory
cd /d "%~dp0"

if not exist "package.json" (
    echo ERROR: package.json not found!
    echo Please run this script from the agrivision-ai directory
    pause
    exit /b 1
)

echo ✓ Project directory found
echo.

REM Install dependencies if needed
echo Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: Failed to install dependencies
        pause
        exit /b 1
    )
)

echo ✓ Dependencies ready
echo.
echo ========================================
echo    Starting Development Servers...
echo ========================================
echo.
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Press Ctrl+C in either terminal to stop the server
echo ========================================
echo.

REM Start both servers in separate windows
start cmd /k "npm run dev:server"
timeout /t 2 /nobreak
start cmd /k "npm run dev:client"

echo ✓ Servers started! Check the new windows above.
timeout /t 3
