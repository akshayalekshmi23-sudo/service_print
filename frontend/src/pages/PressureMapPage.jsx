import React, { useState, useEffect } from 'react';
import { Activity, GitBranch, AlertCircle, ArrowRight } from 'lucide-react';
import { getJobs, getPressureMap, getTransitions, getEntropy } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function PressureMapPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [pressureMap, setPressureMap] = useState(null);
  const [transitions, setTransitions] = useState(null);
  const [entropy, setEntropy] = useState(null);

  useEffect(() => {
    getJobs().then((res) => {
      setJobs(res.data);
      if (res.data.length > 0) setSelectedJobId(res.data[0].job_id);
    });
    getTransitions().then((res) => setTransitions(res.data));
    getEntropy().then((res) => setEntropy(res.data));
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    getPressureMap(selectedJobId).then((res) => setPressureMap(res.data));
  }, [selectedJobId]);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Repair Journey Pressure Map & State Transition Graph</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Internal composite academic indicator measuring stage pressure accumulation and directed state transition probabilities.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        {/* Pressure Map */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={18} color="var(--primary)" />
              <span>Job Pressure Accumulation Map</span>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <select
              className="form-control"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              {jobs.map((j) => (
                <option key={j.job_id} value={j.job_id}>{j.job_id} ({j.service_category})</option>
              ))}
            </select>
          </div>

          {pressureMap && (
            <div>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1rem' }}>
                Overall Pressure Score: {pressureMap.overall_pressure_score} / 100
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {Object.entries(pressureMap.stage_pressure_scores || {}).map(([stage, score]) => (
                  <div key={stage}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.2rem' }}>
                      <span>{stage}</span>
                      <strong>{score} pts</strong>
                    </div>
                    <div style={{ width: '100%', height: 8, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        width: `${Math.min(100, score)}%`,
                        height: '100%',
                        backgroundColor: score > 50 ? 'var(--danger)' : (score > 30 ? 'var(--warning)' : 'var(--primary)')
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Transition Map & Entropy */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <GitBranch size={18} color="var(--info)" />
              <span>Directed State Transition Frequencies</span>
            </div>
            {entropy && (
              <span className="topbar-badge badge-synthetic">
                Journey Entropy: {entropy.entropy_score}
              </span>
            )}
          </div>

          <div style={{ maxHeight: 350, overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Transition Route</th>
                  <th>Occurrences</th>
                  <th>Rework Rate</th>
                  <th>Delay Rate</th>
                </tr>
              </thead>
              <tbody>
                {transitions?.edges?.map((edge, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{edge.from_stage} &rarr; {edge.to_stage}</td>
                    <td>{edge.count}</td>
                    <td style={{ color: edge.rework_rate > 20 ? 'var(--danger)' : 'var(--text-primary)' }}>{edge.rework_rate}%</td>
                    <td style={{ color: edge.delay_rate > 20 ? 'var(--warning)' : 'var(--text-primary)' }}>{edge.delay_rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "ServicePrint-X Analytical Pressure Map and Directed Transition Graph.",
        WHY: "Identifies operational bottlenecks and sequence transitions where delays or reworks accumulate.",
        HOW: "Calculated via weight scoring of time delays, attempt multipliers, and transition probability entropy.",
        LIMITATION: "ServicePrint-X internal analytical score; not a standardized industry safety metric."
      }} />
    </div>
  );
}
