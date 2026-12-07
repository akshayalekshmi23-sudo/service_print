import React, { useState, useEffect } from 'react';
import { Database, Activity, ShieldAlert, Cpu } from 'lucide-react';
import { getHealth } from '../services/api';

export default function Topbar({ selectedSource, onSourceChange }) {
  const [health, setHealth] = useState({ status: 'checking', database: 'unknown' });

  useEffect(() => {
    getHealth()
      .then((res) => setHealth(res.data))
      .catch(() => setHealth({ status: 'offline', database: 'disconnected' }));
  }, []);

  return (
    <header className="topbar">
      <div className="topbar-title-section">
        <div className="topbar-badge badge-synthetic">
          <Database size={14} />
          <span>Active Data Mode:</span>
          <select
            value={selectedSource}
            onChange={(e) => onSourceChange(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'inherit',
              fontWeight: 600,
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ALL" style={{ background: '#1e293b', color: '#fff' }}>DEMO SYNTHETIC & REAL WORLD</option>
            <option value="DEMO_SYNTHETIC" style={{ background: '#1e293b', color: '#fff' }}>DEMO SYNTHETIC DATA ONLY</option>
            <option value="REAL_WORLD_USER_COLLECTED" style={{ background: '#1e293b', color: '#fff' }}>REAL-WORLD USER-COLLECTED ONLY</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
          <Activity size={16} color={health.status === 'healthy' ? '#10b981' : '#ef4444'} />
          <span style={{ color: 'var(--text-secondary)' }}>Backend:</span>
          <strong style={{ color: health.status === 'healthy' ? '#10b981' : '#ef4444' }}>
            {health.status === 'healthy' ? 'ONLINE' : 'OFFLINE'}
          </strong>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem' }}>
          <Cpu size={16} color="var(--primary)" />
          <span style={{ color: 'var(--text-secondary)' }}>Engine:</span>
          <strong>v1.0.0</strong>
        </div>
      </div>
    </header>
  );
}
