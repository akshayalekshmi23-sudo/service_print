import React, { useState, useEffect } from 'react';
import { FileCheck, ShieldCheck, Database, BarChart2 } from 'lucide-react';
import { getDatasetMaturity } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function DatasetQualityPage() {
  const [maturity, setMaturity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDatasetMaturity()
      .then((res) => setMaturity(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-container"><div className="card">Loading Dataset Quality & Maturity...</div></div>;

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Dataset Quality & Maturity Score Card</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          ServicePrint-X internal score evaluating analytical readiness across record volume, completeness, and diversity.
        </p>
      </div>

      <div className="stat-grid">
        <div className="stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
          <div className="stat-label">Dataset Maturity Score</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{maturity.maturity_score} / 100</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Internal ServicePrint-X Score</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Completeness Rating</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{maturity.completeness_score}%</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Non-missing data ratio</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Record Volume Rating</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>{maturity.record_volume_score}%</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sample size readiness</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Category Diversity</div>
          <div className="stat-value" style={{ color: 'var(--purple)' }}>{maturity.category_diversity_score}%</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Service domain coverage</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <BarChart2 size={18} color="var(--primary)" />
            <span>Maturity Score Formula Breakdown</span>
          </div>
        </div>

        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Formula: <code style={{ color: 'var(--primary)' }}>Maturity = (Volume × 40%) + (Completeness × 40%) + (Diversity × 20%)</code>
          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div>• Record Volume Weight (40%): <strong>{maturity.breakdown?.volume_weight_40pct} pts</strong></div>
            <div>• Completeness Weight (40%): <strong>{maturity.breakdown?.completeness_weight_40pct} pts</strong></div>
            <div>• Diversity Weight (20%): <strong>{maturity.breakdown?.diversity_weight_20pct} pts</strong></div>
          </div>
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "ServicePrint-X Dataset Quality and Maturity Score Card.",
        WHY: "Evaluates whether the collected dataset is large and diverse enough for robust statistical modeling.",
        HOW: "Computed from record volume, non-null ratio, and distinct category counts.",
        LIMITATION: "ServicePrint-X internal score; not an industry-standard dataset certification."
      }} />
    </div>
  );
}
