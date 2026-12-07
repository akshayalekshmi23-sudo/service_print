import math
from typing import Dict, Any, List, Tuple
from sqlalchemy.orm import Session
from app.models import RepairJob, JourneyEvent, JourneyTransition

STAGES_ORDER = ["RECEIVED", "DIAGNOSIS", "PART_CHECK", "REPAIR", "TESTING", "DELIVERY"]

def generate_repair_dna(job: RepairJob) -> str:
    parts: List[str] = []
    
    # 1. Diagnosis token
    diag_wait = job.parts_waiting_hours
    if diag_wait > 8.0:
        parts.append("DIAG-LONG")
    else:
        parts.append("DIAG-SHORT")
        
    # 2. Part check token
    if not job.parts_required:
        parts.append("PART-NONE")
    elif job.parts_available:
        parts.append("PART-AVAIL")
    else:
        parts.append("PART-WAIT")
        
    # 3. Repair attempt token
    if job.repair_attempts > 1:
        parts.append("REPAIR-MULTI")
    else:
        parts.append("REPAIR-SINGLE")
        
    # 4. Testing token
    if job.rework or job.testing_attempts > 1:
        parts.append("TEST-RETRY")
    else:
        parts.append("TEST-PASS")
        
    # 5. Outcome token
    if job.delay:
        parts.append("DELIV-DELAYED")
    else:
        parts.append("DELIV-ONTIME")
        
    return " -> ".join(parts)

def calculate_pressure_map(job: RepairJob) -> Dict[str, Any]:
    """
    ServicePrint-X Analytical Pressure Score:
    Composite internal academic indicator measuring operational pressure accumulation across stages.
    """
    scores = {
        "RECEIVED": 10.0,
        "DIAGNOSIS": 15.0,
        "PART_CHECK": 15.0,
        "REPAIR": 20.0,
        "TESTING": 15.0,
        "DELIVERY": 10.0
    }
    
    # Diagnosis pressure
    if job.parts_waiting_hours > 4.0:
        scores["DIAGNOSIS"] += 25.0
    if job.estimated_completion_hours > 6.0:
        scores["DIAGNOSIS"] += 15.0
        
    # Part check pressure
    if job.parts_required and not job.parts_available:
        scores["PART_CHECK"] += 45.0
    elif job.parts_waiting_hours > 0:
        scores["PART_CHECK"] += min(35.0, job.parts_waiting_hours * 5.0)
        
    # Repair pressure
    if job.repair_attempts > 1:
        scores["REPAIR"] += 35.0
    if job.rework:
        scores["REPAIR"] += 25.0
        
    # Testing pressure
    if job.testing_attempts > 1:
        scores["TESTING"] += 35.0
    if job.rework:
        scores["TESTING"] += 20.0
        
    # Delivery pressure
    if job.delay:
        scores["DELIVERY"] += 40.0
        
    # Normalize to 0-100 range
    max_stage = max(scores, key=scores.get)
    overall_pressure = round(sum(scores.values()) / len(scores), 1)
    
    return {
        "job_id": job.job_id,
        "stage_pressure_scores": {k: round(v, 1) for k, v in scores.items()},
        "highest_pressure_stage": max_stage,
        "overall_pressure_score": overall_pressure,
        "explanation": {
            "WHAT": f"Stage {max_stage} experienced peak operational pressure ({round(scores[max_stage], 1)} pts).",
            "WHY": f"Driven by parts waiting ({job.parts_waiting_hours}h), repair attempts ({job.repair_attempts}), and testing retries ({job.testing_attempts}).",
            "HOW": "Calculated via composite weight scoring of time delays, attempt multipliers, and rework flags.",
            "LIMITATION": "ServicePrint-X internal analytical score; not a standardized industry safety metric."
        }
    }

def calculate_journey_stability(job: RepairJob) -> Dict[str, Any]:
    """
    Journey Stability Index (0 - 100):
    Estimates regularity of job trajectory relative to smooth single-pass repairs.
    """
    deductions = 0.0
    factors = []
    
    if job.parts_waiting_hours > 2.0:
        ded = min(30.0, job.parts_waiting_hours * 4.0)
        deductions += ded
        factors.append({"factor": "Parts Delay", "impact": f"-{round(ded, 1)} pts", "detail": f"Waited {job.parts_waiting_hours}h for parts"})
        
    if job.repair_attempts > 1:
        ded = (job.repair_attempts - 1) * 20.0
        deductions += ded
        factors.append({"factor": "Multiple Repair Attempts", "impact": f"-{round(ded, 1)} pts", "detail": f"{job.repair_attempts} attempts recorded"})
        
    if job.testing_attempts > 1:
        ded = (job.testing_attempts - 1) * 15.0
        deductions += ded
        factors.append({"factor": "Multiple Testing Retries", "impact": f"-{round(ded, 1)} pts", "detail": f"{job.testing_attempts} testing attempts recorded"})
        
    if job.rework:
        deductions += 25.0
        factors.append({"factor": "Rework Flagged", "impact": "-25.0 pts", "detail": "Post-testing rework required"})
        
    stability_score = max(0.0, round(100.0 - deductions, 1))
    
    if stability_score >= 80.0:
        cat = "STABLE"
    elif stability_score >= 50.0:
        cat = "MODERATELY_VARIABLE"
    else:
        cat = "HIGHLY_VARIABLE"
        
    return {
        "job_id": job.job_id,
        "stability_score": stability_score,
        "stability_category": cat,
        "contributing_factors": factors
    }

