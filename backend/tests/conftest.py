import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

# Add backend root directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.main import app
from app.database import SessionLocal
from app.services.data_service import seed_demo_dataset_if_empty

@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    db = SessionLocal()
    try:
        seed_demo_dataset_if_empty(db)
    finally:
        db.close()

@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c
