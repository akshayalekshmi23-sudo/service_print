import pandas as pd
import numpy as np
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models import RepairJob
from app.services.journey_service import generate_repair_dna

def find_similar_jobs(db: Session, target_job: RepairJob, top_k: int = 5) -> List[Dict[str, Any]]:
    all_jobs = db.query(RepairJob).filter(RepairJob.job_id != target_job.job_id).all()
    if not all_jobs:
        return []
        
    target_dna = generate_repair_dna(target_job)
    target_vec = np.array([
        1.0 if target_job.parts_required else 0.0,
        1.0 if target_job.parts_available else 0.0,
        float(target_job.parts_waiting_hours),
        float(target_job.repair_attempts),
        float(target_job.testing_attempts),
        float(target_job.estimated_completion_hours)
    ])
    
    similarities = []
    
    for job in all_jobs:
        job_dna = generate_repair_dna(job)
        
        # DNA String Similarity
        dna_match_score = 0.0
        t_tokens = set(target_dna.split(" -> "))
        j_tokens = set(job_dna.split(" -> "))
        if t_tokens and j_tokens:
            jaccard = len(t_tokens.intersection(j_tokens)) / len(t_tokens.union(j_tokens))
            dna_match_score = jaccard * 50.0
            
        # Vector Distance Similarity
        job_vec = np.array([
            1.0 if job.parts_required else 0.0,
            1.0 if job.parts_available else 0.0,
            float(job.parts_waiting_hours),
            float(job.repair_attempts),
            float(job.testing_attempts),
            float(job.estimated_completion_hours)
        ])
        
        dist = np.linalg.norm(target_vec - job_vec)
        vec_score = max(0.0, 50.0 - dist * 3.0)
        
        # Category bonus
        cat_bonus = 10.0 if job.service_category == target_job.service_category else 0.0
        
        total_similarity = round(min(99.0, max(10.0, dna_match_score + vec_score + cat_bonus)), 1)
        
        similarities.append({
            "job_id": job.job_id,
            "service_category": job.service_category,
            "device_type": job.device_type,
            "problem_category": job.problem_category,
            "dna_sequence": job_dna,
            "similarity_percentage": total_similarity,
            "actual_completion_hours": job.actual_completion_hours,
            "delay": job.delay,
            "rework": job.rework,
            "final_status": job.final_status
        })
        
    similarities.sort(key=lambda x: x["similarity_percentage"], reverse=True)
    return similarities[:top_k]
