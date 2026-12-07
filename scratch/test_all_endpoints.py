import sys
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path("backend").resolve()
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.services.data_service import seed_demo_dataset_if_empty

def run_tests():
    db = SessionLocal()
    seed_demo_dataset_if_empty(db)
    db.close()

    client = TestClient(app)
    results = {}
    errors = []

    def check(name, resp, expected_status=200):
        if resp.status_code == expected_status:
            results[name] = "PASSED"
            print(f"[PASS] {name}")
            try:
                return resp.json()
            except Exception:
                return resp.text
        else:
            results[name] = f"FAILED ({resp.status_code})"
            err_msg = f"{name} failed with status {resp.status_code}: {resp.text}"
            errors.append(err_msg)
            print(f"[FAIL] {err_msg}")
            return None

    # 1. Health & Root
    check("Root Endpoint", client.get("/"))
    check("Health Check", client.get("/api/health"))

    # 2. Jobs
    jobs = check("List Jobs", client.get("/api/jobs"))
    if jobs and len(jobs) > 0:
        first_job_id = jobs[0]["job_id"]
        check("Get Job By ID", client.get(f"/api/jobs/{first_job_id}"))
        check("Get Job Journey Timeline", client.get(f"/api/jobs/{first_job_id}/journey"))
        check("Get Job Digital Twin", client.get(f"/api/jobs/{first_job_id}/digital-twin"))
        check("Get Similar Jobs", client.get(f"/api/jobs/{first_job_id}/similar"))
        check("Get Job Versions", client.get(f"/api/jobs/{first_job_id}/versions"))
    else:
        errors.append("No jobs returned by list endpoint")

    # Create & Update Test Job
    test_job_data = {
        "job_id": "TEST-JOB-999",
        "date": "2026-08-29",
        "service_category": "Mobile Phone Repair",
        "device_type": "Smartphone Test",
        "problem_category": "Screen Damage",
        "priority": "High",
        "estimated_completion_hours": 3.0
    }
    create_res = check("Create Job", client.post("/api/jobs", json=test_job_data))
    if create_res:
        update_res = check("Update Job", client.put("/api/jobs/TEST-JOB-999", json={"priority": "Critical", "change_reason": "Escalated"}))
        check("Delete Job", client.delete("/api/jobs/TEST-JOB-999"))

    # 3. Journey Intelligence
    if jobs and len(jobs) > 0:
        j_id = jobs[0]["job_id"]
        check("Get Pressure Map", client.get(f"/api/journey/pressure-map/{j_id}"))
        check("Get Journey Stability", client.get(f"/api/journey/stability/{j_id}"))
    check("Get Journey Entropy", client.get("/api/journey/entropy"))
    check("Get Journey Transitions", client.get("/api/journey/transitions"))
    check("Get Bottleneck Chains", client.get("/api/journey/bottleneck-chains"))
    check("Get Journey Recovery", client.get("/api/journey/recovery"))

    # 4. Analytics
    check("Analytics Overview", client.get("/api/analytics/overview"))
    check("Analytics Fingerprint", client.get("/api/analytics/fingerprint"))
    check("Rework Analytics", client.get("/api/analytics/rework"))
    check("Delay Analytics", client.get("/api/analytics/delays"))
    check("Drift Analytics", client.get("/api/analytics/drift"))
    check("Journey Clusters", client.get("/api/analytics/clusters"))
    check("Health History", client.get("/api/analytics/health-history"))
    check("Anomaly Detection Radar", client.get("/api/analytics/anomalies"))
    check("Analytical Insights", client.get("/api/analytics/insights"))

    # 5. Machine Learning
    check("ML Status", client.get("/api/ml/status"))
    train_res = check("Train ML Models", client.post("/api/ml/train", json={"model_type": "ALL", "dataset_source": "ALL"}))
    check("ML Evaluation", client.get("/api/ml/evaluation"))

    pred_payload = {
        "service_category": "Mobile Phone Repair",
        "device_type": "Smartphone",
        "problem_category": "Screen Damage",
        "priority": "High",
        "parts_required": True,
        "parts_available": False,
        "parts_waiting_hours": 5.0,
        "repair_attempts": 2,
        "testing_attempts": 1,
        "estimated_completion_hours": 4.0,
        "checkpoint_stage": "REPAIR"
    }
    pred_res = check("Predict Job ML", client.post("/api/ml/predict", json=pred_payload))
    if pred_res and "prediction_id" in pred_res:
        p_id = pred_res["prediction_id"]
        check("Prediction Lineage", client.get(f"/api/ml/lineage/{p_id}"))

    if jobs and len(jobs) > 0:
        j_id = jobs[0]["job_id"]
        check("Early Warning Checkpoints", client.get(f"/api/ml/checkpoints/{j_id}"))
        
        # Test Digital Twin AGAIN now that job has predictions stored
        check("Digital Twin with Predictions", client.get(f"/api/jobs/{j_id}/digital-twin"))

    check("Model Comparison", client.get("/api/ml/model-comparison"))

    # 6. Simulation
    if jobs and len(jobs) > 0:
        j_id = jobs[0]["job_id"]
        sim_payload = {
            "job_id": j_id,
            "scenario_name": "Expedite Parts Scenario",
            "modified_parts_waiting_hours": 1.0,
            "modified_repair_attempts": 1
        }
        sim_res = check("Run Simulation", client.post("/api/simulation", json=sim_payload))
        check("Simulation History", client.get("/api/simulation/history"))
        
        compare_payload = [
            {"scenario_name": "Scenario A", "modified_params": {"parts_waiting_hours": 0.5}},
            {"scenario_name": "Scenario B", "modified_params": {"parts_waiting_hours": 8.0}}
        ]
        check("Compare Scenarios", client.post(f"/api/simulation/compare?job_id={j_id}", json=compare_payload))

    # 7. Dataset Management
    check("Dataset Maturity", client.get("/api/dataset/maturity"))
    check("Dataset Template Download", client.get("/api/dataset/template"))

    # Import test CSV
    csv_content = """Job_ID,Date,Service_Category,Device_Type,Problem_Category,Priority,Estimated_Completion_Hours,Parts_Required,Parts_Available,Parts_Waiting_Hours,Repair_Attempts,Testing_Attempts,Rework,Delay,Delay_Reason,Final_Status
JOB-IMPORT-001,2026-08-29,Laptop & Computer Repair,Laptop,Battery Failure,Medium,3.5,True,True,0.0,1,1,False,False,None,Completed
"""
    check("Import Dataset CSV", client.post("/api/dataset/import", json={"csv_content": csv_content, "dataset_source": "REAL_WORLD_USER_COLLECTED"}))

    # 8. Audit Trail
    check("Audit Trail", client.get("/api/audit"))

    print("\n================ SUMMARY ================")
    print(f"Total Tests Run: {len(results)}")
    print(f"Passed: {sum(1 for status in results.values() if status == 'PASSED')}")
    print(f"Failed: {len(errors)}")

    if errors:
        print("\nERRORS DETECTED:")
        for err in errors:
            print(f" - {err}")
    else:
        print("\nALL BACKEND API TESTS PASSED PERFECTLY!")

if __name__ == "__main__":
    run_tests()
