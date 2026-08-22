import React, { useState } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import DataCleaner from './components/DataCleaner';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import PredictiveStudio from './components/PredictiveStudio';
import ExportCenter from './components/ExportCenter';
import { inferColumnTypes, analyzeDataQuality } from './services/etlEngine';

export default function App() {
  const [activeTab, setActiveTab] = useState('upload');
  const [isLoading, setIsLoading] = useState(false);

  // Core Data State
  const [dataState, setDataState] = useState({
    fileName: null,
    fileSize: null,
    fileType: null,
    data: null,
    columns: [],
    profiles: {},
    quality: { score: 100, issues: [], completeness: 100, uniqueness: 100, validity: 100 },
    cleanedData: null,
    cleanedColumns: null
  });

  const [mlState, setMlState] = useState(null);

  // Callback when a dataset is loaded (via file upload or sample dataset)
  const handleDataLoaded = (parsedResult) => {
    const profiles = inferColumnTypes(parsedResult.data, parsedResult.columns);
    const quality = analyzeDataQuality(parsedResult.data, parsedResult.columns, profiles);

    setDataState({
      ...parsedResult,
      profiles,
      quality,
      cleanedData: null,
      cleanedColumns: null
    });

    // Auto-advance to ETL Data Cleaner tab
    setActiveTab('clean');
  };

  // Callback when ETL cleaning pipeline is executed
  const handleCleanCompleted = (cleanedResult) => {
    setDataState(prev => ({
      ...prev,
      cleanedData: cleanedResult.cleanedData,
      cleanedColumns: cleanedResult.columns,
      profiles: cleanedResult.profiles,
      quality: cleanedResult.quality,
      auditLogs: cleanedResult.auditLogs
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      
      {/* Top Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dataState={dataState}
        qualityScore={dataState.quality?.score ?? null}
      />

      {/* Main Content Workspace */}
      <main className="flex-1">
        {activeTab === 'upload' && (
          <FileUpload
            onDataLoaded={handleDataLoaded}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />
        )}

        {activeTab === 'clean' && dataState.data && (
          <DataCleaner
            dataState={dataState}
            onCleanCompleted={handleCleanCompleted}
          />
        )}

        {activeTab === 'analytics' && dataState.data && (
          <AnalyticsDashboard
            dataState={dataState}
          />
        )}

        {activeTab === 'predictive' && dataState.data && (
          <PredictiveStudio
            dataState={dataState}
          />
        )}

        {activeTab === 'export' && dataState.data && (
          <ExportCenter
            dataState={dataState}
            mlState={mlState}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="glass-panel border-t border-slate-900 py-6 text-center text-xs text-slate-400 print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-white font-mono">DataflowX 2.0</span>
            <span>— Universal Browser ETL & Predictive Analytics Platform</span>
          </div>
          <div className="flex items-center space-x-4">
            <a href="https://github.com/Hameeem/DataflowX" target="_blank" rel="noreferrer" className="hover:text-brand-300 transition-colors">
              GitHub Repository
            </a>
            <span>•</span>
            <span className="text-emerald-400 font-semibold">Hosted on GitHub Pages</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
