@echo off
echo Starting ServicePrint-X Frontend...
cd frontend
if not exist "node_modules" (
    echo Installing npm dependencies...
    npm install
)
npm run dev
