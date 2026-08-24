@echo off
echo ===================================================
echo        Starting SocialPulse AI Application
echo ===================================================

echo [1/2] Launching FastAPI Backend on http://127.0.0.1:8000 ...
start cmd /k "cd backend && python -m uvicorn main:app --reload --port 8000"

echo [2/2] Launching React Frontend on http://localhost:5173 ...
start cmd /k "cd frontend && npm run dev"

echo.
echo SocialPulse AI is launching in your browser.
echo Backend API Docs: http://127.0.0.1:8000/docs
echo Frontend UI:      http://localhost:5173
echo ===================================================
