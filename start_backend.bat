@echo off
echo Starting ServicePrint-X Backend...
if not exist ".venv" (
    echo Creating Python virtual environment...
    python -m venv .venv
    call .venv\Scripts\activate
    pip install -r backend/requirements.txt
) else (
    call .venv\Scripts\activate
)

cd backend
python run.py
