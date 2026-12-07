import React, { useState, useEffect } from 'react';
import { AlertTriangle, HelpCircle, Layers } from 'lucide-react';
import { getAnomalies } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function AnomalyRadarPage() {
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnomalies()
      .then((res) => setAnomalies(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Journey Anomaly Radar & Missing Stage Detector</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Unsupervised Isolation Forest multi-variable outlier detection and data-quality missing stage detection.
        </p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <AlertTriangle size={18} color="var(--danger)" />
            <span>Detected Journey Anomalies ({anomalies.length} Flagged)</span>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Job ID</th>
              <th>Anomaly Category</th>
              <th>Anomaly Outlier Score</th>
              <th>Explanation & Findings</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>Running Isolation Forest radar scan...</td></tr>
            ) : anomalies.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem' }}>No statistical anomalies detected in current dataset.</td></tr>
            ) : (
              anomalies.map((item, idx) => (
                <tr key={idx}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--primary)' }}>{item.job_id}</td>
                  <td>
                    <span className="topbar-badge" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)', color: 'var(--danger)' }}>
                      {item.anomaly_type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--danger)' }}>{item.anomaly_score}</td>
                  <td>{item.explanation}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "Isolation Forest unsupervised anomaly radar and missing stage detector.",
        WHY: "Detects multi-variable temporal outliers, extreme waiting times, or incomplete sequence logs.",
        HOW: "Computed by isolating observations using random partition splits in feature space.",
        LIMITATION: "Data quality indicator — does not prove fraud or malicious activity."
      }} />
    </div>
  );
}
