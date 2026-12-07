import os
import csv
import json
import pandas as pd
from datetime import datetime
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from app.config import settings
from app.models import (
    RepairJob, JourneyEvent, DatasetImport, JourneyVersion,
    AuditRecord, DatasetQualitySnapshot
)
from app.schemas import ValidationResult, RowValidationError

VALID_CATEGORIES = [
    "Mobile Phone Repair", "Laptop & Computer Repair", 
    "Printer & Office Repair", "Small Electronics Repair", "General Electronics"
]

VALID_PRIORITIES = ["Low", "Medium", "High", "Critical"]

def validate_csv_data(df: pd.DataFrame) -> ValidationResult:
    errors: List[RowValidationError] = []
    required_cols = [
        "Job_ID", "Service_Category", "Device_Type", "Problem_Category",
        "Priority", "Estimated_Completion_Hours"
    ]
    
    # 1. Required Columns Check
    missing_cols = [c for c in required_cols if c not in df.columns]
    if missing_cols:
        errors.append(RowValidationError(
            row_index=0, column_name="Header",
            error_message=f"Missing required columns: {', '.join(missing_cols)}"
        ))
        return ValidationResult(
            is_valid=False, total_records=len(df), valid_records_count=0,
            invalid_records_count=len(df), duplicate_job_ids=[], missing_value_count=0,
            validation_errors=errors, quality_score=0.0
        )
        
    job_ids = df["Job_ID"].astype(str).tolist()
    duplicate_ids = list(set([x for x in job_ids if job_ids.count(x) > 1]))
    
    missing_val_count = 0
    valid_rows = 0
    
    for idx, row in df.iterrows():
        row_has_error = False
        j_id = str(row.get("Job_ID", f"ROW-{idx}"))
        
        # Check Job_ID
        if pd.isna(row.get("Job_ID")) or str(row.get("Job_ID")).strip() == "":
            errors.append(RowValidationError(row_index=idx+1, job_id=j_id, column_name="Job_ID", error_message="Job_ID is missing"))
            row_has_error = True
            
        # Duplicate Job_ID
        if j_id in duplicate_ids:
            errors.append(RowValidationError(row_index=idx+1, job_id=j_id, column_name="Job_ID", error_message=f"Duplicate Job_ID: {j_id}"))
            row_has_error = True

        # Duration checks
        est_hours = row.get("Estimated_Completion_Hours", 0)
        try:
            val = float(est_hours)
            if val < 0:
                errors.append(RowValidationError(row_index=idx+1, job_id=j_id, column_name="Estimated_Completion_Hours", error_message="Estimated completion hours cannot be negative"))
                row_has_error = True
        except (ValueError, TypeError):
            errors.append(RowValidationError(row_index=idx+1, job_id=j_id, column_name="Estimated_Completion_Hours", error_message="Invalid numeric value"))
            row_has_error = True

        # Parts waiting hours
        parts_wait = row.get("Parts_Waiting_Hours", 0)
        if not pd.isna(parts_wait):
            try:
                pw_val = float(parts_wait)
                if pw_val < 0:
                    errors.append(RowValidationError(row_index=idx+1, job_id=j_id, column_name="Parts_Waiting_Hours", error_message="Parts waiting hours cannot be negative"))
                    row_has_error = True
            except (ValueError, TypeError):
                errors.append(RowValidationError(row_index=idx+1, job_id=j_id, column_name="Parts_Waiting_Hours", error_message="Invalid numeric value"))
                row_has_error = True
                
        # Count missing values
        for col in df.columns:
            if pd.isna(row[col]):
                missing_val_count += 1
                
        if not row_has_error:
            valid_rows += 1
            
    total_records = len(df)
    quality_score = round(max(0.0, 100.0 - (len(errors) * 5.0 + (missing_val_count / max(1, total_records * len(df.columns))) * 20.0)), 1)
    
    return ValidationResult(
        is_valid=(len(errors) == 0),
        total_records=total_records,
        valid_records_count=valid_rows,
        invalid_records_count=total_records - valid_rows,
        duplicate_job_ids=duplicate_ids,
        missing_value_count=missing_val_count,
        validation_errors=errors,
        quality_score=quality_score
    )

def parse_bool(val: Any) -> bool:
    if isinstance(val, bool):
        return val
    s = str(val).strip().upper()
    return s in ["TRUE", "1", "YES", "Y"]

