import pandas as pd
import numpy as np
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sklearn.ensemble import IsolationForest
from app.models import RepairJob, AnomalyRecord

class AnomalyService:
    def detect_anomalies(self, db: Session) -> List[Dict[str, Any]]:
        jobs = db.query(RepairJob).all()
        if len(jobs) < 5:
            return []
            
        data = []
        for j in jobs:
            data.append({
                "job_id": j.job_id,
                "parts_waiting_hours": float(j.parts_waiting_hours),
                "repair_attempts": int(j.repair_attempts),
                "testing_attempts": int(j.testing_attempts),
                "estimated_completion_hours": float(j.estimated_completion_hours),
                "actual_completion_hours": float(j.actual_completion_hours),
                "rework": 1 if j.rework else 0
            })
            
        df = pd.DataFrame(data)
        features = ["parts_waiting_hours", "repair_attempts", "testing_attempts", "actual_completion_hours", "rework"]
        X = df[features]
        
        iso = IsolationForest(contamination=0.1, random_state=42)
        df["anomaly_label"] = iso.fit_predict(X)
        df["anomaly_score"] = iso.decision_function(X) # lower score = more anomalous
        
        anomalies = df[df["anomaly_label"] == -1]
        
        results = []
        for _, row in anomalies.iterrows():
            j_id = row["job_id"]
            score = round(float(-row["anomaly_score"]), 3)
            
            explanations = []
            if row["parts_waiting_hours"] > 8.0:
                explanations.append(f"Unusual parts waiting duration ({row['parts_waiting_hours']}h)")
            if row["repair_attempts"] > 1:
                explanations.append(f"High repair attempts ({row['repair_attempts']})")
            if row["testing_attempts"] > 1:
                explanations.append(f"High testing retries ({row['testing_attempts']})")
            if row["actual_completion_hours"] > 15.0:
                explanations.append(f"Extremely high completion time ({row['actual_completion_hours']}h)")
                
            explanation_text = "; ".join(explanations) if explanations else "Statistical multi-variable outlier."
            
            results.append({
                "job_id": j_id,
                "anomaly_type": "JOURNEY_TEMPORAL_OUTLIER",
                "anomaly_score": score,
                "explanation": explanation_text
            })
            
        return results

    def detect_missing_stages(self, job: RepairJob) -> List[str]:
        missing = []
        events = job.events
        recorded_stages = [e.stage_name for e in events]
        
        expected = ["RECEIVED", "DIAGNOSIS", "REPAIR", "TESTING", "DELIVERY"]
        for stage in expected:
            if stage not in recorded_stages:
                missing.append(f"{stage} stage was not recorded in the timeline.")
                
        return missing

anomaly_service = AnomalyService()
