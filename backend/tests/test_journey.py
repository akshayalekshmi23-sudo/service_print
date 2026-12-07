import pytest

def test_journey_endpoints(client):
    jobs_res = client.get("/api/jobs")
    job_id = jobs_res.json()[0]["job_id"]
    
    pm_res = client.get(f"/api/journey/pressure-map/{job_id}")
    assert pm_res.status_code == 200
    assert "overall_pressure_score" in pm_res.json()
    
    st_res = client.get(f"/api/journey/stability/{job_id}")
    assert st_res.status_code == 200
    assert "stability_score" in st_res.json()
    
    ent_res = client.get("/api/journey/entropy")
    assert ent_res.status_code == 200
    assert "entropy_score" in ent_res.json()
    
    trans_res = client.get("/api/journey/transitions")
    assert trans_res.status_code == 200
    assert "edges" in trans_res.json()
