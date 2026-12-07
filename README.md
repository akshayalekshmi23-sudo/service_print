# SERVICEPRINT-X
### AI-Based Repair Journey Digital Twin, Failure Pattern Discovery & Intervention Intelligence Platform

ServicePrint-X is an intelligent full-stack repair-job analytics and operational research platform. It reconstructs the complete **repair journey** of service jobs (mobile phones, laptops, printers, small electronics), discovers recurring failure and rework patterns, performs uncertainty-aware predictive modeling, and enables interactive counterfactual intervention simulations.

---

## 1. Key Features

- **Repair Journey Digital Twin & Replay**: Reconstructs step-by-step operational stage timelines (`RECEIVED`, `DIAGNOSIS`, `PART_CHECK`, `REPAIR`, `TESTING`, `DELIVERY`).
- **Repair DNA & Similarity Search**: Encodes journeys into normalized DNA sequences (`DIAG-SHORT -> WAIT-PART -> REPAIR-SINGLE -> TEST-PASS -> DELIV-ONTIME`) and searches historical databases via vector similarity.
- **Repair Journey Pressure Map & State Transition Graph**: Analytical scoring of stage friction and directed transition probability entropy.
- **Predictive Machine Learning**: Delay classification (`DELAY = YES/NO`), Completion time regression, and Rework risk classification with Early Warning Checkpoints (Checkpoints 1–4).
- **What-If Intervention Lab**: Interactive counterfactual simulation with Scenario Boundary Check (In-Distribution vs Extrapolation Warning) and trade-off analysis.
- **Prediction Lineage & Prediction vs Reality Audit**: Complete audit trail tracking dataset sources, model versions, feature vectors, and prediction outcomes.
- **Real-World Anonymized CSV Import**: Automated validation engine checking missing values, duplicates, timestamp consistency, and negative durations.
- **Dataset Quality & Maturity Score**: Transparent formula evaluating record volume, completeness, and domain coverage.

---

## 2. Technology Stack

- **Backend**: Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, SQLite, Pydantic v2
- **Data Science & ML**: pandas, NumPy, scikit-learn (RandomForest, GradientBoosting, IsolationForest, KMeans, LogisticRegression, KNN), joblib
- **Frontend**: React 18, Vite, React Router v6, Recharts, Lucide Icons, Vanilla CSS
- **Testing**: pytest, FastAPI TestClient

---

## 3. Project Structure

```
ServicePrint-X/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py (15 Relational Tables)
│   │   ├── schemas.py
│   │   ├── services/
│   │   │   ├── data_service.py
│   │   │   ├── journey_service.py
│   │   │   ├── ml_service.py
│   │   │   ├── anomaly_service.py
│   │   │   ├── similarity_service.py
│   │   │   ├── simulation_service.py
│   │   │   └── analytics_service.py
│   │   └── routers/
│   │       ├── health.py
│   │       ├── jobs.py
│   │       ├── analytics.py
│   │       ├── ml.py
│   │       ├── journey.py
│   │       ├── simulation.py
│   │       ├── dataset.py
│   │       └── audit.py
│   ├── data/
│   │   ├── demo_dataset.csv (350 Synthetic Records)
│   │   ├── real_world_dataset.csv (Empty Header Template)
│   │   ├── dataset_template.csv
│   │   └── README_REAL_WORLD_DATA.md
│   ├── models/
│   ├── tests/
│   └── run.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/ (17 Interactive Dashboard Pages)
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── docs/
├── start_all.bat
├── start_backend.bat
├── start_frontend.bat
└── stop_all.bat
```

---

## 4. Execution & Quick Start Guide

### First-Time Setup & Startup (Windows)
Double-click `start_all.bat` or run in terminal:

```powershell
.\start_all.bat
```

### URLs
- **Frontend Dashboard**: `http://localhost:5173`
- **Backend API**: `http://127.0.0.1:8000`
- **API Interactive Swagger Documentation**: `http://127.0.0.1:8000/docs`

### Running Automated Backend Tests
```powershell
.venv\Scripts\pytest backend/tests
```

### Stopping the Application
```powershell
.\stop_all.bat
```

---

## 5. Academic Disclaimer & Ethical Limitations
- Predictions are model-based analytical estimates derived from historical dataset observations; they do not prove direct physical causality.
- What-If Intervention Lab simulations reflect counterfactual model inference and are not guaranteed real-world physical outcomes.
- ServicePrint-X is an academic research platform suitable for B.Tech AI & Data Science portfolio demonstrations.
