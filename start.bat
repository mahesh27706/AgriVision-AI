@echo off
color 0A
cls

REM Add Node.js to PATH
set PATH=C:\Program Files\nodejs;%PATH%

REM Change to script directory
cd /d "%~dp0"

echo.
echo ========================================
echo    AGRIVISION AI - Development Servers
echo ========================================
echo.

REM Start backend server in new window
echo Starting backend on port 3001...
start "Backend Server" cmd /k npm run dev --prefix server

REM Wait for backend to start
timeout /t 3 /nobreak

REM Start frontend server in new window
echo Starting frontend on port 5173...
start "Frontend Server" cmd /k npm run dev --prefix client

echo.
echo ========================================
echo Servers started! Check windows above.
echo.
echo Backend:  http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo To stop: Close the server windows
echo or press Ctrl+C in them
echo ========================================
echo.

pause
