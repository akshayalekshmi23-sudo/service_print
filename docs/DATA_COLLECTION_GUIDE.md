# ServicePrint-X: Real-World Data Collection & Privacy Ethics Guide

## 1. Governance & Authorization Workflow
```
BUSINESS PERMISSION
       ↓
ANONYMIZED RECORD EXTRACTION
       ↓
CSV TEMPLATE FORMATTING
       ↓
VALIDATION ENGINE CHECK
       ↓
DATABASE IMPORT (REAL_WORLD_USER_COLLECTED)
       ↓
FEATURE ENGINEERING & ML MODEL RETRAINING
```

---

## 2. Privacy & Data Ethics Controls
- **Obtain Explicit Consent**: Data should only be extracted with business owner authorization.
- **Anonymized Job Identifiers**: Use artificial Job IDs like `REAL-JOB-1001`.
- **Prohibited Identifiers (PII)**:
  - Customer Names
  - Phone Numbers
  - Physical & Delivery Addresses
  - Financial & Credit Card Data
  - IMEI / Device Serial Numbers
  - Customer Passwords or Biometrics
- **No Data Fabrication**: Never fabricate fake missing values into real-world dataset files. Real-world records remain clearly distinguished from `DEMO_SYNTHETIC` datasets.
