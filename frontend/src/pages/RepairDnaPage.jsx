import React, { useState, useEffect } from 'react';
import { Dna, Search, ArrowRight, ShieldCheck } from 'lucide-react';
import { getJobs, getSimilarJobs } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function RepairDnaPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getJobs()
      .then((res) => {
        setJobs(res.data);
        if (res.data.length > 0) setSelectedJobId(res.data[0].job_id);
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    setLoading(true);
    getSimilarJobs(selectedJobId, 5)
      .then((res) => setSimilar(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedJobId]);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Repair DNA & Historical Similarity Search</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Normalized Repair DNA sequence encoding and nearest-neighbor similarity search across historical repair records.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Target Repair Job:</label>
        <select
          className="form-control"
          style={{ width: 280 }}
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
        >
          {jobs.map((j) => (
            <option key={j.job_id} value={j.job_id}>
              {j.job_id} ({j.service_category})
            </option>
          ))}
        </select>
      </div>

      {/* Similar Jobs List */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Search size={18} color="var(--primary)" />
            <span>Top 5 Historically Similar Repair Jobs</span>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Job ID</th>
              <th>Category & Problem</th>
              <th>DNA Sequence</th>
              <th>Similarity Match</th>
              <th>Actual Completion</th>
              <th>Rework Flag</th>
              <th>Final Outcome</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>Searching similar jobs...</td></tr>
            ) : similar.map((item) => (
              <tr key={item.job_id}>
                <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--primary)' }}>{item.job_id}</td>
                <td>
                  <strong>{item.device_type}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.problem_category}</div>
                </td>
                <td><div className="dna-sequence" style={{ fontSize: '0.75rem' }}>{item.dna_sequence}</div></td>
                <td>
                  <strong style={{ color: 'var(--success)' }}>{item.similarity_percentage}% Match</strong>
                </td>
                <td>{item.actual_completion_hours}h</td>
                <td>{item.rework ? 'YES' : 'NO'}</td>
                <td>{item.final_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "Repair DNA encoding and historical similarity search module.",
        WHY: "Helps technicians predict outcomes by comparing current jobs against historically similar repair journeys.",
        HOW: "Computed via Jaccard distance over DNA token strings combined with normalized feature vector distance.",
        LIMITATION: "Observed historical association; does not claim exact causal physical similarity."
      }} />
    </div>
  );
}
