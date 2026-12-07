import json
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import ModelRun, Prediction, PredictionLineage, RepairJob
from app.schemas import MLTrainRequest, MLPredictRequest, MLPredictResponse
from app.services.ml_service import ml_service

router = APIRouter(prefix="/ml", tags=["Machine Learning"])

@router.get("/status")
def get_ml_status(db: Session = Depends(get_db)):
    readiness = ml_service.check_model_readiness(db)
    latest_run = db.query(ModelRun).order_by(ModelRun.model_id.desc()).first()
    return {
        "readiness_gate": readiness,
        "is_trained": ml_service.delay_model_path.exists(),
        "latest_training_run": latest_run
    }

@router.post("/train")
def train_models(req: MLTrainRequest, db: Session = Depends(get_db)):
    res = ml_service.train_models(db, dataset_source=req.dataset_source)
    if res["status"] == "ERROR":
        raise HTTPException(status_code=400, detail=res["message"])
    return res

@router.get("/evaluation")
def get_model_evaluations(db: Session = Depends(get_db)):
    runs = db.query(ModelRun).order_by(ModelRun.model_id.desc()).all()
    result = []
    for r in runs:
        metrics = json.loads(r.metrics_json) if r.metrics_json else {}
        result.append({
            "model_id": r.model_id,
            "model_type": r.model_type,
            "dataset_source": r.dataset_source,
            "record_count": r.record_count,
            "metrics": metrics,
            "created_at": r.created_at
        })
    return result

@router.post("/predict", response_model=MLPredictResponse)
def predict_job(req: MLPredictRequest, db: Session = Depends(get_db)):
    try:
        res = ml_service.predict(db, req.model_dump(), checkpoint_stage=req.checkpoint_stage)
        return res
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/checkpoints/{job_id}")
def get_early_warning_checkpoints(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found.")
        
    job_dict = {
        "job_id": job.job_id,
        "service_category": job.service_category,
        "device_type": job.device_type,
        "problem_category": job.problem_category,
        "priority": job.priority,
        "estimated_completion_hours": job.estimated_completion_hours,
        "parts_required": job.parts_required,
        "parts_available": job.parts_available,
        "parts_waiting_hours": job.parts_waiting_hours,
        "repair_attempts": job.repair_attempts,
        "testing_attempts": job.testing_attempts
    }
    
    stages = ["RECEIVED", "DIAGNOSIS", "PART_CHECK", "REPAIR"]
    checkpoints = {}
    for stg in stages:
        checkpoints[stg] = ml_service.predict(db, job_dict, checkpoint_stage=stg)
        
    return {
        "job_id": job_id,
        "checkpoints": checkpoints
    }

@router.get("/lineage/{prediction_id}")
def get_prediction_lineage(prediction_id: int, db: Session = Depends(get_db)):
    lineage = db.query(PredictionLineage).filter(PredictionLineage.prediction_id == prediction_id).first()
    if not lineage:
        raise HTTPException(status_code=404, detail=f"Prediction Lineage for ID '{prediction_id}' not found.")
    return lineage

@router.get("/model-comparison")
def get_model_comparison(db: Session = Depends(get_db)):
    runs = db.query(ModelRun).order_by(ModelRun.model_id.desc()).all()
    latest_delay = next((r for r in runs if r.model_type == "DELAY_CLASSIFICATION"), None)
    latest_comp = next((r for r in runs if r.model_type == "COMPLETION_REGRESSION"), None)
    
    return {
        "delay_competition": json.loads(latest_delay.metrics_json) if latest_delay else {},
        "completion_competition": json.loads(latest_comp.metrics_json) if latest_comp else {}
    }
