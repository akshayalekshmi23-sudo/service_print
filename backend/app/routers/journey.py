from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import RepairJob
from app.services.journey_service import (
    calculate_pressure_map, calculate_journey_stability,
    calculate_journey_entropy, get_state_transition_map,
    detect_bottleneck_chains, analyze_journey_recovery
)

router = APIRouter(prefix="/journey", tags=["Journey Intelligence"])

@router.get("/pressure-map/{job_id}")
def get_pressure_map(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found.")
    return calculate_pressure_map(job)

@router.get("/stability/{job_id}")
def get_journey_stability(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found.")
    return calculate_journey_stability(job)

@router.get("/entropy")
def get_entropy(db: Session = Depends(get_db)):
    return calculate_journey_entropy(db)

@router.get("/transitions")
def get_transitions(db: Session = Depends(get_db)):
    return get_state_transition_map(db)

@router.get("/bottleneck-chains")
def get_bottleneck_chains(db: Session = Depends(get_db)):
    return detect_bottleneck_chains(db)

@router.get("/recovery")
def get_recovery(db: Session = Depends(get_db)):
    return analyze_journey_recovery(db)
