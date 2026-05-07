@echo off
:: NityaOS Backend — Start Script (Windows)

cd /d "%~dp0"

echo.
echo ==========================================
echo   NityaOS Backend
echo ==========================================
echo.

:: ── Pre-flight: MySQL ──────────────────────────────────────────
where mysql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [WARN]  mysql.exe not found in PATH.
    echo         Running install_mysql.ps1 to install and configure MySQL...
    echo.
    powershell -ExecutionPolicy RemoteSigned -File "%~dp0install_mysql.ps1"
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] MySQL setup failed. Please run install_mysql.ps1 manually as Administrator.
        pause
        exit /b 1
    )
)

:: ── Pre-flight: .env ───────────────────────────────────────────
if not exist ".env" (
    echo [WARN]  No .env file found.
    echo         Running install_mysql.ps1 to create one...
    echo.
    powershell -ExecutionPolicy RemoteSigned -File "%~dp0install_mysql.ps1"
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Setup failed. Please run install_mysql.ps1 manually as Administrator.
        pause
        exit /b 1
    )
)

findstr /C:"your_password_here" .env >nul 2>&1
if not errorlevel 1 (
    echo [ERROR] DB_PASSWORD is still the placeholder in .env
    echo         Run install_mysql.ps1 as Administrator to fix this.
    pause
    exit /b 1
)

:: ── Pre-flight: Python ─────────────────────────────────────────
where python >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python 3.9+ is required.
    echo         Download from https://www.python.org/downloads/
    pause
    exit /b 1
)

:: ── Virtual env ────────────────────────────────────────────────
if not exist "venv" (
    echo [INFO]  Creating virtual environment...
    python -m venv venv
)

call venv\Scripts\activate.bat

echo [INFO]  Installing Python dependencies...
pip install --quiet -r requirements.txt

echo.
echo [INFO]  Starting NityaOS API server...
echo          API  -^> http://localhost:8000
echo         Docs  -^> http://localhost:8000/docs
echo.

python main.py
