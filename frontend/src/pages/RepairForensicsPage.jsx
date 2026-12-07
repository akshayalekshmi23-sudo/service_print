import React, { useState, useEffect } from 'react';
import { Search, BarChart3, HelpCircle } from 'lucide-react';
import { getJobs, getPressureMap } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function RepairForensicsPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [pressure, setPressure] = useState(null);

  useEffect(() => {
    getJobs().then((res) => {
      setJobs(res.data);
      if (res.data.length > 0) setSelectedJobId(res.data[0].job_id);
    });
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    getPressureMap(selectedJobId).then((res) => setPressure(res.data));
  }, [selectedJobId]);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Repair Forensics</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Model-based contributing factor estimates for operational delays and rework events.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Select Job for Forensics Audit:</label>
        <select
          className="form-control"
          style={{ width: 280 }}
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
        >
          {jobs.map((j) => (
            <option key={j.job_id} value={j.job_id}>{j.job_id} ({j.problem_category})</option>
          ))}
        </select>
      </div>

      {pressure && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <BarChart3 size={18} color="var(--primary)" />
              <span>Model-Based Contribution Estimate: {selectedJobId}</span>
            </div>
            <span className="topbar-badge badge-synthetic">
              Highest Pressure Stage: {pressure.highest_pressure_stage}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            {Object.entries(pressure.stage_pressure_scores || {}).map(([stage, score]) => (
              <div key={stage} style={{ padding: '0.75rem', backgroundColor: 'rgba(255, 255, 255, 0.02)', borderRadius: 6, border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <strong style={{ fontSize: '0.9rem' }}>{stage} STAGE CONTRIBUTION</strong>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{score} pts</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Evaluated relative weight based on stage wait time and attempt multipliers.
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ExplanationDrawer explanation={{
        WHAT: "Repair Forensics contributing factor decomposition.",
        WHY: "Helps pinpoint operational stages that accumulated highest friction.",
        HOW: "Model-based contribution estimates computed from normalized feature weights.",
        LIMITATION: "Model-based contribution estimate — does NOT prove direct physical causation."
      }} />
    </div>
  );
}
