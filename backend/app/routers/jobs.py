import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import RepairJob, JourneyEvent, JourneyVersion, AuditRecord
from app.schemas import RepairJobCreate, RepairJobResponse, RepairJobUpdate, DigitalTwinResponse
from app.services.journey_service import (
    generate_repair_dna, calculate_pressure_map, calculate_journey_stability
)
from app.services.anomaly_service import anomaly_service
from app.services.similarity_service import find_similar_jobs

router = APIRouter(prefix="/jobs", tags=["Repair Jobs"])

@router.get("", response_model=List[RepairJobResponse])
def list_repair_jobs(
    service_category: Optional[str] = Query(None),
    dataset_source: Optional[str] = Query(None),
    delay: Optional[bool] = Query(None),
    rework: Optional[bool] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(RepairJob)
    if service_category:
        query = query.filter(RepairJob.service_category == service_category)
    if dataset_source:
        query = query.filter(RepairJob.dataset_source == dataset_source)
    if delay is not None:
        query = query.filter(RepairJob.delay == delay)
    if rework is not None:
        query = query.filter(RepairJob.rework == rework)
    if search:
        s = f"%{search}%"
        query = query.filter(
            (RepairJob.job_id.like(s)) | (RepairJob.device_type.like(s)) | (RepairJob.problem_category.like(s))
        )
    return query.order_by(RepairJob.id.desc()).all()

@router.get("/{job_id}", response_model=RepairJobResponse)
def get_repair_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Repair job '{job_id}' not found.")
    return job

@router.post("", response_model=RepairJobResponse)
def create_repair_job(job_in: RepairJobCreate, db: Session = Depends(get_db)):
    existing = db.query(RepairJob).filter(RepairJob.job_id == job_in.job_id).first()
    if existing:
        raise HTTPException(status_code=400, detail=f"Job_ID '{job_in.job_id}' already exists.")
        
    job = RepairJob(**job_in.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    
    # Audit log
    audit = AuditRecord(action="CREATE_JOB", details=f"Created job {job.job_id}")
    db.add(audit)
    db.commit()
    return job

@router.put("/{job_id}", response_model=RepairJobResponse)
def update_repair_job(job_id: str, update_in: RepairJobUpdate, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Repair job '{job_id}' not found.")
        
    old_values = {}
    new_values = {}
    changed = []
    
    update_data = update_in.model_dump(exclude_unset=True)
    change_reason = update_data.pop("change_reason", "Updated via API")
    
    for key, value in update_data.items():
        if hasattr(job, key) and getattr(job, key) != value:
            old_values[key] = getattr(job, key)
            new_values[key] = value
            setattr(job, key, value)
            changed.append(key)
            
    if changed:
        version_count = db.query(JourneyVersion).filter(JourneyVersion.job_id == job_id).count()
        ver = JourneyVersion(
            job_id=job_id,
            version=version_count + 1,
            changed_fields=json.dumps(changed),
            previous_values=json.dumps(old_values),
            new_values=json.dumps(new_values),
            change_reason=change_reason
        )
        db.add(ver)
        
    db.commit()
    db.refresh(job)
    return job

@router.delete("/{job_id}")
def delete_repair_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Repair job '{job_id}' not found.")
    db.delete(job)
    db.commit()
    return {"status": "SUCCESS", "message": f"Job '{job_id}' deleted."}

@router.get("/{job_id}/journey")
def get_job_journey_timeline(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Repair job '{job_id}' not found.")
        
    events = db.query(JourneyEvent).filter(JourneyEvent.job_id == job_id).order_by(JourneyEvent.sequence_number.asc()).all()
    dna = generate_repair_dna(job)
    return {
        "job_id": job.job_id,
        "dna_sequence": dna,
        "events": events
    }

@router.get("/{job_id}/digital-twin")
def get_job_digital_twin(job_id: str, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Repair job '{job_id}' not found.")
        
    events = db.query(JourneyEvent).filter(JourneyEvent.job_id == job_id).order_by(JourneyEvent.sequence_number.asc()).all()
    dna = generate_repair_dna(job)
    pressure = calculate_pressure_map(job)
    stability = calculate_journey_stability(job)
    missing_stages = anomaly_service.detect_missing_stages(job)
    
    return {
        "job": job,
        "dna_sequence": dna,
        "events": events,
        "pressure_scores": pressure["stage_pressure_scores"],
        "stability_score": stability["stability_score"],
        "stability_category": stability["stability_category"],
        "anomalies": [],
        "predictions": [
            {
                "prediction_id": p.prediction_id,
                "prediction_type": p.prediction_type,
                "prediction_value": p.prediction_value,
                "probability": p.probability,
                "prediction_timestamp": p.prediction_timestamp.isoformat() if p.prediction_timestamp else None,
                "actual_outcome": p.actual_outcome,
                "prediction_correct": p.prediction_correct
            } for p in job.predictions
        ],
        "missing_stages": missing_stages
    }

@router.get("/{job_id}/similar")
def get_similar_jobs(job_id: str, top_k: int = 5, db: Session = Depends(get_db)):
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail=f"Repair job '{job_id}' not found.")
    return find_similar_jobs(db, job, top_k=top_k)

@router.get("/{job_id}/versions")
def get_job_versions(job_id: str, db: Session = Depends(get_db)):
    versions = db.query(JourneyVersion).filter(JourneyVersion.job_id == job_id).order_by(JourneyVersion.version.desc()).all()
    return versions
