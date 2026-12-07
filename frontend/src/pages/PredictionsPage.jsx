import React, { useState } from 'react';
import { Zap, ShieldCheck, Clock, AlertTriangle, Layers } from 'lucide-react';
import { predictML } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function PredictionsPage() {
  const [form, setForm] = useState({
    service_category: 'Mobile Phone Repair',
    device_type: 'Smartphone',
    problem_category: 'Screen Damage',
    priority: 'Medium',
    parts_required: true,
    parts_available: false,
    parts_waiting_hours: 6.0,
    repair_attempts: 2,
    testing_attempts: 1,
    estimated_completion_hours: 4.0,
    checkpoint_stage: 'REPAIR'
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    predictML(form)
      .then((res) => setPrediction(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Delay & Rework Risk Predictions</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Uncertainty-aware machine learning inference with Early Journey Warning checkpoints to prevent data leakage.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Prediction Form */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Zap size={18} color="var(--primary)" />
              <span>Predictive Inference Input</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Early Warning Checkpoint Stage:</label>
              <select
                className="form-control"
                value={form.checkpoint_stage}
                onChange={(e) => setForm({ ...form, checkpoint_stage: e.target.value })}
              >
                <option value="RECEIVED">CHECKPOINT 1: After Receiving</option>
                <option value="DIAGNOSIS">CHECKPOINT 2: After Diagnosis</option>
                <option value="PART_CHECK">CHECKPOINT 3: After Part Check</option>
                <option value="REPAIR">CHECKPOINT 4: After Repair</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Service Category:</label>
                <select className="form-control" value={form.service_category} onChange={(e) => setForm({ ...form, service_category: e.target.value })}>
                  <option value="Mobile Phone Repair">Mobile Phone Repair</option>
                  <option value="Laptop & Computer Repair">Laptop & Computer Repair</option>
                  <option value="Printer & Office Repair">Printer & Office Repair</option>
                  <option value="Small Electronics Repair">Small Electronics Repair</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Priority:</label>
                <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Parts Waiting Hours:</label>
                <input type="number" step="0.5" className="form-control" value={form.parts_waiting_hours} onChange={(e) => setForm({ ...form, parts_waiting_hours: parseFloat(e.target.value) || 0 })} />
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Repair Attempts:</label>
                <input type="number" min="1" max="5" className="form-control" value={form.repair_attempts} onChange={(e) => setForm({ ...form, repair_attempts: parseInt(e.target.value) || 1 })} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              {loading ? 'Running ML Inference...' : 'Generate AI Prediction'}
            </button>
          </form>
        </div>

        {/* Prediction Results */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <ShieldCheck size={18} color="var(--success)" />
              <span>Inference Output & Confidence Band</span>
            </div>
          </div>

          {!prediction ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Configure parameters and click "Generate AI Prediction".
            </div>
          ) : (
            <div>
              <div className="stat-grid" style={{ marginBottom: '1rem' }}>
                <div className="stat-card">
                  <div className="stat-label">Delay Prediction</div>
                  <div className="stat-value" style={{ color: prediction.predicted_delay ? 'var(--warning)' : 'var(--success)' }}>
                    {prediction.predicted_delay ? 'DELAY RISK' : 'ON-TIME'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Probability: {Math.round(prediction.delay_probability * 100)}%
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Predicted Completion</div>
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>
                    {prediction.predicted_completion_hours} hrs
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Band: {prediction.confidence_info?.confidence_band}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Rework Risk Category</div>
                  <div className="stat-value" style={{
                    color: prediction.rework_risk_category === 'HIGH' ? 'var(--danger)' : (prediction.rework_risk_category === 'MEDIUM' ? 'var(--warning)' : 'var(--success)')
                  }}>
                    {prediction.rework_risk_category}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    Prob: {Math.round(prediction.rework_probability * 100)}%
                  </div>
                </div>
              </div>

              {/* Feature Contributions */}
              <div style={{ marginTop: '1rem' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>Feature Contribution Estimate</div>
                {Object.entries(prediction.feature_contributions || {}).map(([feat, val]) => (
                  <div key={feat} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '0.3rem 0', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <span>{feat}</span>
                    <strong style={{ color: 'var(--primary)' }}>+{Math.round(val * 100)}%</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ExplanationDrawer explanation={prediction?.explanation || {
        WHAT: "AI Delay, Completion Time, and Rework Risk Prediction.",
        WHY: "Provides early risk warnings using trained ML classification and regression pipelines.",
        HOW: "Evaluated through scikit-learn ensemble models with Early Warning checkpoint feature masking.",
        LIMITATION: "Predictions reflect analytical models; not guaranteed real-world physical outcomes."
      }} />
    </div>
  );
}
