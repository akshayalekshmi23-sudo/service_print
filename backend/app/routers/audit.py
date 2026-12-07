from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AuditRecord

router = APIRouter(prefix="/audit", tags=["AI Audit Trail"])

@router.get("")
def get_audit_trail(db: Session = Depends(get_db)):
    records = db.query(AuditRecord).order_by(AuditRecord.audit_id.desc()).all()
    result = []
    for r in records:
        result.append({
            "audit_id": r.audit_id,
            "timestamp": r.timestamp.strftime("%Y-%m-%d %H:%M:%S"),
            "action": r.action,
            "details": r.details
        })
    return result
