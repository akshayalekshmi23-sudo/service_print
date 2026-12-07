import React, { useState, useEffect } from 'react';
import { BarChart3, Wrench, AlertTriangle } from 'lucide-react';
import { getReworkAnalytics, getFingerprint } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function FingerprintsPage() {
  const [reworkFps, setReworkFps] = useState([]);
  const [fingerprint, setFingerprint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getReworkAnalytics(), getFingerprint()])
      .then(([rwRes, fpRes]) => {
        setReworkFps(rwRes.data);
        setFingerprint(fpRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Rework & Service Center Fingerprints</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Pattern mining discovering problem categories and operational attributes associated with historical rework.
        </p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <BarChart3 size={18} color="var(--primary)" />
            <span>Problem Category Rework Fingerprint Matrix</span>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Problem Category</th>
              <th>Historical Jobs</th>
              <th>Reworked Jobs</th>
              <th>Observed Rework Rate</th>
              <th>Avg Parts Waiting</th>
              <th>Avg Repair Attempts</th>
              <th>Interpretation Label</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>Mining rework fingerprints...</td></tr>
            ) : reworkFps.map((fp, idx) => (
              <tr key={idx}>
                <td style={{ fontWeight: 600 }}>{fp.problem_category}</td>
                <td>{fp.historical_jobs_count}</td>
                <td>{fp.reworked_jobs_count}</td>
                <td>
                  <strong style={{ color: fp.observed_rework_rate > 20 ? 'var(--danger)' : 'var(--text-primary)' }}>
                    {fp.observed_rework_rate}%
                  </strong>
                </td>
                <td>{fp.avg_parts_waiting_hours}h</td>
                <td>{fp.avg_repair_attempts}</td>
                <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{fp.label}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "Rework Fingerprint pattern miner.",
        WHY: "Identifies recurring problem categories that historically exhibit higher rework rates.",
        HOW: "Computed by grouping historical jobs and aggregating rework occurrence frequencies.",
        LIMITATION: "Observed/model-based association — NOT proven physical cause."
      }} />
    </div>
  );
}
