import React from 'react';
import { HelpCircle } from 'lucide-react';

export default function ExplanationDrawer({ explanation }) {
  if (!explanation) return null;

  return (
    <div className="explanation-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--primary)', marginBottom: '0.4rem' }}>
        <HelpCircle size={16} />
        <span>Analytical Explanation Mode</span>
      </div>
      <div className="explanation-grid">
        <div className="explanation-item">
          <strong>WHAT?</strong>
          <span>{explanation.WHAT || explanation.what || 'Result output'}</span>
        </div>
        <div className="explanation-item">
          <strong>WHY?</strong>
          <span>{explanation.WHY || explanation.why || 'Underlying feature weights'}</span>
        </div>
        <div className="explanation-item">
          <strong>HOW?</strong>
          <span>{explanation.HOW || explanation.how || 'Trained ML / statistical calculation'}</span>
        </div>
        <div className="explanation-item">
          <strong>LIMITATION?</strong>
          <span style={{ color: 'var(--warning)' }}>{explanation.LIMITATION || explanation.limitation || 'Model estimation only; not causal proof.'}</span>
        </div>
      </div>
    </div>
  );
}
