import React, { useState } from 'react';
import { Database, ShieldCheck, AlertTriangle, RefreshCw, CheckCircle2, Play, Table, Filter, Sparkles, Plus, Trash2, ArrowRight } from 'lucide-react';
import { executeETLPipeline, buildStarSchema } from '../services/etlEngine';

export default function DataCleaner({ dataState, onCleanCompleted }) {
  const { data, columns, profiles, quality } = dataState;

  // Cleaning options state
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [trimWhitespace, setTrimWhitespace] = useState(true);
  const [fixNegativeValues, setFixNegativeValues] = useState(true);
  const [standardizeDates, setStandardizeDates] = useState(true);
  const [cleanCurrencies, setCleanCurrencies] = useState(true);
  
  const [missingStrategies, setMissingStrategies] = useState({});
  const [outlierOptions, setOutlierOptions] = useState({});
  
  // Custom calculated columns state
  const [calculatedCols, setCalculatedCols] = useState([]);
  const [newColName, setNewColName] = useState('');
  const [newColFormula, setNewColFormula] = useState('');

  // Table view mode
  const [viewMode, setViewMode] = useState('clean'); // 'clean', 'raw', 'star_schema'
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  // Run ETL Pipeline
  const handleApplyETL = () => {
    const cleanedResult = executeETLPipeline(data, columns, profiles, {
      removeDuplicates,
      trimWhitespace,
      fixNegativeValues,
      standardizeDates,
      cleanCurrencies,
      missingStrategies,
      outlierOptions,
      calculatedColumns: calculatedCols
    });

    onCleanCompleted(cleanedResult);
  };

  const handleAddCalculatedCol = () => {
    if (!newColName || !newColFormula) return;
    setCalculatedCols([...calculatedCols, { newCol: newColName, formula: newColFormula }]);
    setNewColName('');
    setNewColFormula('');
  };

  const handleRemoveCalculatedCol = (idx) => {
    setCalculatedCols(calculatedCols.filter((_, i) => i !== idx));
  };

  // Filtered rows for data table
  const activeData = viewMode === 'raw' ? data : (dataState.cleanedData || data);
  const activeColumns = viewMode === 'raw' ? columns : (dataState.cleanedColumns || columns);

  const filteredRows = activeData.filter(row => {
    if (!searchQuery) return true;
    return Object.values(row).some(val => 
      String(val).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
  const displayedRows = filteredRows.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const starSchema = buildStarSchema(activeData, activeColumns, profiles);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Top Header & Quality Summary */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <Database className="w-6 h-6 text-brand-400" />
            <span>ETL Data Cleaning & Quality Studio</span>
          </h1>
          <p className="text-xs text-slate-400">Configure automated data cleaning rules, impute missing values, and audit quality issues.</p>
        </div>

        <button
          onClick={handleApplyETL}
          className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-bold text-xs shadow-lg shadow-brand-500/25 transition-all duration-200"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Execute ETL Pipeline</span>
        </button>
      </div>

      {/* Quality Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Overall Data Health</span>
            <ShieldCheck className="w-4 h-4 text-brand-400" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-extrabold text-white">{quality.score}%</span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                quality.score >= 80 ? 'bg-emerald-400' : quality.score >= 50 ? 'bg-amber-400' : 'bg-rose-400'
              }`}
              style={{ width: `${quality.score}%` }}
            ></div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Completeness</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{quality.completeness}%</div>
          <p className="text-[11px] text-slate-400">Percentage of non-null fields</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Uniqueness</span>
            <Table className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">{quality.uniqueness}%</div>
          <p className="text-[11px] text-slate-400">Non-duplicate record ratio</p>
        </div>

        <div className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
            <span>Detected Quality Issues</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">{quality.issues.length}</div>
          <p className="text-[11px] text-slate-400">Items requiring cleaning</p>
        </div>

      </div>

      {/* Main Grid: Controls on Left, Data Audit on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Automated Cleaning Rules Controls */}
        <div className="space-y-6 lg:col-span-1">
          
          <div className="glass-panel p-6 rounded-2xl space-y-5 border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <RefreshCw className="w-4 h-4 text-brand-400" />
              <span>ETL Cleaning Controls</span>
            </h3>

            {/* Global Toggles */}
            <div className="space-y-3 pt-2 text-xs">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700">
                <span className="font-medium text-slate-200">Remove Exact Duplicates</span>
                <input
                  type="checkbox"
                  checked={removeDuplicates}
                  onChange={(e) => setRemoveDuplicates(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700">
                <span className="font-medium text-slate-200">Trim String Whitespace</span>
                <input
                  type="checkbox"
                  checked={trimWhitespace}
                  onChange={(e) => setTrimWhitespace(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700">
                <span className="font-medium text-slate-200">Convert Negative Prices/Quantities</span>
                <input
                  type="checkbox"
                  checked={fixNegativeValues}
                  onChange={(e) => setFixNegativeValues(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700">
                <span className="font-medium text-slate-200">Standardize ISO Dates (YYYY-MM-DD)</span>
                <input
                  type="checkbox"
                  checked={standardizeDates}
                  onChange={(e) => setStandardizeDates(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer hover:border-slate-700">
                <span className="font-medium text-slate-200">Clean Currency Symbols ($ / € / £)</span>
                <input
                  type="checkbox"
                  checked={cleanCurrencies}
                  onChange={(e) => setCleanCurrencies(e.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-brand-500 focus:ring-brand-500 w-4 h-4"
                />
              </label>
            </div>

            {/* Column Missing Value Imputation Strategies */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <h4 className="text-xs font-bold text-slate-300">Missing Value Imputation</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {columns.map(col => (
                  <div key={col} className="flex items-center justify-between text-xs space-x-2">
                    <span className="text-slate-400 font-mono truncate max-w-[110px]" title={col}>{col}</span>
                    <select
                      value={missingStrategies[col] || 'none'}
                      onChange={(e) => setMissingStrategies({ ...missingStrategies, [col]: e.target.value })}
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:ring-brand-500"
                    >
                      <option value="none">Keep Missing</option>
                      <option value="impute_mean">Mean Imputation</option>
                      <option value="impute_median">Median Imputation</option>
                      <option value="impute_mode">Mode Imputation</option>
                      <option value="drop_row">Drop Row</option>
                      <option value="constant">Fill Constant</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Calculated Column Creator */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <h4 className="text-xs font-bold text-slate-300 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Add Calculated Column</span>
              </h4>

              <div className="space-y-2 text-xs">
                <input
                  type="text"
                  placeholder="New column name (e.g. total_revenue)"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:ring-brand-500"
                />
                <input
                  type="text"
                  placeholder="Formula (e.g. quantity * unit_price)"
                  value={newColFormula}
                  onChange={(e) => setNewColFormula(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 font-mono text-xs focus:ring-brand-500"
                />
                <button
                  onClick={handleAddCalculatedCol}
                  className="w-full flex items-center justify-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700"
                >
                  <Plus className="w-3.5 h-3.5 text-brand-400" />
                  <span>Add Formula</span>
                </button>
              </div>

              {calculatedCols.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  {calculatedCols.map((calc, i) => (
                    <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-900 text-xs font-mono text-slate-300">
                      <span>{calc.newCol} = {calc.formula}</span>
                      <button onClick={() => handleRemoveCalculatedCol(i)} className="text-rose-400 hover:text-rose-300">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Right Column: Data Quality Audit Log & Data Grid */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* Audit Issues Log */}
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Data Quality Issue Audit</span>
            </h3>

            {quality.issues.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>No critical data quality issues detected! Dataset is clean and ready.</span>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {quality.issues.map((issue) => (
                  <div
                    key={issue.id}
                    className={`p-3 rounded-xl border text-xs flex items-start justify-between ${
                      issue.severity === 'high'
                        ? 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                        : issue.severity === 'medium'
                        ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2 font-bold">
                        <span>[{issue.type}]</span>
                        <span className="font-mono text-slate-400">Column: {issue.column}</span>
                      </div>
                      <p className="text-[11px] opacity-90">{issue.message}</p>
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-950/60 border border-slate-800">
                      {issue.severity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Data Table View Controls */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setViewMode('clean')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    viewMode === 'clean' ? 'bg-brand-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Clean Dataset ({dataState.cleanedData ? dataState.cleanedData.length : data.length})
                </button>

                <button
                  onClick={() => setViewMode('raw')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    viewMode === 'raw' ? 'bg-brand-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Raw Dataset ({data.length})
                </button>

                <button
                  onClick={() => setViewMode('star_schema')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    viewMode === 'star_schema' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Star Schema
                </button>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter rows..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:ring-brand-500"
                />
              </div>
            </div>

            {/* Render Data Table */}
            {viewMode !== 'star_schema' ? (
              <div className="data-table-container max-h-96">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th className="w-12 text-center">#</th>
                      {activeColumns.map((col) => (
                        <th key={col}>
                          <div className="flex flex-col">
                            <span>{col}</span>
                            <span className="text-[9px] font-mono text-brand-300 font-normal uppercase">
                              {profiles[col]?.type || 'text'}
                            </span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {displayedRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="text-center font-mono text-slate-500 text-[10px]">
                          {(page - 1) * rowsPerPage + idx + 1}
                        </td>
                        {activeColumns.map((col) => (
                          <td key={col} className={row[col] === null || row[col] === undefined ? 'text-rose-400 italic' : ''}>
                            {row[col] !== null && row[col] !== undefined ? String(row[col]) : 'null'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Star Schema Preview */
              <div className="glass-panel p-6 rounded-2xl space-y-6 border border-slate-800">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Auto-Generated Star Schema Model</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Fact Table Card */}
                  <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-800/60 space-y-2">
                    <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider font-mono">
                      fact_analytics ({starSchema.factTable.length} records)
                    </h4>
                    <p className="text-xs text-slate-400">Stores metrics, measures, and foreign key keys.</p>
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {Object.keys(starSchema.factTable[0] || {}).map(k => (
                        <span key={k} className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-900/60 text-purple-200 border border-purple-700">
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Dimensions Cards */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                      Dimension Tables ({Object.keys(starSchema.dimensions).length})
                    </h4>
                    {Object.entries(starSchema.dimensions).map(([dimName, dimRows]) => (
                      <div key={dimName} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                        <div className="flex justify-between font-mono font-bold text-brand-300">
                          <span>{dimName}</span>
                          <span>{dimRows.length} unique keys</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Pagination Controls */}
            {viewMode !== 'star_schema' && totalPages > 1 && (
              <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
                <span>Showing {(page - 1) * rowsPerPage + 1} to {Math.min(page * rowsPerPage, filteredRows.length)} of {filteredRows.length} rows</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-50 text-slate-200 font-semibold"
                  >
                    Prev
                  </button>
                  <span className="font-mono text-slate-300">Page {page} of {totalPages}</span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-50 text-slate-200 font-semibold"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
