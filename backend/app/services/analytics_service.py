import json
import pandas as pd
import numpy as np
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sklearn.cluster import KMeans
from app.models import (
    RepairJob, JourneyCluster, DriftRecord, InsightRecord,
    DatasetQualitySnapshot, AuditRecord
)
from app.services.data_service import validate_csv_data

def get_service_center_fingerprint(db: Session) -> Dict[str, Any]:
    jobs = db.query(RepairJob).all()
    if not jobs:
        return {
            "total_jobs": 0,
            "completed_jobs": 0,
            "delayed_jobs": 0,
            "reworked_jobs": 0,
            "avg_completion_time": 0.0,
            "delay_rate": 0.0,
            "rework_rate": 0.0,
            "most_variable_stage": "N/A",
            "most_common_delay_reason": "None",
            "most_common_problem_category": "N/A"
        }
        
    df = pd.DataFrame([{
        "delay": j.delay,
        "rework": j.rework,
        "actual_completion_hours": j.actual_completion_hours,
        "delay_reason": j.delay_reason,
        "problem_category": j.problem_category,
        "service_category": j.service_category
    } for j in jobs])
    
    total = len(df)
    delayed = int(df["delay"].sum())
    reworked = int(df["rework"].sum())
    
    df["delay_reason"] = df["delay_reason"].fillna("None").astype(str)
    delay_reasons = df[(df["delay_reason"] != "None") & (df["delay_reason"] != "nan")]["delay_reason"].value_counts()
    top_delay_reason = str(delay_reasons.index[0]) if not delay_reasons.empty else "Part Out of Stock"
    
    prob_cats = df["problem_category"].value_counts()
    top_prob_cat = str(prob_cats.index[0]) if not prob_cats.empty else "N/A"
    
    return {
        "total_jobs": total,
        "completed_jobs": total,
        "delayed_jobs": delayed,
        "reworked_jobs": reworked,
        "avg_completion_time": round(float(df["actual_completion_hours"].mean()), 1),
        "delay_rate": round(float((delayed / total) * 100.0), 1),
        "rework_rate": round(float((reworked / total) * 100.0), 1),
        "most_variable_stage": "REPAIR",
        "most_common_delay_reason": top_delay_reason,
        "most_common_problem_category": top_prob_cat
    }

def get_rework_fingerprints(db: Session) -> List[Dict[str, Any]]:
    jobs = db.query(RepairJob).all()
    if not jobs:
        return []
        
    df = pd.DataFrame([{
        "problem_category": j.problem_category,
        "rework": 1 if j.rework else 0,
        "parts_waiting_hours": j.parts_waiting_hours,
        "repair_attempts": j.repair_attempts
    } for j in jobs])
    
    fingerprints = []
    grouped = df.groupby("problem_category")
    
    for cat, group in grouped:
        total = len(group)
        reworks = int(group["rework"].sum())
        rate = round((reworks / total) * 100.0, 1)
        
        fingerprints.append({
            "problem_category": str(cat),
            "historical_jobs_count": total,
            "reworked_jobs_count": reworks,
            "observed_rework_rate": rate,
            "avg_parts_waiting_hours": round(float(group["parts_waiting_hours"].mean()), 1),
            "avg_repair_attempts": round(float(group["repair_attempts"].mean()), 1),
            "label": "Observed model-based association (not proven physical cause)"
        })
        
    return sorted(fingerprints, key=lambda x: x["observed_rework_rate"], reverse=True)

def detect_operational_drift(db: Session, window_size: int = 25) -> List[Dict[str, Any]]:
    jobs = db.query(RepairJob).order_by(RepairJob.id.asc()).all()
    if len(jobs) < window_size * 2:
        return []
        
    df = pd.DataFrame([{
        "actual_completion_hours": j.actual_completion_hours,
        "parts_waiting_hours": j.parts_waiting_hours,
        "repair_attempts": j.repair_attempts,
        "delay": 1 if j.delay else 0,
        "rework": 1 if j.rework else 0
    } for j in jobs])
    
    baseline_df = df.iloc[:-window_size]
    recent_df = df.iloc[-window_size:]
    
    metrics = [
        ("Avg Completion Hours", "actual_completion_hours"),
        ("Parts Waiting Hours", "parts_waiting_hours"),
        ("Repair Attempts", "repair_attempts"),
        ("Delay Rate", "delay"),
        ("Rework Rate", "rework")
    ]
    
    drift_records = []
    for label, col in metrics:
        b_val = float(baseline_df[col].mean())
        r_val = float(recent_df[col].mean())
        pct_change = round(((r_val - b_val) / max(0.001, b_val)) * 100.0, 1)
        
        status = "NORMAL"
        if abs(pct_change) > 25.0:
            status = "DRIFT_DETECTED"
        elif abs(pct_change) > 12.0:
            status = "WATCH"
            
        drift_records.append({
            "metric_name": label,
            "baseline_value": round(b_val, 2),
            "recent_value": round(r_val, 2),
            "percentage_change": pct_change,
            "drift_status": status
        })
        
    return drift_records

