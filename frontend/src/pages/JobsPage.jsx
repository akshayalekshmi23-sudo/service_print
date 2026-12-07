import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Wrench, ArrowRight, AlertTriangle, CheckCircle } from 'lucide-react';
import { getJobs } from '../services/api';

export default function JobsPage({ selectedSource }) {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [delayOnly, setDelayOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (selectedSource !== 'ALL') params.dataset_source = selectedSource;
    if (category) params.service_category = category;
    if (delayOnly) params.delay = true;
    if (search) params.search = search;

    getJobs(params)
      .then((res) => setJobs(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [selectedSource, category, delayOnly, search]);

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Repair Jobs Directory</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Filterable database of repair records. Select any job to view its Digital Twin, DNA, and timeline replay.
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 220, position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.3rem' }}
            placeholder="Search by Job ID, Device, or Problem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-control"
          style={{ width: 220 }}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Service Categories</option>
          <option value="Mobile Phone Repair">Mobile Phone Repair</option>
          <option value="Laptop & Computer Repair">Laptop & Computer Repair</option>
          <option value="Printer & Office Repair">Printer & Office Repair</option>
          <option value="Small Electronics Repair">Small Electronics Repair</option>
        </select>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.85rem' }}>
          <input
            type="checkbox"
            checked={delayOnly}
            onChange={(e) => setDelayOnly(e.target.checked)}
          />
          <span>Delayed Jobs Only</span>
        </label>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Job ID</th>
              <th>Category</th>
              <th>Device & Problem</th>
              <th>Priority</th>
              <th>Parts Waiting</th>
              <th>Attempts</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>Loading jobs...</td></tr>
            ) : jobs.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem' }}>No repair jobs found.</td></tr>
            ) : (
              jobs.map((job) => (
                <tr key={job.job_id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--primary)' }}>
                    {job.job_id}
                  </td>
                  <td>{job.service_category}</td>
                  <td>
                    <strong>{job.device_type}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{job.problem_category}</div>
                  </td>
                  <td>
                    <span className="topbar-badge" style={{
                      backgroundColor: job.priority === 'Critical' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(99, 102, 241, 0.15)',
                      color: job.priority === 'Critical' ? 'var(--danger)' : 'var(--primary)'
                    }}>
                      {job.priority}
                    </span>
                  </td>
                  <td>{job.parts_waiting_hours > 0 ? `${job.parts_waiting_hours}h` : 'None'}</td>
                  <td>R:{job.repair_attempts} | T:{job.testing_attempts}</td>
                  <td>
                    {job.delay ? (
                      <span className="topbar-badge badge-synthetic">Delayed</span>
                    ) : (
                      <span className="topbar-badge badge-realworld">On-Time</span>
                    )}
                  </td>
                  <td>
                    <Link to={`/digital-twin/${job.job_id}`} className="btn btn-secondary" style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}>
                      Digital Twin <ArrowRight size={12} />
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
