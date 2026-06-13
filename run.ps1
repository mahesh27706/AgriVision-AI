# AgriVision AI Development Server Startup Script
# Run this script to start both backend and frontend servers

$ErrorActionPreference = "Stop"

Write-Host "`n========================================" -ForegroundColor Green
Write-Host "   AGRIVISION AI - Development Server" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

# Add Node.js to PATH
$env:PATH = "C:\Program Files\nodejs;$env:PATH"

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[-] ERROR: Node.js not found!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}
$nodeVersion = node --version
Write-Host "[+] Node.js found: $nodeVersion" -ForegroundColor Green

# Navigate to project directory
$projectPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectPath

if (-not (Test-Path "package.json")) {
    Write-Host "[-] ERROR: package.json not found!" -ForegroundColor Red
    Write-Host "Please run this script from the agrivision-ai directory" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "[+] Project directory found: $projectPath" -ForegroundColor Green

# Check and install dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "`nInstalling dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[-] ERROR: Failed to install dependencies" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host "`n[+] Dependencies ready" -ForegroundColor Green
Write-Host "`n========================================" -ForegroundColor Green
Write-Host "   Starting Development Servers..." -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Green

Write-Host "Backend:  http://localhost:3001" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "`nPress Ctrl+C in either terminal to stop the server`n" -ForegroundColor Yellow

# Start backend server
Write-Host "Starting backend server..." -ForegroundColor Green
Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "Set-Location '$projectPath'; npm run dev:server"

# Wait a bit before starting frontend
Start-Sleep -Seconds 2

# Start frontend server
Write-Host "Starting frontend server..." -ForegroundColor Green
Start-Process PowerShell -ArgumentList "-NoExit", "-Command", "Set-Location '$projectPath'; npm run dev:client"

Write-Host "`n[+] Servers started! Check the new windows above." -ForegroundColor Green
Write-Host "This window will close in 5 seconds..." -ForegroundColor Yellow
Start-Sleep -Seconds 5
