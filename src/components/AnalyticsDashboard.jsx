import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, PieChart as PieIcon, LineChart as LineIcon, Activity, Sparkles, Sliders, Table2 } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Line, Pie, Scatter } from 'react-chartjs-2';
import * as stats from 'simple-statistics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsDashboard({ dataState }) {
  const data = dataState.cleanedData || dataState.data || [];
  const columns = dataState.cleanedColumns || dataState.columns || [];
  const profiles = dataState.profiles || {};

  // Chart Configuration State
  const numericCols = columns.filter(c => profiles[c]?.type === 'numeric');
  const categoricalCols = columns.filter(c => profiles[c]?.type === 'categorical' || profiles[c]?.type === 'text' || profiles[c]?.type === 'datetime' || profiles[c]?.type === 'identifier');

  const [chartType, setChartType] = useState('bar'); // 'bar', 'line', 'pie', 'scatter'
  const [xAxisCol, setXAxisCol] = useState(categoricalCols[0] || columns[0] || '');
  const [yAxisCol, setYAxisCol] = useState(numericCols[0] || columns[1] || '');
  const [aggregation, setAggregation] = useState('sum'); // 'sum', 'mean', 'count', 'max'

  // Summary Metrics Computation
  const metrics = useMemo(() => {
    const res = {};
    numericCols.forEach(col => {
      const vals = data.map(r => Number(r[col])).filter(v => !isNaN(v));
      if (vals.length > 0) {
        res[col] = {
          sum: stats.sum(vals),
          mean: stats.mean(vals),
          median: stats.median(vals),
          min: stats.min(vals),
          max: stats.max(vals),
          std: stats.standardDeviation(vals)
        };
      }
    });
    return res;
  }, [data, numericCols]);

  // Aggregated Data for Charting
  const chartDataPrepared = useMemo(() => {
    if (!xAxisCol || !data.length) return { labels: [], datasets: [] };

    const grouped = {};
    data.forEach(r => {
      const xKey = String(r[xAxisCol] ?? 'Unspecified');
      const yVal = Number(r[yAxisCol]) || 0;
      if (!grouped[xKey]) grouped[xKey] = [];
      grouped[xKey].push(yVal);
    });

    const labels = Object.keys(grouped).slice(0, 15); // Limit to top 15 categories for clean display
    const chartValues = labels.map(label => {
      const vals = grouped[label];
      if (aggregation === 'sum') return stats.sum(vals);
      if (aggregation === 'mean') return stats.mean(vals);
      if (aggregation === 'max') return stats.max(vals);
      if (aggregation === 'count') return vals.length;
      return stats.sum(vals);
    });

    return {
      labels,
      datasets: [
        {
          label: `${aggregation.toUpperCase()} of ${yAxisCol || 'Count'} by ${xAxisCol}`,
          data: chartValues,
          backgroundColor: [
            'rgba(79, 97, 246, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(236, 72, 153, 0.7)',
            'rgba(16, 185, 129, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(168, 85, 247, 0.7)'
          ],
          borderColor: 'rgba(79, 97, 246, 1)',
          borderWidth: 2,
          borderRadius: 8,
          fill: true
        }
      ]
    };
  }, [data, xAxisCol, yAxisCol, aggregation]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#cbd5e1', font: { family: 'Inter', size: 12 } }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    scales: chartType !== 'pie' ? {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } }
    } : {}
  };

  // Generate Automated Insights in Plain English
  const automatedInsights = useMemo(() => {
    const insights = [];

    // Top Category Driver
    if (chartDataPrepared.labels.length > 0) {
      const vals = chartDataPrepared.datasets[0].data;
      const maxVal = Math.max(...vals);
      const topIdx = vals.indexOf(maxVal);
      const topCategory = chartDataPrepared.labels[topIdx];

      insights.push({
        title: `Top Category Driver: ${topCategory}`,
        description: `'${topCategory}' accounts for the highest ${aggregation} of '${yAxisCol}' at ${maxVal.toLocaleString()}.`,
        tag: 'Driver'
      });
    }

    // Numerical Skewness & Spread
    numericCols.slice(0, 2).forEach(col => {
      if (metrics[col]) {
        const m = metrics[col];
        if (m.mean > m.median * 1.25) {
          insights.push({
            title: `Positive Skewness in '${col}'`,
            description: `Mean (${m.mean.toFixed(2)}) is noticeably higher than Median (${m.median.toFixed(2)}), indicating high-value outliers pulling up the average.`,
            tag: 'Distribution'
          });
        }
      }
    });

    // Correlation Discovery between first 2 numeric cols
    if (numericCols.length >= 2) {
      const colA = numericCols[0];
      const colB = numericCols[1];
      const valsA = data.map(r => Number(r[colA])).filter(v => !isNaN(v));
      const valsB = data.map(r => Number(r[colB])).filter(v => !isNaN(v));
      
      const minLen = Math.min(valsA.length, valsB.length);
      if (minLen >= 5) {
        const corr = stats.sampleCorrelation(valsA.slice(0, minLen), valsB.slice(0, minLen));
        if (!isNaN(corr)) {
          insights.push({
            title: `Correlation: ${colA} & ${colB}`,
            description: `Exhibits a ${Math.abs(corr) > 0.7 ? 'strong' : Math.abs(corr) > 0.4 ? 'moderate' : 'weak'} ${corr > 0 ? 'positive' : 'negative'} statistical correlation (${corr.toFixed(2)}).`,
            tag: 'Correlation'
          });
        }
      }
    }

    return insights;
  }, [chartDataPrepared, metrics, numericCols, data, yAxisCol, aggregation]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Top Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-brand-400" />
            <span>Interactive Analytical Insights Studio</span>
          </h1>
          <p className="text-xs text-slate-400">Explore distribution metrics, create customized charts, and analyze business trends.</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {numericCols.slice(0, 4).map(col => {
          const m = metrics[col];
          if (!m) return null;
          return (
            <div key={col} className="glass-panel p-5 rounded-2xl space-y-2 border border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold font-mono">
                <span className="truncate">{col}</span>
                <TrendingUp className="w-4 h-4 text-brand-400" />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">
                {m.sum > 10000 ? m.sum.toLocaleString(undefined, { maximumFractionDigits: 0 }) : m.sum.toFixed(2)}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 font-mono">
                <span>Avg: {m.mean.toFixed(2)}</span>
                <span>Max: {m.max}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Chart Builder Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Visual Chart Controls */}
        <div className="glass-panel p-6 rounded-2xl space-y-6 lg:col-span-1 border border-slate-800">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-brand-400" />
            <span>Chart Controls</span>
          </h3>

          <div className="space-y-4 text-xs">
            {/* Chart Type Selector */}
            <div className="space-y-2">
              <label className="font-semibold text-slate-300">Chart Visualization Type</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'bar', label: 'Bar Chart', icon: BarChart3 },
                  { type: 'line', label: 'Line Trend', icon: LineIcon },
                  { type: 'pie', label: 'Donut/Pie', icon: PieIcon },
                  { type: 'scatter', label: 'Scatter', icon: Activity },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.type}
                      onClick={() => setChartType(item.type)}
                      className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                        chartType === item.type
                          ? 'bg-brand-500 text-white border-brand-400 shadow'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* X Axis Column */}
            <div className="space-y-2">
              <label className="font-semibold text-slate-300">X-Axis (Group Dimension)</label>
              <select
                value={xAxisCol}
                onChange={(e) => setXAxisCol(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-brand-500"
              >
                {columns.map(c => (
                  <option key={c} value={c}>{c} ({profiles[c]?.type})</option>
                ))}
              </select>
            </div>

            {/* Y Axis Column */}
            <div className="space-y-2">
              <label className="font-semibold text-slate-300">Y-Axis (Target Metric)</label>
              <select
                value={yAxisCol}
                onChange={(e) => setYAxisCol(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-brand-500"
              >
                {columns.map(c => (
                  <option key={c} value={c}>{c} ({profiles[c]?.type})</option>
                ))}
              </select>
            </div>

            {/* Aggregation Function */}
            <div className="space-y-2">
              <label className="font-semibold text-slate-300">Aggregation Operation</label>
              <select
                value={aggregation}
                onChange={(e) => setAggregation(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-brand-500"
              >
                <option value="sum">SUM (Total)</option>
                <option value="mean">MEAN (Average)</option>
                <option value="max">MAX (Highest)</option>
                <option value="count">COUNT (Frequency)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Chart Canvas & AI Insights */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* Main Chart Canvas */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                {yAxisCol} by {xAxisCol} ({aggregation.toUpperCase()})
              </h3>
              <span className="text-xs text-slate-400 font-mono">Top {chartDataPrepared.labels.length} Groups</span>
            </div>

            <div className="h-80 w-full pt-2">
              {chartType === 'bar' && <Bar data={chartDataPrepared} options={chartOptions} />}
              {chartType === 'line' && <Line data={chartDataPrepared} options={chartOptions} />}
              {chartType === 'pie' && <Pie data={chartDataPrepared} options={chartOptions} />}
              {chartType === 'scatter' && <Bar data={chartDataPrepared} options={chartOptions} />}
            </div>
          </div>

          {/* AI-Style Insights Cards */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Automated Data Insights</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {automatedInsights.map((insight, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-200">{insight.title}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-500/20 text-brand-300 border border-brand-500/30">
                      {insight.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{insight.description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