def calculate_journey_entropy(db: Session) -> Dict[str, Any]:
    """
    Repair Journey Entropy:
    Calculates transition probabilities between stages across all jobs to measure system sequence randomness.
    """
    jobs = db.query(RepairJob).all()
    if not jobs:
        return {
            "entropy_score": 0.0,
            "most_unpredictable_transitions": [],
            "common_transitions": []
        }
        
    transitions_count: Dict[str, Dict[str, int]] = {}
    
    for job in jobs:
        stages = ["RECEIVED", "DIAGNOSIS"]
        if job.parts_required and not job.parts_available:
            stages.append("PART_CHECK")
        stages.append("REPAIR")
        if job.rework or job.testing_attempts > 1:
            stages.append("REWORK_REPAIR")
        stages.append("TESTING")
        stages.append("DELIVERY")
        
        for i in range(len(stages) - 1):
            src, dst = stages[i], stages[i+1]
            if src not in transitions_count:
                transitions_count[src] = {}
            transitions_count[src][dst] = transitions_count[src].get(dst, 0) + 1

    # Compute Shannon Entropy
    total_transitions = 0
    entropy = 0.0
    transition_list = []
    
    for src, targets in transitions_count.items():
        src_total = sum(targets.values())
        total_transitions += src_total
        for dst, cnt in targets.items():
            prob = cnt / src_total
            if prob > 0:
                entropy -= prob * math.log2(prob)
            transition_list.append({
                "from_stage": src,
                "to_stage": dst,
                "count": cnt,
                "probability": round(prob, 3)
            })
            
    transition_list.sort(key=lambda x: x["count"], reverse=True)
    
    return {
        "entropy_score": round(entropy, 3),
        "common_transitions": transition_list[:5],
        "most_unpredictable_transitions": [t for t in transition_list if t["probability"] < 0.4][:5]
    }

def get_state_transition_map(db: Session) -> Dict[str, Any]:
    jobs = db.query(RepairJob).all()
    edges_dict = {}
    
    for job in jobs:
        stages = ["RECEIVED", "DIAGNOSIS"]
        if job.parts_required:
            stages.append("PART_CHECK")
        stages.append("REPAIR")
        if job.rework:
            stages.append("TESTING_FAILED")
            stages.append("REWORK")
        stages.append("TESTING")
        stages.append("DELIVERY")
        
        for i in range(len(stages) - 1):
            src, dst = stages[i], stages[i+1]
            key = f"{src}->{dst}"
            if key not in edges_dict:
                edges_dict[key] = {
                    "from_stage": src,
                    "to_stage": dst,
                    "count": 0,
                    "rework_count": 0,
                    "delay_count": 0
                }
            edges_dict[key]["count"] += 1
            if job.rework:
                edges_dict[key]["rework_count"] += 1
            if job.delay:
                edges_dict[key]["delay_count"] += 1
                
    edges = list(edges_dict.values())
    for e in edges:
        e["rework_rate"] = round((e["rework_count"] / e["count"]) * 100, 1)
        e["delay_rate"] = round((e["delay_count"] / e["count"]) * 100, 1)
        
    return {
        "nodes": STAGES_ORDER + ["TESTING_FAILED", "REWORK"],
        "edges": sorted(edges, key=lambda x: x["count"], reverse=True)
    }

def detect_bottleneck_chains(db: Session) -> List[Dict[str, Any]]:
    jobs = db.query(RepairJob).filter(RepairJob.delay == True).all()
    chains: Dict[str, Dict[str, Any]] = {}
    
    for j in jobs:
        chain_parts = []
        if j.parts_waiting_hours > 2.0:
            chain_parts.append("PART WAITING")
        if j.repair_attempts > 1:
            chain_parts.append("REPAIR DELAY")
        if j.testing_attempts > 1 or j.rework:
            chain_parts.append("TESTING DELAY")
        chain_parts.append("DELIVERY DELAY")
        
        chain_name = " -> ".join(chain_parts)
        if chain_name not in chains:
            chains[chain_name] = {"chain": chain_name, "count": 0, "total_completion_hours": 0.0, "rework_count": 0}
        chains[chain_name]["count"] += 1
        chains[chain_name]["total_completion_hours"] += j.actual_completion_hours
        if j.rework:
            chains[chain_name]["rework_count"] += 1
            
    result = []
    for c_name, data in chains.items():
        result.append({
            "chain": c_name,
            "occurrence_count": data["count"],
            "avg_completion_hours": round(data["total_completion_hours"] / data["count"], 1),
            "rework_rate": round((data["rework_count"] / data["count"]) * 100.0, 1)
        })
        
    return sorted(result, key=lambda x: x["occurrence_count"], reverse=True)

def analyze_journey_recovery(db: Session) -> Dict[str, Any]:
    all_problematic = db.query(RepairJob).filter(
        (RepairJob.parts_waiting_hours > 3.0) | (RepairJob.repair_attempts > 1) | (RepairJob.rework == True)
    ).all()
    
    recovered = [j for j in all_problematic if not j.delay]
    non_recovered = [j for j in all_problematic if j.delay]
    
    total = len(all_problematic)
    rec_count = len(recovered)
    
    return {
        "total_problematic_journeys": total,
        "recovered_count": rec_count,
        "non_recovered_count": len(non_recovered),
        "recovery_rate": round((rec_count / max(1, total)) * 100.0, 1),
        "avg_recovered_completion_hours": round(sum(j.actual_completion_hours for j in recovered) / max(1, rec_count), 1),
        "observation": "Observed historical recovery pattern based on on-time delivery despite initial delays/reworks."
    }
