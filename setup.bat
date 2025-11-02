@echo off
echo ╔═══════════════════════════════════════════════════════════╗
echo ║   🌿 Branch CS Messaging App - Setup Script              ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

echo Checking prerequisites...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js is installed
echo ✓ npm is installed
echo.

echo 📦 Installing backend dependencies...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✓ Backend dependencies installed
echo.

echo 🗄️  Initializing database...
call npm run init-db
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to initialize database
    pause
    exit /b 1
)
echo ✓ Database initialized
echo.

echo 📊 Seeding database with CSV data...
call npm run seed
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to seed database
    pause
    exit /b 1
)
echo ✓ Database seeded
echo.

echo 📦 Installing frontend dependencies...
cd ..\frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✓ Frontend dependencies installed
echo.

echo ╔═══════════════════════════════════════════════════════════╗
echo ║   ✅ Setup Complete!                                      ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.
echo To start the application:
echo.
echo 1. Start the backend server:
echo    cd backend
echo    npm start
echo.
echo 2. In a new terminal, start the frontend:
echo    cd frontend
echo    npm start
echo.
echo 3. Open http://localhost:3000 in your browser
echo.
echo Happy messaging! 🚀
echo.
pause