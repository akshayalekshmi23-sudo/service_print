from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# --- Job Schemas ---
class RepairJobBase(BaseModel):
    job_id: str
    date: Optional[str] = None
    service_category: str = "General Electronics"
    device_type: str
    problem_category: str
    priority: str = "Medium"
    
    receive_time: Optional[str] = None
    diagnosis_start_time: Optional[str] = None
    diagnosis_end_time: Optional[str] = None
    repair_start_time: Optional[str] = None
    repair_end_time: Optional[str] = None
    testing_start_time: Optional[str] = None
    testing_end_time: Optional[str] = None
    delivery_time: Optional[str] = None
    
    estimated_completion_hours: float = 0.0
    actual_completion_hours: float = 0.0
    parts_required: bool = False
    parts_available: bool = True
    parts_waiting_hours: float = 0.0
    repair_attempts: int = 1
    testing_attempts: int = 1
    rework: bool = False
    delay: bool = False
    delay_reason: Optional[str] = "None"
    final_status: str = "Completed"
    dataset_source: str = "DEMO_SYNTHETIC"

class RepairJobCreate(RepairJobBase):
    pass

class RepairJobUpdate(BaseModel):
    service_category: Optional[str] = None
    device_type: Optional[str] = None
    problem_category: Optional[str] = None
    priority: Optional[str] = None
    estimated_completion_hours: Optional[float] = None
    actual_completion_hours: Optional[float] = None
    parts_required: Optional[bool] = None
    parts_available: Optional[bool] = None
    parts_waiting_hours: Optional[float] = None
    repair_attempts: Optional[int] = None
    testing_attempts: Optional[int] = None
    rework: Optional[bool] = None
    delay: Optional[bool] = None
    delay_reason: Optional[str] = None
    final_status: Optional[str] = None
    change_reason: Optional[str] = "Updated via API"

class RepairJobResponse(RepairJobBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Journey Timeline Schemas ---
class JourneyEventResponse(BaseModel):
    event_id: int
    job_id: str
    stage_name: str
    timestamp: Optional[str] = None
    duration_minutes: float = 0.0
    status: str = "COMPLETED"
    notes: Optional[str] = None
    sequence_number: int = 1

    class Config:
        from_attributes = True

class DigitalTwinResponse(BaseModel):
    job: RepairJobResponse
    dna_sequence: str
    events: List[JourneyEventResponse]
    pressure_scores: Dict[str, float]
    stability_score: float
    stability_category: str
    anomalies: List[Dict[str, Any]]
    predictions: List[Dict[str, Any]]
    missing_stages: List[str]

# --- ML & Prediction Schemas ---
class MLTrainRequest(BaseModel):
    model_type: str = "ALL"  # DELAY, COMPLETION_TIME, REWORK, ALL
    dataset_source: str = "ALL" # DEMO_SYNTHETIC, REAL_WORLD_USER_COLLECTED, ALL

class MLPredictRequest(BaseModel):
    job_id: Optional[str] = None
    service_category: str = "Mobile Phone Repair"
    device_type: str = "Smartphone"
    problem_category: str = "Screen Damage"
    priority: str = "Medium"
    parts_required: bool = True
    parts_available: bool = False
    parts_waiting_hours: float = 4.0
    repair_attempts: int = 1
    testing_attempts: int = 1
    estimated_completion_hours: float = 5.0
    diagnosis_duration_hours: float = 1.0
    checkpoint_stage: str = "REPAIR" # RECEIVED, DIAGNOSIS, PART_CHECK, REPAIR

class MLPredictResponse(BaseModel):
    job_id: Optional[str] = None
    checkpoint_stage: str
    predicted_delay: bool
    delay_probability: float
    predicted_completion_hours: float
    rework_risk_category: str
    rework_probability: float
    confidence_info: Dict[str, Any]
    feature_contributions: Dict[str, float]
    prediction_id: Optional[int] = None
    explanation: Dict[str, str]

# --- Simulation Schemas ---
class SimulationRequest(BaseModel):
    job_id: str
    scenario_name: str = "Intervention Simulation"
    modified_parts_waiting_hours: Optional[float] = None
    modified_diagnosis_hours: Optional[float] = None
    modified_repair_attempts: Optional[int] = None
    modified_testing_attempts: Optional[int] = None
    modified_parts_available: Optional[bool] = None

class SimulationResponse(BaseModel):
    simulation_id: Optional[int] = None
    job_id: str
    scenario_name: str
    boundary_status: str  # IN_DISTRIBUTION, EXTRAPOLATION_WARNING
    boundary_warning: Optional[str] = None
    original_predicted_completion: float
    simulated_predicted_completion: float
    completion_difference: float
    original_delay_probability: float
    simulated_delay_probability: float
    delay_prob_difference: float
    recommendations: List[Dict[str, Any]]
    explanation: Dict[str, str]

# --- Dataset & Validation Schemas ---
class RowValidationError(BaseModel):
    row_index: int
    job_id: Optional[str] = None
    column_name: str
    error_message: str

class ValidationResult(BaseModel):
    is_valid: bool
    total_records: int
    valid_records_count: int
    invalid_records_count: int
    duplicate_job_ids: List[str]
    missing_value_count: int
    validation_errors: List[RowValidationError]
    quality_score: float

class DatasetImportRequest(BaseModel):
    filename: str = "uploaded_dataset.csv"
    csv_content: str
    dataset_source: str = "REAL_WORLD_USER_COLLECTED"

# --- Advanced Analytics Schemas ---
class PressureMapResponse(BaseModel):
    job_id: str
    stage_pressure_scores: Dict[str, float]
    highest_pressure_stage: str
    overall_pressure_score: float
    explanation: Dict[str, str]

class StabilityIndexResponse(BaseModel):
    job_id: str
    stability_score: float  # 0 to 100
    stability_category: str  # STABLE, MODERATELY_VARIABLE, HIGHLY_VARIABLE
    contributing_factors: List[Dict[str, Any]]

class OperationalDriftResponse(BaseModel):
    drift_records: List[Dict[str, Any]]
    overall_drift_status: str

class JourneyEntropyResponse(BaseModel):
    entropy_score: float
    most_unpredictable_transitions: List[Dict[str, Any]]
    common_transitions: List[Dict[str, Any]]

class TransitionGraphResponse(BaseModel):
    nodes: List[str]
    edges: List[Dict[str, Any]]

class ClusterSummaryResponse(BaseModel):
    cluster_id: int
    cluster_name: str
    job_count: int
    avg_completion_hours: float
    delay_rate: float
    rework_rate: float
    profile_summary: str

class DatasetMaturityResponse(BaseModel):
    maturity_score: float  # 0-100
    quality_score: float
    record_volume_score: float
    completeness_score: float
    category_diversity_score: float
    breakdown: Dict[str, float]
    recommendation: str

class AuditTrailResponse(BaseModel):
    audit_id: int
    timestamp: str
    action: str
    details: str
