import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Cpu, ArrowRight, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { getJobs, runSimulation, getSimulationHistory } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function InterventionLabPage() {
  const [searchParams] = useSearchParams();
  const initialJobId = searchParams.get('jobId') || '';

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [scenarioName, setScenarioName] = useState('Expedited Parts & Senior Tech Intervention');
  const [partsWaitingHours, setPartsWaitingHours] = useState(1.0);
  const [repairAttempts, setRepairAttempts] = useState(1);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getJobs().then((res) => {
      setJobs(res.data);
      if (!selectedJobId && res.data.length > 0) {
        setSelectedJobId(res.data[0].job_id);
      }
    });
    getSimulationHistory().then((res) => setHistory(res.data));
  }, []);

  const handleRunSimulation = (e) => {
    e.preventDefault();
    if (!selectedJobId) return;
    setLoading(true);

    runSimulation({
      job_id: selectedJobId,
      scenario_name: scenarioName,
      modified_parts_waiting_hours: partsWaitingHours,
      modified_repair_attempts: repairAttempts
    })
      .then((res) => {
        setResult(res.data);
        getSimulationHistory().then((hRes) => setHistory(hRes.data));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>What-If Intervention Lab & Scenario Boundary Check</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Simulate hypothetical operational interventions, test counterfactual scenarios, and evaluate extrapolation boundaries.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Scenario Controls */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Cpu size={18} color="var(--primary)" />
              <span>Counterfactual Intervention Setup</span>
            </div>
          </div>

          <form onSubmit={handleRunSimulation} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Target Repair Job:</label>
              <select
                className="form-control"
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
              >
                {jobs.map((j) => (
                  <option key={j.job_id} value={j.job_id}>
                    {j.job_id} ({j.device_type} - {j.problem_category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Scenario Name:</label>
              <input
                type="text"
                className="form-control"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
              />
            </div>

            <div style={{ padding: '1rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--primary)' }}>
                Modifiable Intervention Parameters:
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                  <span>Simulated Parts Waiting Hours:</span>
                  <strong>{partsWaitingHours} hrs</strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  step="0.5"
                  style={{ width: '100%' }}
                  value={partsWaitingHours}
                  onChange={(e) => setPartsWaitingHours(parseFloat(e.target.value))}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.3rem' }}>
                  <span>Simulated Repair Attempts:</span>
                  <strong>{repairAttempts} attempt(s)</strong>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  style={{ width: '100%' }}
                  value={repairAttempts}
                  onChange={(e) => setRepairAttempts(parseInt(e.target.value))}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              {loading ? 'Running Counterfactual Simulation...' : 'Execute What-If Simulation'}
            </button>
          </form>
        </div>

        {/* Results Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <RefreshCw size={18} color="var(--info)" />
              <span>Simulation Results & Trade-Off Analysis</span>
            </div>
          </div>

          {!result ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              Select parameters and click "Execute What-If Simulation".
            </div>
          ) : (
            <div>
              {/* Boundary Check Badge */}
              <div style={{ marginBottom: '1rem' }}>
                {result.boundary_status === 'IN_DISTRIBUTION' ? (
                  <span className="topbar-badge badge-realworld">
                    <CheckCircle size={14} /> IN-DISTRIBUTION SCENARIO
                  </span>
                ) : (
                  <span className="topbar-badge badge-synthetic" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                    <AlertTriangle size={14} /> {result.boundary_warning || 'EXTRAPOLATION WARNING'}
                  </span>
                )}
              </div>

              {/* Comparison Stats */}
              <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div className="stat-card">
                  <div className="stat-label">Original Predicted Comp</div>
                  <div className="stat-value">{result.original_predicted_completion} hrs</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Delay Prob: {Math.round(result.original_delay_probability * 100)}%
                  </div>
                </div>

                <div className="stat-card" style={{ borderLeft: '3px solid var(--primary)' }}>
                  <div className="stat-label">Simulated Predicted Comp</div>
                  <div className="stat-value" style={{ color: 'var(--primary)' }}>
                    {result.simulated_predicted_completion} hrs
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Delay Prob: {Math.round(result.simulated_delay_probability * 100)}%
                  </div>
                </div>
              </div>

              {/* Difference Highlight */}
              <div style={{
                padding: '1rem',
                backgroundColor: result.completion_difference <= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                borderRadius: 8,
                border: `1px solid ${result.completion_difference <= 0 ? 'var(--success)' : 'var(--danger)'}`,
                marginBottom: '1rem'
              }}>
                <strong style={{ color: result.completion_difference <= 0 ? 'var(--success)' : 'var(--danger)' }}>
                  Simulated Difference: {result.completion_difference} hours | {Math.round(result.delay_prob_difference * 100)}% Delay Risk Change
                </strong>
              </div>

              {/* Recommendations */}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>Intervention Recommendations</div>
                {result.recommendations?.map((rec, idx) => (
                  <div key={idx} style={{ fontSize: '0.8rem', padding: '0.4rem 0', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                    <strong style={{ color: 'var(--primary)' }}>{rec.action}: </strong>
                    <span>{rec.simulated_impact}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ExplanationDrawer explanation={result?.explanation || {
        WHAT: "ServicePrint-X What-If Intervention Lab.",
        WHY: "Tests hypothetical changes to parts waiting or repair attempts before committing operational resources.",
        HOW: "Re-evaluates trained scikit-learn regression/classification models on modified feature inputs.",
        LIMITATION: "Model simulation — not a guaranteed real-world outcome. Does not prove exact physical causality."
      }} />
    </div>
  );
}
