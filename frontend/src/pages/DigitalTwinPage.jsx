import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Dna, Activity, ShieldCheck, Clock, ArrowLeft, Cpu, AlertTriangle } from 'lucide-react';
import { getJobDigitalTwin } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function DigitalTwinPage() {
  const { jobId } = useParams();
  const [twin, setTwin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJobDigitalTwin(jobId)
      .then((res) => setTwin(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [jobId]);

  if (loading) {
    return <div className="page-container"><div className="card">Loading Digital Twin for {jobId}...</div></div>;
  }

  if (!twin) {
    return <div className="page-container"><div className="card">Job Digital Twin not found.</div></div>;
  }

  const { job, dna_sequence, events, pressure_scores, stability_score, stability_category, missing_stages } = twin;

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/jobs" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={14} /> Back to Directory
        </Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Job Digital Twin: {job.job_id}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Digital representation of operational stages, pressure accumulation, DNA sequence, and timeline.
            </p>
          </div>
          <Link to={`/simulation?jobId=${job.job_id}`} className="btn btn-primary">
            <Cpu size={16} /> Open in What-If Intervention Lab
          </Link>
        </div>
      </div>

      {/* DNA Banner */}
      <div className="card" style={{ background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(6, 182, 212, 0.1))' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>NORMALIZED REPAIR DNA FINGERPRINT</div>
        <div className="dna-sequence" style={{ fontSize: '1.05rem', fontWeight: 600 }}>{dna_sequence}</div>
      </div>

      {/* Overview Cards */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Device & Problem</div>
          <div style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '0.3rem' }}>{job.device_type}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{job.problem_category}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Journey Stability Index</div>
          <div className="stat-value" style={{
            color: stability_category === 'STABLE' ? 'var(--success)' : (stability_category === 'MODERATELY_VARIABLE' ? 'var(--warning)' : 'var(--danger)')
          }}>
            {stability_score} / 100
          </div>
          <div style={{ fontSize: '0.75rem' }}>{stability_category}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Parts Waiting Duration</div>
          <div className="stat-value" style={{ color: job.parts_waiting_hours > 0 ? 'var(--warning)' : 'var(--text-primary)' }}>
            {job.parts_waiting_hours}h
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Required: {job.parts_required ? 'YES' : 'NO'}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Repair & Test Attempts</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            {job.repair_attempts} Rep / {job.testing_attempts} Test
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rework Flag: {job.rework ? 'YES' : 'NO'}</div>
        </div>
      </div>

      {/* Pressure Scores & Stage Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        {/* Stage Pressure Scores */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity size={18} color="var(--primary)" />
              <span>Analytical Pressure Map (Score per Stage)</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {Object.entries(pressure_scores || {}).map(([stage, score]) => (
              <div key={stage}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.2rem' }}>
                  <span>{stage}</span>
                  <strong style={{ color: score > 50 ? 'var(--danger)' : (score > 30 ? 'var(--warning)' : 'var(--text-primary)') }}>
                    {score} pts
                  </strong>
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

        {/* Timeline Events */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Clock size={18} color="var(--info)" />
              <span>Journey Replay Timeline</span>
            </div>
          </div>
          <div className="timeline-list">
            {events.map((ev) => (
              <div key={ev.event_id} className="timeline-item">
                <div className="timeline-dot" />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <strong style={{ color: 'var(--primary)' }}>{ev.stage_name}</strong>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ev.timestamp}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{ev.notes}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: `Digital Twin representation for job ${job.job_id}.`,
        WHY: "Provides holistic visibility into stage pressure points, stability ratings, and timeline sequence.",
        HOW: "Constructed by mapping database timeline records through journey pressure scoring algorithms.",
        LIMITATION: "Digital twin reflects recorded operational data; unrecorded external factors are excluded."
      }} />
    </div>
  );
}