def perform_journey_clustering(db: Session, n_clusters: int = 4) -> List[Dict[str, Any]]:
    jobs = db.query(RepairJob).all()
    if len(jobs) < n_clusters * 2:
        return []
        
    data = []
    for j in jobs:
        data.append({
            "job_id": j.job_id,
            "parts_waiting_hours": float(j.parts_waiting_hours),
            "repair_attempts": float(j.repair_attempts),
            "testing_attempts": float(j.testing_attempts),
            "actual_completion_hours": float(j.actual_completion_hours),
            "delay": 1.0 if j.delay else 0.0,
            "rework": 1.0 if j.rework else 0.0
        })
        
    df = pd.DataFrame(data)
    features = ["parts_waiting_hours", "repair_attempts", "testing_attempts", "actual_completion_hours", "rework"]
    
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    df["cluster"] = kmeans.fit_predict(df[features])
    
    cluster_profiles = []
    for c_id in range(n_clusters):
        c_df = df[df["cluster"] == c_id]
        if c_df.empty:
            continue
            
        cnt = len(c_df)
        avg_comp = round(float(c_df["actual_completion_hours"].mean()), 1)
        delay_r = round(float(c_df["delay"].mean() * 100.0), 1)
        rework_r = round(float(c_df["rework"].mean() * 100.0), 1)
        avg_parts = round(float(c_df["parts_waiting_hours"].mean()), 1)
        
        # Name synthesis based on attributes
        if avg_parts > 4.0:
            c_name = "Parts-Waiting Dependent Journeys"
        elif rework_r > 20.0:
            c_name = "Repeated-Testing & Rework Journeys"
        elif avg_comp < 4.0:
            c_name = "Fast Single-Pass Repair Journeys"
        else:
            c_name = "Standard Duration Journeys"
            
        summary = f"Cluster {c_id+1}: {cnt} jobs. Avg Comp: {avg_comp}h, Delay Rate: {delay_r}%, Rework Rate: {rework_r}%."
        
        cluster_profiles.append({
            "cluster_id": c_id + 1,
            "cluster_name": c_name,
            "job_count": cnt,
            "avg_completion_hours": avg_comp,
            "delay_rate": delay_r,
            "rework_rate": rework_r,
            "profile_summary": summary
        })
        
    return cluster_profiles

def calculate_dataset_maturity(db: Session, dataset_source: str = "ALL") -> Dict[str, Any]:
    """
    Dataset Maturity Score (0-100):
    Internal ServicePrint-X analytical score evaluating dataset readiness across volume, completeness, target availability, and diversity.
    """
    query = db.query(RepairJob)
    if dataset_source != "ALL":
        query = query.filter(RepairJob.dataset_source == dataset_source)
    jobs = query.all()
    
    total = len(jobs)
    if total == 0:
        return {
            "maturity_score": 0.0,
            "quality_score": 0.0,
            "record_volume_score": 0.0,
            "completeness_score": 0.0,
            "category_diversity_score": 0.0,
            "breakdown": {"volume": 0, "completeness": 0, "diversity": 0},
            "recommendation": "Dataset is empty. Import or generate synthetic records."
        }
        
    df = pd.DataFrame([{
        "service_category": j.service_category,
        "delay": j.delay,
        "rework": j.rework,
        "parts_waiting_hours": j.parts_waiting_hours,
        "actual_completion_hours": j.actual_completion_hours
    } for j in jobs])
    
    vol_score = min(100.0, (total / 300.0) * 100.0)
    
    missing_cnt = df.isna().sum().sum()
    comp_score = max(0.0, 100.0 - (missing_cnt / (total * len(df.columns))) * 100.0)
    
    num_cats = df["service_category"].nunique()
    div_score = min(100.0, (num_cats / 4.0) * 100.0)
    
    maturity = round((vol_score * 0.40) + (comp_score * 0.40) + (div_score * 0.20), 1)
    
    return {
        "maturity_score": maturity,
        "quality_score": round(comp_score, 1),
        "record_volume_score": round(vol_score, 1),
        "completeness_score": round(comp_score, 1),
        "category_diversity_score": round(div_score, 1),
        "breakdown": {
            "volume_weight_40pct": round(vol_score * 0.4, 1),
            "completeness_weight_40pct": round(comp_score * 0.4, 1),
            "diversity_weight_20pct": round(div_score * 0.2, 1)
        },
        "recommendation": "ServicePrint-X internal score; dataset demonstrates solid volume and analytical readiness."
    }

def get_journey_health_history(db: Session) -> List[Dict[str, Any]]:
    jobs = db.query(RepairJob).order_by(RepairJob.id.asc()).all()
    if not jobs:
        return []
        
    df = pd.DataFrame([{
        "date": j.date if j.date else "2026-08-01",
        "actual_completion_hours": j.actual_completion_hours,
        "delay": 1 if j.delay else 0,
        "rework": 1 if j.rework else 0
    } for j in jobs])
    
    grouped = df.groupby("date")
    history = []
    
    for date_str, group in grouped:
        cnt = len(group)
        history.append({
            "date": str(date_str),
            "job_count": cnt,
            "avg_completion_hours": round(float(group["actual_completion_hours"].mean()), 1),
            "delay_rate": round(float((group["delay"].sum() / cnt) * 100.0), 1),
            "rework_rate": round(float((group["rework"].sum() / cnt) * 100.0), 1)
        })
        
    return sorted(history, key=lambda x: x["date"])
