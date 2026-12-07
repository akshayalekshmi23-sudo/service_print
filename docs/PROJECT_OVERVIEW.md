# ServicePrint-X: Project Overview & Academic Architecture

## 1. Executive Summary
**ServicePrint-X** is an AI-based Repair Journey Digital Twin, Failure Pattern Discovery & Intervention Intelligence Platform. Built specifically for operational research and service engineering analytics, ServicePrint-X reconstructs the complete lifecycle of repair jobs—from device registration to diagnostic analysis, part waiting, repair execution, quality testing, rework cycles, and final delivery.

---

## 2. Core Differentiating Workflow
```
REAL-WORLD ANONYMIZED REPAIR RECORDS
          ↓
DATA VALIDATION ENGINE
          ↓
SQLITE DATABASE (15 RELATIONAL TABLES)
          ↓
REPAIR JOURNEY DIGITAL TWIN RECONSTRUCTION
          ↓
REPAIR DNA ENCODING & SIMILARITY SEARCH
          ↓
PRESSURE MAP & TRANSITION GRAPH MINING
          ↓
JOURNEY CLUSTERING & DRIFT DETECTION
          ↓
PREDICTIVE MACHINE LEARNING & EARLY WARNING CHECKPOINTS
          ↓
PREDICTION LINEAGE AUDITING
          ↓
WHAT-IF INTERVENTION LAB (COUNTERFACTUAL SIMULATION)
          ↓
INTERVENTION TRADE-OFF ANALYZER & SCENARIO BOUNDARY CHECK
          ↓
EXECUTIVE DASHBOARD & ANALYTICAL EXPLANATION MODE
```

---

## 3. Technology Stack
- **Backend Framework**: Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, Pydantic v2
- **Data Science & ML**: pandas, NumPy, scikit-learn (RandomForest, GradientBoosting, IsolationForest, KMeans, LogisticRegression, KNN), joblib
- **Database**: SQLite (Zero-configuration local database with 15 relational schema tables)
- **Frontend Framework**: React 18, Vite, React Router v6, Recharts, Lucide Icons, Vanilla CSS Design System
- **Testing Suite**: pytest, FastAPI TestClient
