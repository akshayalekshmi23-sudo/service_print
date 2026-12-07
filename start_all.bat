@echo off
echo ============================================================
echo Starting ServicePrint-X Full-Stack Platform...
echo ============================================================

start "ServicePrint-X Backend API" cmd /k "start_backend.bat"
timeout /t 3 /nobreak >nul
start "ServicePrint-X Frontend UI" cmd /k "start_frontend.bat"

echo ============================================================
echo ServicePrint-X Services Starting:
echo Backend API:  http://127.0.0.1:8000
echo API Swagger:  http://127.0.0.1:8000/docs
echo Frontend UI:  http://localhost:5173
echo ============================================================
