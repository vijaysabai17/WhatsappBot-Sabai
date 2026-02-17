@echo off
REM Quick Deployment Script for Windows
REM This script will transfer files to your Ubuntu server

echo ============================================
echo Payment Bot - Quick Deploy to Server
echo ============================================
echo.

set SERVER_IP=91.239.208.94
set SERVER_USER=root
set SERVER_PATH=/opt/payment-bot

echo Server: %SERVER_USER%@%SERVER_IP%
echo Target Path: %SERVER_PATH%
echo.

echo Step 1: Checking if you have SSH installed...
where ssh >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: SSH not found! Please install OpenSSH or use WinSCP
    echo.
    echo Download WinSCP from: https://winscp.net/
    pause
    exit /b 1
)

echo Step 2: Transferring files to server...
echo This may take a few minutes...
echo.

REM Create directory on server
ssh %SERVER_USER%@%SERVER_IP% "mkdir -p %SERVER_PATH%"

REM Transfer source files
echo Transferring source code...
scp -r src %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/

REM Transfer scripts
echo Transferring scripts...
scp -r scripts %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/

REM Transfer package files
echo Transferring package files...
scp package.json %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/
scp package-lock.json %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/ 2>nul

REM Transfer .env (if exists)
if exist .env (
    echo Transferring .env file...
    scp .env %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/
) else (
    echo Warning: .env file not found!
    scp .env.example %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/
)

REM Transfer Google credentials
if exist credentials\service-account.json (
    echo Transferring Google credentials...
    ssh %SERVER_USER%@%SERVER_IP% "mkdir -p %SERVER_PATH%/credentials"
    scp credentials\service-account.json %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/credentials/
) else (
    echo Warning: Google credentials not found!
)

REM Transfer deployment script
if exist deploy.sh (
    echo Transferring deployment script...
    scp deploy.sh %SERVER_USER%@%SERVER_IP%:%SERVER_PATH%/
    ssh %SERVER_USER%@%SERVER_IP% "chmod +x %SERVER_PATH%/deploy.sh"
)

echo.
echo ============================================
echo Files transferred successfully!
echo ============================================
echo.
echo Next: Connect to your server and run:
echo   ssh %SERVER_USER%@%SERVER_IP%
echo   cd %SERVER_PATH%
echo   bash deploy.sh
echo.
pause
