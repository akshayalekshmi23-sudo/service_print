import React, { useState, useEffect } from 'react';
import { History, ShieldCheck } from 'lucide-react';
import { getAuditTrail } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function AuditTrailPage() {
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAuditTrail()
      .then((res) => setAudits(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>AI Audit Trail</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Complete chronological timeline of dataset imports, validations, model training runs, and operational updates.
        </p>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <History size={18} color="var(--primary)" />
            <span>Chronological AI Audit History</span>
          </div>
        </div>

        <div className="timeline-list">
          {loading ? (
            <div style={{ padding: '2rem' }}>Loading audit trail...</div>
          ) : audits.map((a) => (
            <div key={a.audit_id} className="timeline-item">
              <div className="timeline-dot" />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <strong style={{ color: 'var(--primary)' }}>{a.action}</strong>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.timestamp}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>{a.details}</div>
            </div>
          ))}
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "Chronological AI Audit Trail.",
        WHY: "Provides academic demonstration proof of all platform activities and data management operations.",
        HOW: "Recorded transactionally in audit_records database tables during API execution.",
        LIMITATION: "Audit trail tracks system operations; it does not replace formal legal business auditing."
      }} />
    </div>
  );
}
