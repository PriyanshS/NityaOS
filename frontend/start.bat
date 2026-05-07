@echo off
echo 🎨 NityaOS — Frontend Setup
echo ================================

where node >nul 2>&1 || (echo ERROR: Node.js not found. Install Node.js 18+ && pause && exit /b 1)
where npm >nul 2>&1 || (echo ERROR: npm not found && pause && exit /b 1)

echo Installing dependencies...
npm install --legacy-peer-deps

echo.
echo Starting NityaOS frontend...
echo    App: http://localhost:3000
echo.

npm start
