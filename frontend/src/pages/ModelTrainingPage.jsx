import React, { useState, useEffect } from 'react';
import { TrendingUp, CheckCircle, AlertTriangle, RefreshCw, Cpu, Award } from 'lucide-react';
import { getMLStatus, trainMLModels, getMLEvaluations } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function ModelTrainingPage() {
  const [status, setStatus] = useState(null);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [training, setTraining] = useState(false);

  const fetchStatus = () => {
    setLoading(true);
    Promise.all([getMLStatus(), getMLEvaluations()])
      .then(([sRes, eRes]) => {
        setStatus(sRes.data);
        setEvaluations(eRes.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleTrain = () => {
    setTraining(true);
    trainMLModels({ model_type: 'ALL', dataset_source: 'ALL' })
      .then((res) => {
        fetchStatus();
      })
      .catch((err) => alert(err.response?.data?.detail || 'Training failed'))
      .finally(() => setTraining(false));
  };

  if (loading) return <div className="page-container"><div className="card">Loading Model Arena...</div></div>;

  const readiness = status?.readiness_gate;

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Model Competition Arena & Readiness Gate</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Automated model selection comparing candidate classifiers and regressors based on validation metrics.
        </p>
      </div>

      {/* Readiness Gate Banner */}
      <div className="card" style={{
        borderLeft: `4px solid ${readiness?.is_ready ? 'var(--success)' : 'var(--danger)'}`,
        backgroundColor: readiness?.is_ready ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {readiness?.is_ready ? <CheckCircle color="var(--success)" size={20} /> : <AlertTriangle color="var(--danger)" size={20} />}
              <span>Model Readiness Gate: {readiness?.is_ready ? 'MODEL READY' : 'MODEL NOT READY'}</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>
              Record Count: {readiness?.record_count} | Status: {readiness?.reasons?.join(' ')}
            </div>
          </div>

          <button
            onClick={handleTrain}
            className="btn btn-primary"
            disabled={!readiness?.is_ready || training}
          >
            <RefreshCw size={16} className={training ? 'spin' : ''} />
            {training ? 'Training Models...' : 'Train ML Models'}
          </button>
        </div>
      </div>

      {/* Model Competition History */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <Award size={18} color="var(--primary)" />
            <span>Model Training Runs & Competition Arena</span>
          </div>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Run ID</th>
              <th>Task Type</th>
              <th>Dataset Source</th>
              <th>Records</th>
              <th>Selected Model</th>
              <th>Performance Metrics</th>
            </tr>
          </thead>
          <tbody>
            {evaluations.map((run) => (
              <tr key={run.model_id}>
                <td>RUN-{run.model_id}</td>
                <td style={{ fontWeight: 600 }}>{run.model_type}</td>
                <td>{run.dataset_source}</td>
                <td>{run.record_count}</td>
                <td>
                  <span className="topbar-badge badge-realworld">
                    {run.metrics?.model_selected || 'Ensemble'}
                  </span>
                </td>
                <td style={{ fontSize: '0.8rem' }}>
                  {run.model_type === 'COMPLETION_REGRESSION' ? (
                    <span>MAE: <strong>{run.metrics?.mae}h</strong> | RMSE: {run.metrics?.rmse}h</span>
                  ) : (
                    <span>F1: <strong>{run.metrics?.f1_score}</strong> | Acc: {run.metrics?.accuracy} | Prec: {run.metrics?.precision}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ExplanationDrawer explanation={{
        WHAT: "ServicePrint-X Model Competition Arena & Readiness Gate.",
        WHY: "Prevents training on insufficient/empty data and automatically selects superior candidate algorithms.",
        HOW: "Compares Logistic Regression vs Random Forest and Linear vs RF vs Gradient Boosting via train/test split metrics.",
        LIMITATION: "Selected models reflect historical training data performance; future distribution shifts may affect accuracy."
      }} />
    </div>
  );
}
