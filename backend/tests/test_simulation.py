import pytest

def test_what_if_simulation(client):
    jobs_res = client.get("/api/jobs")
    job_id = jobs_res.json()[0]["job_id"]
    
    sim_res = client.post("/api/simulation", json={
        "job_id": job_id,
        "scenario_name": "Test Expedited Parts",
        "modified_parts_waiting_hours": 1.0,
        "modified_repair_attempts": 1
    })
    assert sim_res.status_code == 200
    sim = sim_res.json()
    assert "original_predicted_completion" in sim
    assert "simulated_predicted_completion" in sim
    assert "boundary_status" in sim
