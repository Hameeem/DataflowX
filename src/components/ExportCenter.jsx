import React, { useState } from 'react';
import { Download, FileText, Code2, Database, Copy, Check, Sparkles, FileSpreadsheet, Printer } from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { generatePythonPipelineCode, generateSQLScript } from '../services/codeGenerator';

export default function ExportCenter({ dataState, mlState }) {
  const data = dataState.cleanedData || dataState.data || [];
  const columns = dataState.cleanedColumns || dataState.columns || [];
  const profiles = dataState.profiles || {};

  const [copiedCode, setCopiedCode] = useState(false);
  const [activeCodeTab, setActiveCodeTab] = useState('python'); // 'python', 'sql'

  const pythonCode = generatePythonPipelineCode(dataState.fileName, dataState.options, mlState);
  const sqlScript = generateSQLScript(dataState.fileName ? dataState.fileName.split('.')[0] : 'analytics_data', columns, profiles);

  // Exporters
  const downloadCSV = () => {
    const csvStr = Papa.unparse(data);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dataflowx_cleaned_${dataState.fileName || 'dataset.csv'}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'CleanedData');
    XLSX.writeFile(workbook, `dataflowx_cleaned_${dataState.fileName ? dataState.fileName.split('.')[0] : 'dataset'}.xlsx`);
  };

  const downloadJSON = () => {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dataflowx_cleaned_${dataState.fileName ? dataState.fileName.split('.')[0] : 'dataset'}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyCode = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 print:p-0">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-800 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <Download className="w-6 h-6 text-brand-400" />
            <span>Export Datasets, Reports & Pipeline Code</span>
          </h1>
          <p className="text-xs text-slate-400">Download clean datasets, print executive summary reports, or copy Python & SQL scripts.</p>
        </div>

        <button
          onClick={handlePrintReport}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold"
        >
          <Printer className="w-4 h-4 text-brand-400" />
          <span>Print / Save PDF Report</span>
        </button>
      </div>

      {/* Download Dataset Buttons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:hidden">
        
        <div
          onClick={downloadCSV}
          className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer space-y-3 border border-slate-800 hover:border-brand-500/50 group"
        >
          <div className="flex items-center justify-between">
            <FileText className="w-6 h-6 text-brand-400" />
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300">CSV</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white group-hover:text-brand-300">Export Cleaned CSV</h3>
            <p className="text-xs text-slate-400">Standard comma-separated file ready for pandas, R, or databases.</p>
          </div>
        </div>

        <div
          onClick={downloadExcel}
          className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer space-y-3 border border-slate-800 hover:border-emerald-500/50 group"
        >
          <div className="flex items-center justify-between">
            <FileSpreadsheet className="w-6 h-6 text-emerald-400" />
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300">XLSX</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white group-hover:text-emerald-300">Export Excel Workbook</h3>
            <p className="text-xs text-slate-400">Microsoft Excel formatted file with clean cell data types.</p>
          </div>
        </div>

        <div
          onClick={downloadJSON}
          className="glass-panel glass-panel-hover p-6 rounded-2xl cursor-pointer space-y-3 border border-slate-800 hover:border-purple-500/50 group"
        >
          <div className="flex items-center justify-between">
            <Code2 className="w-6 h-6 text-purple-400" />
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-slate-300">JSON</span>
          </div>
          <div>
            <h3 className="text-sm font-bold text-white group-hover:text-purple-300">Export JSON Document</h3>
            <p className="text-xs text-slate-400">JSON array format for web APIs, Mongo, and NoSQL engines.</p>
          </div>
        </div>

      </div>

      {/* Code Generation Section */}
      <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800 print:hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code2 className="w-5 h-5 text-brand-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Auto-Generated Reproducible Code
            </h3>
          </div>

          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setActiveCodeTab('python')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeCodeTab === 'python' ? 'bg-brand-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Python (pandas + sklearn)
              </button>
              <button
                onClick={() => setActiveCodeTab('sql')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeCodeTab === 'sql' ? 'bg-brand-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                SQL DDL & Views
              </button>
            </div>

            <button
              onClick={() => handleCopyCode(activeCodeTab === 'python' ? pythonCode : sqlScript)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-xs overflow-x-auto max-h-96 leading-relaxed">
          <code>{activeCodeTab === 'python' ? pythonCode : sqlScript}</code>
        </pre>
      </div>

      {/* Printable Executive Report (Visible in Print & Screen) */}
      <div className="glass-panel p-8 rounded-2xl space-y-6 border border-slate-800 bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs text-brand-400 font-mono font-bold">DATAFLOWX 2.0 EXECUTIVE REPORT</span>
            <h2 className="text-xl font-extrabold text-white">{dataState.fileName || 'Uploaded Dataset'}</h2>
          </div>
          <div className="text-right text-xs text-slate-400 font-mono">
            <div>Generated: {new Date().toLocaleDateString()}</div>
            <div className="text-emerald-400 font-bold">Health Score: {dataState.quality?.score || 100}%</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Total Records</span>
            <div className="text-lg font-bold text-white">{data.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Total Features</span>
            <div className="text-lg font-bold text-white">{columns.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Completeness</span>
            <div className="text-lg font-bold text-emerald-400">{dataState.quality?.completeness || 100}%</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-slate-400">Uniqueness</span>
            <div className="text-lg font-bold text-purple-400">{dataState.quality?.uniqueness || 100}%</div>
          </div>
        </div>
      </div>

    </div>
  );
}
