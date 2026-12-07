import React, { useState, useEffect } from 'react';
import { Layers, Activity, TrendingUp } from 'lucide-react';
import { getClusters, getDriftAnalytics } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function JourneyClustersPage() {
  const [clusters, setClusters] = useState([]);
  const [drift, setDrift] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getClusters(), getDriftAnalytics()])
      .then(([cRes, dRes]) => {
        setClusters(cRes.data);
        setDrift(dRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Repair Journey Clusters & Operational Drift Detector</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Unsupervised KMeans clustering of complete repair trajectories and rolling-window operational drift monitoring.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '1.5rem' }}>
        {/* Journey Clusters */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Layers size={18} color="var(--primary)" />
              <span>Discovered Repair Journey Clusters</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {clusters.map((c) => (
              <div key={c.cluster_id} style={{
                padding: '1rem',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                borderRadius: 8,
                border: '1px solid var(--border-color)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <strong style={{ color: 'var(--primary)', fontSize: '0.95rem' }}>{c.cluster_name}</strong>
                  <span className="topbar-badge badge-synthetic">{c.job_count} Jobs</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{c.profile_summary}</div>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem' }}>
                  <div>Avg Comp: <strong>{c.avg_completion_hours}h</strong></div>
                  <div>Delay Rate: <strong>{c.delay_rate}%</strong></div>
                  <div>Rework Rate: <strong>{c.rework_rate}%</strong></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Operational Drift Detector */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <TrendingUp size={18} color="var(--info)" />
              <span>Operational Drift Monitor (Rolling Window vs Baseline)</span>
            </div>
            <span className="topbar-badge" style={{
              backgroundColor: drift?.overall_drift_status === 'NORMAL' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
              color: drift?.overall_drift_status === 'NORMAL' ? 'var(--success)' : 'var(--warning)'
            }}>
              Status: {drift?.overall_drift_status || 'NORMAL'}
            </span>
          </div>

          <table className="data-table" style={{ fontSize: '0.8rem' }}>
            <thead>
              <tr>
                <th>Operational Metric</th>
                <th>Baseline</th>
                <th>Recent Window</th>
                <th>Shift %</th>
                <th>Drift Status</th>
              </tr>
            </thead>
            <tbody>
              {drift?.drift_records?.map((d, idx) => (
                <tr key={idx}>
                  <td style={{ fontWeight: 600 }}>{d.metric_name}</td>
                  <td>{d.baseline_value}</td>
                  <td>{d.recent_value}</td>
                  <td style={{ color: Math.abs(d.percentage_change) > 15 ? 'var(--warning)' : 'var(--text-primary)' }}>
                    {d.percentage_change > 0 ? `+${d.percentage_change}%` : `${d.percentage_change}%`}
                  </td>
                  <td>
                    <span className="topbar-badge" style={{
                      backgroundColor: d.drift_status === 'NORMAL' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: d.drift_status === 'NORMAL' ? 'var(--success)' : 'var(--warning)',
                      fontSize: '0.7rem'
                    }}>
                      {d.drift_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "KMeans Journey Pattern Clustering & Operational Drift Detector.",
        WHY: "Groups similar overall repair trajectories and detects when recent shop performance shifts from historical baselines.",
        HOW: "Computed by unsupervised KMeans feature partitioning and rolling-window statistical mean comparisons.",
        LIMITATION: "Drift status indicates temporal statistical shifts; does not isolate specific root causes."
      }} />
    </div>
  );
}
