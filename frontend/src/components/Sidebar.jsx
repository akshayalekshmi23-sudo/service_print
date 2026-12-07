import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Wrench, Dna, Activity, Zap, Cpu, Search,
  TrendingUp, AlertTriangle, PlayCircle, BarChart3, Database,
  FileCheck, ShieldCheck, History, BookOpen, Layers, GitBranch, Radio
} from 'lucide-react';

const navItems = [
  { group: 'Overview', items: [
    { path: '/', label: 'Executive Dashboard', icon: LayoutDashboard },
    { path: '/jobs', label: 'Repair Jobs Directory', icon: Wrench },
  ]},
  { group: 'Repair Journey Intelligence', items: [
    { path: '/replay', label: 'Repair Journey Replay', icon: PlayCircle },
    { path: '/dna', label: 'Repair DNA & Similarity', icon: Dna },
    { path: '/pressure-map', label: 'Journey Pressure Map', icon: Activity },
    { path: '/transitions', label: 'State Transition Map', icon: GitBranch },
    { path: '/clusters', label: 'Journey Clusters & Drift', icon: Layers },
  ]},
  { group: 'AI & Failure Forensics', items: [
    { path: '/predictions', label: 'Delay & Rework Predictions', icon: Zap },
    { path: '/forensics', label: 'Repair Forensics', icon: Search },
    { path: '/anomalies', label: 'Anomaly Radar & Missing Stages', icon: AlertTriangle },
    { path: '/fingerprints', label: 'Rework & Service Fingerprint', icon: BarChart3 },
  ]},
  { group: 'Intervention Lab & Trade-Offs', items: [
    { path: '/simulation', label: 'What-If Intervention Lab', icon: Cpu },
  ]},
  { group: 'Model Audit & Data Governance', items: [
    { path: '/import', label: 'Real-World CSV Import', icon: Database },
    { path: '/quality', label: 'Dataset Quality & Maturity', icon: FileCheck },
    { path: '/training', label: 'Model Arena & Readiness', icon: TrendingUp },
    { path: '/lineage', label: 'Prediction Lineage & Reality', icon: Radio },
    { path: '/audit', label: 'AI Audit Trail', icon: History },
    { path: '/docs', label: 'Documentation & Ethics', icon: BookOpen },
  ]}
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">X</div>
        <div>
          <div className="sidebar-title">ServicePrint-X</div>
          <div className="sidebar-subtitle">Repair Journey Intelligence</div>
        </div>
      </div>

      <nav style={{ paddingBottom: '2rem' }}>
        {navItems.map((group, idx) => (
          <div key={idx}>
            <div className="nav-section-title">{group.group}</div>
            <ul className="nav-menu">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path} className="nav-item">
                    <NavLink
                      to={item.path}
                      className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                      end={item.path === '/'}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
