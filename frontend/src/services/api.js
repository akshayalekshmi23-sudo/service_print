import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getHealth = () => api.get('/health');

// Jobs
export const getJobs = (params) => api.get('/jobs', { params });
export const getJobById = (id) => api.get(`/jobs/${id}`);
export const createJob = (data) => api.post('/jobs', data);
export const updateJob = (id, data) => api.put(`/jobs/${id}`, data);
export const deleteJob = (id) => api.delete(`/jobs/${id}`);
export const getJobJourney = (id) => api.get(`/jobs/${id}/journey`);
export const getJobDigitalTwin = (id) => api.get(`/jobs/${id}/digital-twin`);
export const getSimilarJobs = (id) => api.get(`/jobs/${id}/similar`);
export const getJobVersions = (id) => api.get(`/jobs/${id}/versions`);

// Journey Intelligence
export const getPressureMap = (id) => api.get(`/journey/pressure-map/${id}`);
export const getStabilityIndex = (id) => api.get(`/journey/stability/${id}`);
export const getEntropy = () => api.get('/journey/entropy');
export const getTransitions = () => api.get('/journey/transitions');
export const getBottleneckChains = () => api.get('/journey/bottleneck-chains');
export const getRecoveryAnalysis = () => api.get('/journey/recovery');

// Analytics
export const getOverview = () => api.get('/analytics/overview');
export const getFingerprint = () => api.get('/analytics/fingerprint');
export const getReworkAnalytics = () => api.get('/analytics/rework');
export const getDelayAnalytics = () => api.get('/analytics/delays');
export const getDriftAnalytics = () => api.get('/analytics/drift');
export const getClusters = () => api.get('/analytics/clusters');
export const getHealthHistory = () => api.get('/analytics/health-history');
export const getAnomalies = () => api.get('/analytics/anomalies');
export const getInsights = () => api.get('/analytics/insights');

// ML
export const getMLStatus = () => api.get('/ml/status');
export const trainMLModels = (data) => api.post('/ml/train', data);
export const getMLEvaluations = () => api.get('/ml/evaluation');
export const predictML = (data) => api.post('/ml/predict', data);
export const getCheckpoints = (id) => api.get(`/ml/checkpoints/${id}`);
export const getLineage = (id) => api.get(`/ml/lineage/${id}`);
export const getModelComparison = () => api.get('/ml/model-comparison');

// Simulation
export const runSimulation = (data) => api.post('/simulation', data);
export const getSimulationHistory = (jobId) => api.get('/simulation/history', { params: { jobId } });
export const compareSimulationScenarios = (data) => api.post('/simulation/compare', data);

// Dataset
export const validateDatasetCSV = (formData) => api.post('/dataset/validate', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const importDatasetCSV = (data) => api.post('/dataset/import', data);
export const getDatasetMaturity = () => api.get('/dataset/maturity');

// Audit
export const getAuditTrail = () => api.get('/audit');

export default api;
