import React from 'react';
import { BookOpen, ShieldAlert, CheckCircle, FileText } from 'lucide-react';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function DocsPage() {
  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Documentation & Data Ethics Guide</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Academic overview, data collection procedures, ML methodology, and ethical considerations.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Core Concept */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <BookOpen size={18} color="var(--primary)" />
              <span>1. Executive Summary & Originality Claim</span>
            </div>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            ServicePrint-X presents a distinctive integrated implementation that combines repair journey reconstruction,
            digital-twin-style representation, temporal pattern discovery, predictive analytics, counterfactual simulation,
            intervention comparison, and outcome feedback using user-collected anonymized operational data.
          </p>
        </div>

        {/* Data Ethics */}
        <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <div className="card-header">
            <div className="card-title">
              <ShieldAlert size={18} color="var(--warning)" />
              <span>2. Data Ethics & Anonymization Guidelines</span>
            </div>
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <div>• Obtain explicit business authorization prior to operational data extraction.</div>
            <div>• Use synthetic Job IDs (e.g. <code>REAL-JOB-001</code>).</div>
            <div>• NEVER collect customer names, phone numbers, email addresses, IMEI numbers, or financial details.</div>
            <div>• Clearly distinguish synthetic demo datasets (<code>DEMO_SYNTHETIC</code>) from real-world data (<code>REAL_WORLD_USER_COLLECTED</code>).</div>
          </div>
        </div>

        {/* Academic Limitations */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <FileText size={18} color="var(--info)" />
              <span>3. Academic Disclaimers & Limitations</span>
            </div>
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <div>• Model predictions represent analytical estimates and historical associations; they do not prove direct physical causation.</div>
            <div>• What-If Intervention Lab simulations reflect counterfactual model inference, not guaranteed real-world outcomes.</div>
            <div>• ServicePrint-X is an academic research platform and does not replace certified professional repair diagnostic tools.</div>
          </div>
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "ServicePrint-X System Documentation and Data Ethics Guide.",
        WHY: "Ensures compliance with academic standards, data privacy laws, and responsible AI practices.",
        HOW: "Documented transparently for college placement and portfolio evaluation.",
        LIMITATION: "Educational and research presentation platform."
      }} />
    </div>
  );
}
