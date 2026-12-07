import json
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models import RepairJob, Simulation, ScenarioHistory, AuditRecord
from app.services.ml_service import ml_service

def check_scenario_boundary(db: Session, modified_inputs: Dict[str, Any]) -> Dict[str, Any]:
    """
    Scenario Boundary Check:
    Verifies if modified What-If parameters fall within historical training observations.
    """
    jobs = db.query(RepairJob).all()
    if not jobs:
        return {"boundary_status": "IN_DISTRIBUTION", "warning": None}
        
    max_wait = max(j.parts_waiting_hours for j in jobs)
    max_rep_att = max(j.repair_attempts for j in jobs)
    max_test_att = max(j.testing_attempts for j in jobs)
    
    in_wait = modified_inputs.get("parts_waiting_hours", 0.0)
    in_rep_att = modified_inputs.get("repair_attempts", 1)
    in_test_att = modified_inputs.get("testing_attempts", 1)
    
    warnings = []
    if in_wait > max_wait + 5.0:
        warnings.append(f"Parts waiting ({in_wait}h) exceeds observed max training range ({max_wait}h).")
    if in_rep_att > max_rep_att + 2:
        warnings.append(f"Repair attempts ({in_rep_att}) exceeds observed max training range ({max_rep_att}).")
    if in_test_att > max_test_att + 2:
        warnings.append(f"Testing attempts ({in_test_att}) exceeds observed max training range ({max_test_att}).")
        
    if warnings:
        return {
            "boundary_status": "EXTRAPOLATION_WARNING",
            "warning": "High Extrapolation Risk: " + " ".join(warnings)
        }
    return {
        "boundary_status": "IN_DISTRIBUTION",
        "warning": None
    }

def run_intervention_simulation(
    db: Session,
    job_id: str,
    scenario_name: str,
    modified_params: Dict[str, Any]
) -> Dict[str, Any]:
    job = db.query(RepairJob).filter(RepairJob.job_id == job_id).first()
    if not job:
        raise ValueError(f"Repair job '{job_id}' not found.")
        
    # Baseline original prediction
    orig_input = {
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
    
    orig_pred = ml_service.predict(db, orig_input, checkpoint_stage="REPAIR")
    
    # Modified simulation input
    sim_input = orig_input.copy()
    if "parts_waiting_hours" in modified_params and modified_params["parts_waiting_hours"] is not None:
        sim_input["parts_waiting_hours"] = float(modified_params["parts_waiting_hours"])
    if "repair_attempts" in modified_params and modified_params["repair_attempts"] is not None:
        sim_input["repair_attempts"] = int(modified_params["repair_attempts"])
    if "testing_attempts" in modified_params and modified_params["testing_attempts"] is not None:
        sim_input["testing_attempts"] = int(modified_params["testing_attempts"])
    if "parts_available" in modified_params and modified_params["parts_available"] is not None:
        sim_input["parts_available"] = bool(modified_params["parts_available"])
        
    # Scenario Boundary Check
    boundary_info = check_scenario_boundary(db, sim_input)
    
    sim_pred = ml_service.predict(db, sim_input, checkpoint_stage="REPAIR")
    
    orig_comp = orig_pred["predicted_completion_hours"]
    sim_comp = sim_pred["predicted_completion_hours"]
    comp_diff = round(sim_comp - orig_comp, 1)
    
    orig_delay_prob = orig_pred["delay_probability"]
    sim_delay_prob = sim_pred["delay_probability"]
    delay_diff = round(sim_delay_prob - orig_delay_prob, 3)
    
    # Generate recommendations
    recommendations = []
    if sim_input["parts_waiting_hours"] < orig_input["parts_waiting_hours"]:
        recommendations.append({
            "action": "Prioritize Expedited Part Check / Logistics",
            "simulated_impact": f"Reduces predicted completion by {abs(comp_diff)} hours."
        })
    if sim_input["repair_attempts"] < orig_input["repair_attempts"]:
        recommendations.append({
            "action": "Assign Senior Technician to prevent Rework",
            "simulated_impact": f"Lowers delay probability by {round(abs(delay_diff)*100, 1)}%."
        })
        
    # Store simulation record
    sim_record = Simulation(
        job_id=job.job_id,
        scenario_name=scenario_name,
        original_values_json=json.dumps(orig_input),
        modified_values_json=json.dumps(sim_input),
        original_prediction=f"Comp: {orig_comp}h, DelayProb: {orig_delay_prob}",
        simulated_prediction=f"Comp: {sim_comp}h, DelayProb: {sim_delay_prob}",
        difference=f"CompDiff: {comp_diff}h, DelayDiff: {delay_diff}"
    )
    db.add(sim_record)
    
    # Store scenario history
    scen_hist = ScenarioHistory(
        job_id=job.job_id,
        scenario_label=scenario_name,
        parts_waiting_hours=sim_input["parts_waiting_hours"],
        diagnosis_hours=orig_input["estimated_completion_hours"],
        repair_attempts=sim_input["repair_attempts"],
        predicted_completion=sim_comp,
        predicted_delay_prob=sim_delay_prob,
        boundary_status=boundary_info["boundary_status"]
    )
    db.add(scen_hist)
    db.commit()
    
    return {
        "simulation_id": sim_record.simulation_id,
        "job_id": job.job_id,
        "scenario_name": scenario_name,
        "boundary_status": boundary_info["boundary_status"],
        "boundary_warning": boundary_info["warning"],
        "original_predicted_completion": orig_comp,
        "simulated_predicted_completion": sim_comp,
        "completion_difference": comp_diff,
        "original_delay_probability": orig_delay_prob,
        "simulated_delay_probability": sim_delay_prob,
        "delay_prob_difference": delay_diff,
        "recommendations": recommendations,
        "explanation": {
            "WHAT": f"Simulated '{scenario_name}': Predicted completion changed by {comp_diff}h, Delay probability changed by {round(delay_diff*100,1)}%.",
            "WHY": "Computed by re-evaluating trained ML regression/classification pipelines on updated feature values.",
            "HOW": "What-If counterfactual scenario inference.",
            "LIMITATION": "Model simulation — not a guaranteed real-world outcome. Does not prove exact physical causality."
        }
    }
