# ServicePrint-X: Automated Testing & Verification Guide

## 1. Test Architecture
Backend tests use `pytest` and FastAPI `TestClient` to verify endpoints, database models, data validation, ML training, prediction lineage, and counterfactual simulation.

---

## 2. Running Automated Backend Tests
Ensure the virtual environment is active, then execute:

```powershell
.venv\Scripts\pytest backend/tests
```

Expected Output:
```
backend\tests\test_health.py .                                           [ 16%]
backend\tests\test_jobs.py ..                                            [ 50%]
backend\tests\test_journey.py .                                          [ 66%]
backend\tests\test_ml.py .                                               [ 83%]
backend\tests\test_simulation.py .                                       [100%]
======================== 6 passed in 1.71s ========================
```

---

## 3. Frontend Production Build Verification
To verify React JSX compilation and Vite bundling:

```powershell
cd frontend
npm run build
```
