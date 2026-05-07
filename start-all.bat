@echo off
echo.
echo ==========================================
echo   NityaOS Hospital OS
echo   Starting all services...
echo ==========================================
echo.

echo Starting Backend API...
start "NityaOS Backend" cmd /k "cd backend && start.bat"

echo Waiting for backend to initialize...
timeout /t 5 /nobreak > nul

echo Starting Frontend...
start "NityaOS Frontend" cmd /k "cd frontend && start.bat"

echo.
echo ==========================================
echo   Backend:  http://localhost:8000
echo   API Docs: http://localhost:8000/docs
echo   App:      http://localhost:3000
echo ==========================================
echo.
echo Both services launched in separate windows.
echo Close those windows to stop the services.
pause
