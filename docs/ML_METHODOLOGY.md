# ServicePrint-X: Machine Learning Methodology & Predictive Safety

## 1. Predictive Tasks & Model Arena
ServicePrint-X implements three core machine learning tasks with automated competition arenas:

1. **Delay Classification (`DELAY = YES/NO`)**:
   - Algorithms: Logistic Regression vs Random Forest Classifier
   - Evaluation: F1 Score, Precision, Recall, Accuracy, Confusion Matrix
   - Selection: Best model chosen automatically via validation metrics.

2. **Completion Time Regression (`ACTUAL_COMPLETION_HOURS`)**:
   - Algorithms: Linear Regression vs Random Forest Regressor vs Gradient Boosting Regressor
   - Evaluation: Mean Absolute Error (MAE), Root Mean Squared Error (RMSE)
   - Selection: Model with lowest MAE is persisted.

3. **Rework Risk Classification (`REWORK_RISK = LOW/MEDIUM/HIGH`)**:
   - Algorithm: Random Forest Classifier with probability thresholding
   - Thresholds: High (&ge; 65%), Medium (35%–64%), Low (&lt; 35%)

---

## 2. Model Readiness Gate
Before executing model training, ServicePrint-X evaluates dataset health:
- Minimum Record Threshold (&ge; 20 valid records)
- Binary Target Balance Check (ensures both class 0 and class 1 exist)
- Feature Completeness Check

---

## 3. Early Warning Checkpoints & Data Leakage Prevention
To prevent target leakage and allow inference early in a repair journey, models support 4 checkpoint stages:
- **Checkpoint 1 (RECEIVED)**: Uses baseline category & priority; masks downstream wait times & attempts.
- **Checkpoint 2 (DIAGNOSIS)**: Includes diagnosis duration; masks repair attempts.
- **Checkpoint 3 (PART_CHECK)**: Includes parts waiting hours & availability.
- **Checkpoint 4 (REPAIR)**: Full feature vector evaluation.
