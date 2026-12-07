import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

import DashboardPage from './pages/DashboardPage';
import JobsPage from './pages/JobsPage';
import DigitalTwinPage from './pages/DigitalTwinPage';
import JourneyReplayPage from './pages/JourneyReplayPage';
import RepairDnaPage from './pages/RepairDnaPage';
import PressureMapPage from './pages/PressureMapPage';
import JourneyClustersPage from './pages/JourneyClustersPage';
import PredictionsPage from './pages/PredictionsPage';
import RepairForensicsPage from './pages/RepairForensicsPage';
import AnomalyRadarPage from './pages/AnomalyRadarPage';
import InterventionLabPage from './pages/InterventionLabPage';
import FingerprintsPage from './pages/FingerprintsPage';
import DatasetImportPage from './pages/DatasetImportPage';
import DatasetQualityPage from './pages/DatasetQualityPage';
import ModelTrainingPage from './pages/ModelTrainingPage';
import PredictionLineagePage from './pages/PredictionLineagePage';
import AuditTrailPage from './pages/AuditTrailPage';
import DocsPage from './pages/DocsPage';

export default function App() {
  const [selectedSource, setSelectedSource] = useState('ALL');

  return (
    <Router>
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <Topbar
            selectedSource={selectedSource}
            onSourceChange={setSelectedSource}
          />
          <Routes>
            <Route path="/" element={<DashboardPage selectedSource={selectedSource} />} />
            <Route path="/jobs" element={<JobsPage selectedSource={selectedSource} />} />
            <Route path="/digital-twin/:jobId" element={<DigitalTwinPage />} />
            <Route path="/replay" element={<JourneyReplayPage />} />
            <Route path="/dna" element={<RepairDnaPage />} />
            <Route path="/pressure-map" element={<PressureMapPage />} />
            <Route path="/transitions" element={<PressureMapPage />} />
            <Route path="/clusters" element={<JourneyClustersPage />} />
            <Route path="/predictions" element={<PredictionsPage />} />
            <Route path="/forensics" element={<RepairForensicsPage />} />
            <Route path="/anomalies" element={<AnomalyRadarPage />} />
            <Route path="/simulation" element={<InterventionLabPage />} />
            <Route path="/fingerprints" element={<FingerprintsPage />} />
            <Route path="/import" element={<DatasetImportPage />} />
            <Route path="/quality" element={<DatasetQualityPage />} />
            <Route path="/training" element={<ModelTrainingPage />} />
            <Route path="/lineage" element={<PredictionLineagePage />} />
            <Route path="/audit" element={<AuditTrailPage />} />
            <Route path="/docs" element={<DocsPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
