import React from 'react';
import { Database, Sparkles, FileSpreadsheet, BarChart3, Brain, Download, Github, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function Header({ activeTab, setActiveTab, dataState, qualityScore }) {
  const tabs = [
    { id: 'upload', label: '1. Ingest Data', icon: FileSpreadsheet },
    { id: 'clean', label: '2. ETL & Cleaning', icon: Database, badge: dataState?.data ? `${dataState.rowCount} rows` : null },
    { id: 'analytics', label: '3. BI Analytics', icon: BarChart3, disabled: !dataState?.data },
    { id: 'predictive', label: '4. Predictive ML', icon: Brain, disabled: !dataState?.data, highlight: true },
    { id: 'export', label: '5. Export & Code', icon: Download, disabled: !dataState?.data },
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800 bg-slate-950/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-500/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-xl tracking-tight text-white font-mono">Dataflow<span className="gradient-text">X</span></span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">v2.0</span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Universal Browser ETL & Predictive Analytics Platform</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex space-x-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isDisabled = tab.disabled;

              return (
                <button
                  key={tab.id}
                  onClick={() => !isDisabled && setActiveTab(tab.id)}
                  disabled={isDisabled}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/25'
                      : isDisabled
                      ? 'text-slate-600 cursor-not-allowed opacity-50'
                      : 'text-slate-300 hover:text-white hover:bg-slate-850'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : tab.highlight ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                  {tab.badge && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-900/80 text-slate-300 border border-slate-700">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Status Badge & GitHub link */}
          <div className="flex items-center space-x-3">
            {qualityScore !== null && dataState?.data && (
              <div className={`hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                qualityScore >= 80 ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60' :
                qualityScore >= 50 ? 'bg-amber-950/60 text-amber-400 border-amber-800/60' :
                'bg-rose-950/60 text-rose-400 border-rose-800/60'
              }`}>
                {qualityScore >= 80 ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                <span>Data Health: {qualityScore}%</span>
              </div>
            )}

            <a
              href="https://github.com/Hameeem/DataflowX"
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
            >
              <Github className="w-4 h-4 text-slate-400" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>

        </div>
      </div>
    </header>
  );
}
