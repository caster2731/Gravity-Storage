@echo off
echo Starting Storage Universe...

:: Start Backend
start "Backend Server" cmd /k "cd backend && uvicorn main:app --reload --port 8000"

:: Start Frontend
start "Frontend Server" cmd /k "cd frontend && npm run dev"

:: Wait a moment for servers to spin up
echo Waiting for servers to start...
timeout /t 5 >nul

:: Open Browser
start http://localhost:5173

echo Done! Servers are running in the background windows.
pause
