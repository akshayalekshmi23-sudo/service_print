import React, { useState } from 'react';
import { Upload, Download, CheckCircle, AlertTriangle, Database } from 'lucide-react';
import { validateDatasetCSV, importDatasetCSV } from '../services/api';
import ExplanationDrawer from '../components/ExplanationDrawer';

export default function DatasetImportPage() {
  const [file, setFile] = useState(null);
  const [csvContent, setCsvContent] = useState('');
  const [validation, setValidation] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    setFile(selectedFile);
    setValidation(null);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      setCsvContent(evt.target.result);
    };
    reader.readAsText(selectedFile);
  };

  const handleValidate = () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    validateDatasetCSV(formData)
      .then((res) => setValidation(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleImport = () => {
    if (!csvContent) return;
    setLoading(true);

    importDatasetCSV({
      filename: file?.name || 'real_world_data.csv',
      csv_content: csvContent,
      dataset_source: 'REAL_WORLD_USER_COLLECTED'
    })
      .then((res) => setImportResult(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  return (
    <div className="page-container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Real-World Dataset Import Console</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Upload anonymized CSV repair records collected from real service businesses with automated validation checks.
        </p>
      </div>

      {/* Header Actions */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>CSV Template & Guidelines</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Ensure your CSV matches column headers. Anonymize all customer PII before uploading.
          </div>
        </div>
        <a href="/api/dataset/template" download="dataset_template.csv" className="btn btn-secondary">
          <Download size={16} /> Download CSV Template
        </a>
      </div>

      {/* Upload & Validation */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Upload size={18} color="var(--primary)" />
              <span>Upload & Validate CSV</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <input
              type="file"
              accept=".csv"
              className="form-control"
              onChange={handleFileChange}
            />

            {file && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={handleValidate} className="btn btn-secondary" style={{ flex: 1 }}>
                  {loading ? 'Validating...' : 'Validate CSV Records'}
                </button>
                <button
                  onClick={handleImport}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={!validation?.is_valid}
                >
                  Import to Database
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Validation Summary */}
        {validation && (
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                {validation.is_valid ? <CheckCircle color="var(--success)" size={18} /> : <AlertTriangle color="var(--danger)" size={18} />}
                <span>Validation Results</span>
              </div>
              <span className="topbar-badge" style={{
                backgroundColor: validation.is_valid ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: validation.is_valid ? 'var(--success)' : 'var(--danger)'
              }}>
                Quality Score: {validation.quality_score}
              </span>
            </div>

            <div className="stat-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
              <div>
                <div className="stat-label">Total Records</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{validation.total_records}</div>
              </div>
              <div>
                <div className="stat-label">Valid Records</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--success)' }}>{validation.valid_records_count}</div>
              </div>
              <div>
                <div className="stat-label">Errors Found</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--danger)' }}>{validation.invalid_records_count}</div>
              </div>
            </div>

            {/* Error Table */}
            {validation.validation_errors?.length > 0 && (
              <div style={{ marginTop: '1rem', maxHeight: 200, overflowY: 'auto' }}>
                <table className="data-table" style={{ fontSize: '0.75rem' }}>
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Column</th>
                      <th>Error Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {validation.validation_errors.map((err, idx) => (
                      <tr key={idx}>
                        <td>Row {err.row_index} ({err.job_id})</td>
                        <td style={{ color: 'var(--danger)' }}>{err.column_name}</td>
                        <td>{err.error_message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {importResult && (
        <div className="card" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success)' }}>
          <strong style={{ color: 'var(--success)' }}>
            Successfully imported {importResult.imported_records} real-world records into the database under '{importResult.dataset_source}'!
          </strong>
        </div>
      )}

      <ExplanationDrawer explanation={{
        WHAT: "Real-World Dataset Import Console with automated schema & logic validation.",
        WHY: "Ensures user-collected operational datasets contain valid columns, timestamps, and formats.",
        HOW: "Checks required headers, duplicate Job IDs, negative durations, and missing value rates.",
        LIMITATION: "Import validation checks formatting and integrity; cannot verify physical truth of manual entries."
      }} />
    </div>
  );
}
