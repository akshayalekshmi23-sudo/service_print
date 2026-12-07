import pytest

def test_ml_train_and_predict(client):
    # 1. Train models
    train_res = client.post("/api/ml/train", json={"model_type": "ALL", "dataset_source": "ALL"})
    assert train_res.status_code == 200
    assert train_res.json()["status"] == "SUCCESS"
    
    # 2. Predict endpoint
    pred_res = client.post("/api/ml/predict", json={
        "service_category": "Mobile Phone Repair",
        "device_type": "Smartphone",
        "problem_category": "Screen Damage",
        "priority": "High",
        "parts_required": True,
        "parts_available": False,
        "parts_waiting_hours": 6.0,
        "repair_attempts": 2,
        "testing_attempts": 1,
        "estimated_completion_hours": 4.0,
        "checkpoint_stage": "REPAIR"
    })
    assert pred_res.status_code == 200, f"Predict failed: {pred_res.json()}"
    pred = pred_res.json()
    assert "predicted_delay" in pred
    assert "predicted_completion_hours" in pred
    assert "rework_risk_category" in pred
    assert "prediction_id" in pred
