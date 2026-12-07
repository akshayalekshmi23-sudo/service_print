from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from app.database import Base

class RepairJob(Base):
    __tablename__ = "repair_jobs"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), unique=True, index=True, nullable=False)
    date = Column(String(20), index=True)
    service_category = Column(String(100), index=True, default="General Electronics")
    device_type = Column(String(100), index=True)
    problem_category = Column(String(100), index=True)
    priority = Column(String(20), default="Medium")
    
    # Timeline Timestamps (ISO Format strings or datetimes)
    receive_time = Column(String(30))
    diagnosis_start_time = Column(String(30))
    diagnosis_end_time = Column(String(30))
    repair_start_time = Column(String(30))
    repair_end_time = Column(String(30))
    testing_start_time = Column(String(30))
    testing_end_time = Column(String(30))
    delivery_time = Column(String(30))
    
    # Durations & Operational Features
    estimated_completion_hours = Column(Float, default=0.0)
    actual_completion_hours = Column(Float, default=0.0)
    parts_required = Column(Boolean, default=False)
    parts_available = Column(Boolean, default=True)
    parts_waiting_hours = Column(Float, default=0.0)
    repair_attempts = Column(Integer, default=1)
    testing_attempts = Column(Integer, default=1)
    rework = Column(Boolean, default=False)
    delay = Column(Boolean, default=False)
    delay_reason = Column(String(255), default="None")
    final_status = Column(String(50), default="Completed")
    
    dataset_source = Column(String(50), default="DEMO_SYNTHETIC", index=True)  # DEMO_SYNTHETIC or REAL_WORLD_USER_COLLECTED
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    events = relationship("JourneyEvent", back_populates="job", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="job", cascade="all, delete-orphan")
    anomalies = relationship("AnomalyRecord", back_populates="job", cascade="all, delete-orphan")
    simulations = relationship("Simulation", back_populates="job", cascade="all, delete-orphan")
    versions = relationship("JourneyVersion", back_populates="job", cascade="all, delete-orphan")
    lineages = relationship("PredictionLineage", back_populates="job", cascade="all, delete-orphan")

class JourneyEvent(Base):
    __tablename__ = "journey_events"

    event_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), ForeignKey("repair_jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
    stage_name = Column(String(100), nullable=False)
    timestamp = Column(String(30))
    duration_minutes = Column(Float, default=0.0)
    status = Column(String(50), default="COMPLETED")
    notes = Column(Text, nullable=True)
    sequence_number = Column(Integer, default=1)

    job = relationship("RepairJob", back_populates="events")

class Prediction(Base):
    __tablename__ = "predictions"

    prediction_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), ForeignKey("repair_jobs.job_id", ondelete="CASCADE"), nullable=True, index=True)
    prediction_type = Column(String(50), index=True) # DELAY, COMPLETION_TIME, REWORK_RISK
    prediction_value = Column(String(100)) # e.g. "YES", "5.4", "HIGH"
    probability = Column(Float, nullable=True)
    prediction_timestamp = Column(DateTime, default=datetime.utcnow)
    actual_outcome = Column(String(100), nullable=True)
    prediction_correct = Column(Boolean, nullable=True)

    job = relationship("RepairJob", back_populates="predictions")

class ModelRun(Base):
    __tablename__ = "model_runs"

    model_id = Column(Integer, primary_key=True, index=True)
    model_type = Column(String(100), nullable=False) # DELAY_CLASSIFICATION, COMPLETION_REGRESSION, REWORK_CLASSIFICATION
    dataset_source = Column(String(50), default="DEMO_SYNTHETIC")
    record_count = Column(Integer, default=0)
    feature_count = Column(Integer, default=0)
    metrics_json = Column(Text) # JSON string of accuracy, f1, mae, rmse, etc.
    created_at = Column(DateTime, default=datetime.utcnow)

class AnomalyRecord(Base):
    __tablename__ = "anomaly_records"

    anomaly_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), ForeignKey("repair_jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
    anomaly_type = Column(String(100), nullable=False)
    anomaly_score = Column(Float, default=0.0)
    explanation = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    job = relationship("RepairJob", back_populates="anomalies")

class Simulation(Base):
    __tablename__ = "simulations"

    simulation_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), ForeignKey("repair_jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
    scenario_name = Column(String(100), default="Intervention Scenario")
    original_values_json = Column(Text)
    modified_values_json = Column(Text)
    original_prediction = Column(String(100))
    simulated_prediction = Column(String(100))
    difference = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)

    job = relationship("RepairJob", back_populates="simulations")

