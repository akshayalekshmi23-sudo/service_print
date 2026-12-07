import React, { useState, useEffect } from 'react';
import {
  Wrench, Clock, AlertTriangle, CheckCircle, RefreshCw, BarChart2, Zap, ShieldCheck
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { getOverview, getJobs, getHealthHistory, getDatasetMaturity } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export default function DashboardPage({ selectedSource }) {
  const [overview, setOverview] = useState(null);
  const [healthHist, setHealthHist] = useState([]);
  const [maturity, setMaturity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getOverview(),
      getHealthHistory(),
      getDatasetMaturity()
    ])
      .then(([ovRes, hhRes, matRes]) => {
        setOverview(ovRes.data);
        setHealthHist(hhRes.data);
        setMaturity(matRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedSource]);

  if (loading) {
    return <div className="page-container"><div className="card">Loading Executive Dashboard...</div></div>;
  }

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Executive Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Real-time intelligence on repair job journeys, operational bottlenecks, rework risk, and predictive performance.
        </p>
      </div>

      {/* Stat Cards Grid */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Repair Jobs</div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{overview?.total_jobs || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered in database</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Delayed Jobs</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>{overview?.delayed_jobs || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--warning)' }}>{overview?.delay_rate || 0}% Delay Rate</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Rework Flagged</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{overview?.reworked_jobs || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>{overview?.rework_rate || 0}% Rework Rate</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Avg Completion Time</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>{overview?.avg_completion_time || 0}h</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>From receive to delivery</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Dataset Maturity Score</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{maturity?.maturity_score || 0} / 100</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--success)' }}>Internal Analytical Score</div>
        </div>
      </div>

      {/* Visual Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Clock size={18} color="var(--primary)" />
              <span>Operational Health Trend (Completion vs Delay Rate)</span>
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={healthHist}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#151c2c', borderColor: '#2a364f', color: '#fff' }} />
                <Line type="monotone" dataKey="avg_completion_hours" name="Avg Hours" stroke="#6366f1" strokeWidth={2} />
                <Line type="monotone" dataKey="delay_rate" name="Delay Rate %" stroke="#f59e0b" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <AlertTriangle size={18} color="var(--warning)" />
              <span>Primary Operational Delay Drivers</span>
            </div>
          </div>
          <div style={{ width: '100%', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Top Delay Cause: <strong style={{ color: 'var(--warning)' }}>{overview?.most_common_delay_reason}</strong>
              <br /><br />
              Most Frequent Problem: <strong style={{ color: 'var(--primary)' }}>{overview?.most_common_problem_category}</strong>
              <br /><br />
              Peak Variable Stage: <strong style={{ color: 'var(--info)' }}>{overview?.most_variable_stage}</strong>
            </div>
          </div>
        </div>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "ServicePrint-X Executive Operational Dashboard summarizing high-level KPIs and historical trends.",
        WHY: "Monitors overall repair throughput, delay frequencies, rework counts, and analytical dataset maturity.",
        HOW: "Aggregated real-time query metrics across repair_jobs and journey_events database tables.",
        LIMITATION: "Observational aggregate summary; does not isolate individual technician skill level."
      }} />
    </div>
  );
}