def seed_demo_dataset_if_empty(db: Session):
    existing_count = db.query(RepairJob).count()
    if existing_count > 0:
        return
        
    demo_path = settings.DEMO_DATASET_PATH
    if not os.path.exists(demo_path):
        from data.generate_demo_data import generate_demo_dataset
        generate_demo_dataset()
        
    df = pd.read_csv(demo_path)
    import_dataset_from_df(db, df, source="DEMO_SYNTHETIC")
    print(f"Seeded database with {len(df)} synthetic demo records.")

def import_dataset_from_df(db: Session, df: pd.DataFrame, source: str = "REAL_WORLD_USER_COLLECTED") -> int:
    imported_count = 0
    
    for idx, row in df.iterrows():
        j_id = str(row["Job_ID"]).strip()
        
        # Avoid duplicate Job_ID
        existing = db.query(RepairJob).filter(RepairJob.job_id == j_id).first()
        if existing:
            continue
            
        rec_time = str(row.get("Receive_Time", ""))
        diag_start = str(row.get("Diagnosis_Start_Time", ""))
        diag_end = str(row.get("Diagnosis_End_Time", ""))
        rep_start = str(row.get("Repair_Start_Time", ""))
        rep_end = str(row.get("Repair_End_Time", ""))
        test_start = str(row.get("Testing_Start_Time", ""))
        test_end = str(row.get("Testing_End_Time", ""))
        deliv_time = str(row.get("Delivery_Time", ""))
        
        # Calculate actual completion hours
        actual_hours = 0.0
        try:
            if rec_time and deliv_time:
                dt_rec = datetime.fromisoformat(rec_time)
                dt_deliv = datetime.fromisoformat(deliv_time)
                actual_hours = round((dt_deliv - dt_rec).total_seconds() / 3600.0, 1)
        except Exception:
            actual_hours = float(row.get("Estimated_Completion_Hours", 4.0))
            
        job = RepairJob(
            job_id=j_id,
            date=str(row.get("Date", datetime.utcnow().strftime("%Y-%m-%d"))),
            service_category=str(row.get("Service_Category", "General Electronics")),
            device_type=str(row.get("Device_Type", "General Device")),
            problem_category=str(row.get("Problem_Category", "General Issue")),
            priority=str(row.get("Priority", "Medium")),
            receive_time=rec_time,
            diagnosis_start_time=diag_start,
            diagnosis_end_time=diag_end,
            repair_start_time=rep_start,
            repair_end_time=rep_end,
            testing_start_time=test_start,
            testing_end_time=test_end,
            delivery_time=deliv_time,
            estimated_completion_hours=float(row.get("Estimated_Completion_Hours", 4.0)),
            actual_completion_hours=actual_hours,
            parts_required=parse_bool(row.get("Parts_Required", False)),
            parts_available=parse_bool(row.get("Parts_Available", True)),
            parts_waiting_hours=float(row.get("Parts_Waiting_Hours", 0.0)),
            repair_attempts=int(row.get("Repair_Attempts", 1)),
            testing_attempts=int(row.get("Testing_Attempts", 1)),
            rework=parse_bool(row.get("Rework", False)),
            delay=parse_bool(row.get("Delay", False)),
            delay_reason=str(row.get("Delay_Reason", "None")),
            final_status=str(row.get("Final_Status", "Completed")),
            dataset_source=source
        )
        db.add(job)
        db.flush()
        
        # Build timeline events
        events_data = [
            ("RECEIVED", rec_time, 0, "Job registered in system", 1),
            ("DIAGNOSIS", diag_start, 30, f"Diagnostic scan started for {job.problem_category}", 2),
            ("PART_CHECK", diag_end, int(job.parts_waiting_hours * 60), f"Parts check: Required={job.parts_required}, Available={job.parts_available}", 3),
            ("REPAIR", rep_start, int(max(30, (job.actual_completion_hours * 0.4) * 60)), f"Repair execution (Attempt {job.repair_attempts})", 4),
            ("TESTING", test_start, 30, f"Quality testing (Attempt {job.testing_attempts})", 5),
            ("DELIVERY", deliv_time, 0, f"Handed over. Final status: {job.final_status}", 6),
        ]
        
        for stage, t_stamp, dur, note, seq in events_data:
            if t_stamp:
                event = JourneyEvent(
                    job_id=j_id,
                    stage_name=stage,
                    timestamp=t_stamp,
                    duration_minutes=float(dur),
                    status="COMPLETED",
                    notes=note,
                    sequence_number=seq
                )
                db.add(event)
                
        imported_count += 1
        
    db.commit()
    
    # Log audit entry
    audit = AuditRecord(
        action=f"IMPORT_DATASET_{source}",
        details=f"Imported {imported_count} records from dataset dataframe."
    )
    db.add(audit)
    db.commit()
    
    return imported_count