class DatasetImport(Base):
    __tablename__ = "dataset_imports"

    import_id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    source = Column(String(50), default="REAL_WORLD_USER_COLLECTED")
    records_received = Column(Integer, default=0)
    records_imported = Column(Integer, default=0)
    validation_errors = Column(Text) # JSON list of errors
    import_timestamp = Column(DateTime, default=datetime.utcnow)

class JourneyVersion(Base):
    __tablename__ = "journey_versions"

    version_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), ForeignKey("repair_jobs.job_id", ondelete="CASCADE"), nullable=False, index=True)
    version = Column(Integer, default=1)
    changed_fields = Column(Text) # JSON
    previous_values = Column(Text) # JSON
    new_values = Column(Text) # JSON
    change_reason = Column(String(255))
    timestamp = Column(DateTime, default=datetime.utcnow)

    job = relationship("RepairJob", back_populates="versions")

class JourneyCluster(Base):
    __tablename__ = "journey_clusters"

    cluster_id = Column(Integer, primary_key=True, index=True)
    cluster_name = Column(String(100))
    job_count = Column(Integer, default=0)
    avg_completion_hours = Column(Float, default=0.0)
    delay_rate = Column(Float, default=0.0)
    rework_rate = Column(Float, default=0.0)
    profile_summary = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class JourneyTransition(Base):
    __tablename__ = "journey_transitions"

    transition_id = Column(Integer, primary_key=True, index=True)
    from_stage = Column(String(100), nullable=False)
    to_stage = Column(String(100), nullable=False)
    occurrence_count = Column(Integer, default=0)
    avg_duration_minutes = Column(Float, default=0.0)
    rework_associated_count = Column(Integer, default=0)
    delay_associated_count = Column(Integer, default=0)

class PredictionLineage(Base):
    __tablename__ = "prediction_lineage"

    lineage_id = Column(Integer, primary_key=True, index=True)
    prediction_id = Column(Integer, nullable=False)
    job_id = Column(String(50), ForeignKey("repair_jobs.job_id", ondelete="CASCADE"), nullable=True, index=True)
    dataset_source = Column(String(50))
    model_version = Column(String(50))
    model_type = Column(String(100))
    training_record_count = Column(Integer)
    features_used_json = Column(Text)
    prediction_timestamp = Column(DateTime, default=datetime.utcnow)

    job = relationship("RepairJob", back_populates="lineages")

class ScenarioHistory(Base):
    __tablename__ = "scenario_history"

    history_id = Column(Integer, primary_key=True, index=True)
    job_id = Column(String(50), index=True)
    scenario_label = Column(String(100))
    parts_waiting_hours = Column(Float)
    diagnosis_hours = Column(Float)
    repair_attempts = Column(Integer)
    predicted_completion = Column(Float)
    predicted_delay_prob = Column(Float)
    boundary_status = Column(String(50)) # IN_DISTRIBUTION / EXTRAPOLATION
    created_at = Column(DateTime, default=datetime.utcnow)

class DriftRecord(Base):
    __tablename__ = "drift_records"

    drift_id = Column(Integer, primary_key=True, index=True)
    metric_name = Column(String(100), nullable=False)
    baseline_value = Column(Float, default=0.0)
    recent_value = Column(Float, default=0.0)
    percentage_change = Column(Float, default=0.0)
    drift_status = Column(String(50), default="NORMAL") # NORMAL, WATCH, DRIFT_DETECTED
    evaluated_at = Column(DateTime, default=datetime.utcnow)

class InsightRecord(Base):
    __tablename__ = "insight_records"

    insight_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    category = Column(String(100))
    supporting_data = Column(Text)
    sample_size = Column(Integer, default=0)
    evidence_strength = Column(String(50), default="MODERATE DATA SUPPORT") # HIGHER, MODERATE, LIMITED
    interpretation_warning = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class DatasetQualitySnapshot(Base):
    __tablename__ = "dataset_quality_snapshots"

    snapshot_id = Column(Integer, primary_key=True, index=True)
    dataset_source = Column(String(50))
    quality_score = Column(Float, default=0.0) # 0 to 100
    maturity_score = Column(Float, default=0.0) # 0 to 100
    total_records = Column(Integer, default=0)
    valid_records = Column(Integer, default=0)
    duplicate_records = Column(Integer, default=0)
    missing_value_rate = Column(Float, default=0.0)
    metrics_breakdown_json = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class AuditRecord(Base):
    __tablename__ = "audit_records"

    audit_id = Column(Integer, primary_key=True, index=True)
    action = Column(String(100), nullable=False)
    details = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)

