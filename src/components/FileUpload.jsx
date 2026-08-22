import React, { useState } from 'react';
import { Upload, FileSpreadsheet, Sparkles, Check, FileText, ArrowRight, ShieldCheck, Cpu, Layers } from 'lucide-react';
import { SAMPLE_DATASETS } from '../data/sampleDatasets';
import { parseUploadedFile, extractColumns } from '../services/dataParser';

export default function FileUpload({ onDataLoaded, isLoading, setIsLoading }) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = async (e) => {
    if (e.target.files && e.target.files[0]) {
      await processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    setIsLoading(true);
    setError(null);
    try {
      const parsedResult = await parseUploadedFile(file);
      onDataLoaded(parsedResult);
    } catch (err) {
      setError(err.message || 'Failed to parse uploaded dataset.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSampleDataset = (sample) => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
      onDataLoaded({
        fileName: `${sample.name}.csv`,
        fileSize: '128 KB',
        fileType: 'Benchmark Sample',
        sheets: ['Default'],
        currentSheet: 'Default',
        data: sample.data,
        columns: extractColumns(sample.data),
        rowCount: sample.data.length
      });
      setIsLoading(false);
    }, 300);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      
      {/* Hero Welcome Banner */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span>Zero-Server Browser-Native Engine</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
          Transform Raw Datasets into <span className="gradient-text">Clean Insights & ML Models</span>
        </h1>
        <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
          Upload any CSV, Excel (.xlsx), or JSON file. DataflowX automatically validates data quality, cleans missing values and outliers, builds interactive BI dashboards, and trains predictive ML models — completely client-side in your browser.
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
          dragActive
            ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
            : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-900/60'
        }`}
      >
        <input
          type="file"
          id="file-upload-input"
          accept=".csv,.xlsx,.xls,.json,.tsv"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-800 to-slate-900 border border-slate-700/80 flex items-center justify-center shadow-xl">
            <Upload className="w-8 h-8 text-brand-400 animate-bounce" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Drag & Drop your dataset here</h3>
            <p className="text-xs text-slate-400">Supports CSV, Excel (.xlsx, .xls), TSV, and JSON formats</p>
          </div>

          <label
            htmlFor="file-upload-input"
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-lg shadow-brand-500/25 cursor-pointer transition-all duration-200"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Browse Files</span>
          </label>
        </div>

        {isLoading && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center space-y-3 z-10">
            <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-mono font-semibold text-brand-300">Parsing and profiling dataset schema...</p>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs font-medium text-center">
          ⚠️ {error}
        </div>
      )}

      {/* 1-Click Benchmark Sample Datasets */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Or Test Drive with 1-Click Sample Datasets</span>
          </h2>
          <span className="text-xs text-slate-400">Instant load • Pre-populated</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_DATASETS.map((sample) => (
            <div
              key={sample.id}
              onClick={() => loadSampleDataset(sample)}
              className="glass-panel glass-panel-hover p-5 rounded-2xl cursor-pointer space-y-3 group border border-slate-800 hover:border-brand-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {sample.category}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 group-hover:translate-x-1 transition-all" />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                  {sample.name}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {sample.description}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>{sample.data.length} Rows</span>
                <span>{Object.keys(sample.data[0] || {}).length} Columns</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-800/80">
        <div className="flex items-start space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200">100% Privacy Guaranteed</h4>
            <p className="text-xs text-slate-400">All data stays in your browser memory. Nothing is uploaded to external servers.</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
            <Cpu className="w-5 h-5 text-brand-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200">Automated Data Quality Audit</h4>
            <p className="text-xs text-slate-400">Auto-detects missing values, outliers, duplicate records, and invalid date formats.</p>
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200">Export Python & SQL Pipeline</h4>
            <p className="text-xs text-slate-400">Generate runnable Python pandas and SQL DDL scripts matching your exact workflow.</p>
          </div>
        </div>
      </div>

    </div>
  );
}
