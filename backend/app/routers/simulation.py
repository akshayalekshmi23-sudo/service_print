from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Simulation, ScenarioHistory
from app.schemas import SimulationRequest, SimulationResponse
from app.services.simulation_service import run_intervention_simulation

router = APIRouter(prefix="/simulation", tags=["What-If Intervention Lab"])

@router.post("", response_model=SimulationResponse)
def create_simulation(req: SimulationRequest, db: Session = Depends(get_db)):
    try:
        modified_params = {
            "parts_waiting_hours": req.modified_parts_waiting_hours,
            "diagnosis_hours": req.modified_diagnosis_hours,
            "repair_attempts": req.modified_repair_attempts,
            "testing_attempts": req.modified_testing_attempts,
            "parts_available": req.modified_parts_available
        }
        res = run_intervention_simulation(
            db=db,
            job_id=req.job_id,
            scenario_name=req.scenario_name,
            modified_params=modified_params
        )
        return res
    except ValueError as ve:
        raise HTTPException(status_code=404, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/history")
def get_simulation_history(job_id: str = None, db: Session = Depends(get_db)):
    query = db.query(Simulation)
    if job_id:
        query = query.filter(Simulation.job_id == job_id)
    return query.order_by(Simulation.simulation_id.desc()).all()

@router.post("/compare")
def compare_scenarios(job_id: str, scenarios: List[Dict[str, Any]], db: Session = Depends(get_db)):
    results = []
    for scen in scenarios:
        s_name = scen.get("scenario_name", "Scenario")
        mod_params = scen.get("modified_params", {})
        res = run_intervention_simulation(db, job_id, s_name, mod_params)
        results.append(res)
    return {
        "job_id": job_id,
        "scenarios_compared": len(results),
        "comparison_matrix": results
    }
