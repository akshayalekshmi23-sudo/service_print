import pytest

def test_list_and_get_jobs(client):
    response = client.get("/api/jobs")
    assert response.status_code == 200
    jobs = response.json()
    assert isinstance(jobs, list)
    assert len(jobs) > 0
    
    first_job_id = jobs[0]["job_id"]
    get_res = client.get(f"/api/jobs/{first_job_id}")
    assert get_res.status_code == 200
    assert get_res.json()["job_id"] == first_job_id

def test_digital_twin_endpoint(client):
    jobs_res = client.get("/api/jobs")
    job_id = jobs_res.json()[0]["job_id"]
    
    twin_res = client.get(f"/api/jobs/{job_id}/digital-twin")
    assert twin_res.status_code == 200
    twin = twin_res.json()
    assert "dna_sequence" in twin
    assert "pressure_scores" in twin
    assert "stability_score" in twin
