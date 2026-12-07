import React, { useState, useEffect } from 'react';
import { PlayCircle, Clock, CheckCircle, ArrowRight } from 'lucide-react';
import { getJobs, getJobJourney } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function JourneyReplayPage() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getJobs()
      .then((res) => {
        setJobs(res.data);
        if (res.data.length > 0) {
          setSelectedJobId(res.data[0].job_id);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    setLoading(true);
    getJobJourney(selectedJobId)
      .then((res) => setJourney(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedJobId]);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Repair Journey Replay</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Interactive visual timeline showing every sequential milestone from job registration to final delivery.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Select Repair Job for Replay:</label>
        <select
          className="form-control"
          style={{ width: 280 }}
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

      {journey && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <PlayCircle size={18} color="var(--primary)" />
              <span>Timeline Journey Replay for {journey.job_id}</span>
            </div>
            <div className="dna-sequence" style={{ fontSize: '0.8rem' }}>{journey.dna_sequence}</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
            {journey.events.map((ev, idx) => (
              <div key={ev.event_id} style={{
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                borderRadius: 8,
                padding: '1rem',
                position: 'relative'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 700 }}>STAGE {idx + 1}</div>
                <div style={{ fontSize: '1rem', fontWeight: 700, margin: '0.2rem 0' }}>{ev.stage_name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ev.timestamp}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{ev.notes}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ExplanationDrawer explanation={{
        WHAT: "Sequential Repair Journey Replay visualization.",
        WHY: "Allows technicians and service managers to audit step-by-step stage progressions and delays.",
        HOW: "Reconstructed directly from database timestamp records for each journey event.",
        LIMITATION: "Accuracy relies on prompt timestamp data logging by service personnel."
      }} />
    </div>
  );
}
