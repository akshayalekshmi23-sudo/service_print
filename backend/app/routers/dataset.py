import io
import pandas as pd
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.config import settings
from app.schemas import ValidationResult, DatasetImportRequest, DatasetMaturityResponse
from app.services.data_service import (
    validate_csv_data, import_dataset_from_df
)
from app.services.analytics_service import calculate_dataset_maturity

router = APIRouter(prefix="/dataset", tags=["Dataset Management"])

@router.post("/validate", response_model=ValidationResult)
def validate_dataset_endpoint(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="File must be a .csv format.")
    try:
        contents = file.file.read()
        df = pd.read_csv(io.BytesIO(contents))
        return validate_csv_data(df)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")

@router.post("/import")
def import_dataset_endpoint(req: DatasetImportRequest, db: Session = Depends(get_db)):
    try:
        df = pd.read_csv(io.StringIO(req.csv_content))
        validation = validate_csv_data(df)
        if not validation.is_valid and validation.invalid_records_count == len(df):
            raise HTTPException(status_code=400, detail="CSV fails validation completely.")
            
        imported = import_dataset_from_df(db, df, source=req.dataset_source)
        return {
            "status": "SUCCESS",
            "imported_records": imported,
            "dataset_source": req.dataset_source,
            "quality_score": validation.quality_score
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/template")
def download_dataset_template():
    if not settings.TEMPLATE_DATASET_PATH.exists():
        raise HTTPException(status_code=404, detail="Dataset template file missing.")
    return FileResponse(
        path=settings.TEMPLATE_DATASET_PATH,
        filename="dataset_template.csv",
        media_type="text/csv"
    )

@router.get("/maturity", response_model=DatasetMaturityResponse)
def get_dataset_maturity(dataset_source: str = "ALL", db: Session = Depends(get_db)):
    return calculate_dataset_maturity(db, dataset_source=dataset_source)
