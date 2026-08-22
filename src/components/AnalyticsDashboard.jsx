import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, PieChart as PieIcon, LineChart as LineIcon, Activity, Sparkles, Sliders, Layers, Flame, Target } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Line, Pie, Radar } from 'react-chartjs-2';
import * as stats from 'simple-statistics';
import { calculateHistoricalTrends, computeParetoDistribution, computeCorrelationMatrix } from '../services/etlEngine';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsDashboard({ dataState }) {
  const data = dataState.cleanedData || dataState.data || [];
  const columns = dataState.cleanedColumns || dataState.columns || [];
  const profiles = dataState.profiles || {};

  const numericCols = columns.filter(c => profiles[c]?.type === 'numeric');
  const dateCols = columns.filter(c => profiles[c]?.type === 'datetime' || c.toLowerCase().includes('date') || c.toLowerCase().includes('month'));
  const categoricalCols = columns.filter(c => profiles[c]?.type === 'categorical' || profiles[c]?.type === 'text' || profiles[c]?.type === 'identifier');

  // Visualization Mode
  const [visualMode, setVisualMode] = useState('historical_trend'); // 'historical_trend', 'pareto_8020', 'correlation_matrix', 'custom_chart', 'radar'

  // Chart Configuration State
  const [chartType, setChartType] = useState('bar');
  const [xAxisCol, setXAxisCol] = useState(dateCols[0] || categoricalCols[0] || columns[0] || '');
  const [yAxisCol, setYAxisCol] = useState(numericCols[0] || columns[1] || '');
  const [aggregation, setAggregation] = useState('sum');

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

  // Historical Trend Calculations
  const historicalTrendData = useMemo(() => {
    return calculateHistoricalTrends(data, xAxisCol, yAxisCol);
  }, [data, xAxisCol, yAxisCol]);

  // Pareto 80/20 Rule Calculations
  const paretoData = useMemo(() => {
    return computeParetoDistribution(data, xAxisCol, yAxisCol);
  }, [data, xAxisCol, yAxisCol]);

  // Correlation Matrix
  const correlationMatrix = useMemo(() => {
    return computeCorrelationMatrix(data, numericCols.slice(0, 6));
  }, [data, numericCols]);

  // Aggregated Data for Custom Chart
  const chartDataPrepared = useMemo(() => {
    if (!xAxisCol || !data.length) return { labels: [], datasets: [] };

    const grouped = {};
    data.forEach(r => {
      const xKey = String(r[xAxisCol] ?? 'Unspecified');
      const yVal = Number(r[yAxisCol]) || 0;
      if (!grouped[xKey]) grouped[xKey] = [];
      grouped[xKey].push(yVal);
    });

    const labels = Object.keys(grouped).slice(0, 15);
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
          label: `${aggregation.toUpperCase()} of ${yAxisCol} by ${xAxisCol}`,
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

  // Historical Moving Averages Chart Setup
  const historicalChartConfig = useMemo(() => {
    if (!historicalTrendData) return null;
    return {
      labels: historicalTrendData.labels,
      datasets: [
        {
          label: `Raw ${yAxisCol}`,
          data: historicalTrendData.rawValues,
          borderColor: 'rgba(79, 97, 246, 0.9)',
          backgroundColor: 'rgba(79, 97, 246, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.3
        },
        {
          label: 'SMA-3 (Short-Term Moving Avg)',
          data: historicalTrendData.sma3,
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2,
          borderDash: [5, 5],
          fill: false,
          tension: 0.4
        },
        {
          label: 'SMA-6 (Long-Term Moving Avg)',
          data: historicalTrendData.sma6,
          borderColor: 'rgba(245, 158, 11, 1)',
          borderWidth: 2.5,
          fill: false,
          tension: 0.4
        }
      ]
    };
  }, [historicalTrendData, yAxisCol]);

  // Pareto Chart Setup
  const paretoChartConfig = useMemo(() => {
    if (!paretoData) return null;
    return {
      labels: paretoData.items.map(i => i.category),
      datasets: [
        {
          type: 'bar',
          label: `Value (${yAxisCol})`,
          data: paretoData.items.map(i => i.value),
          backgroundColor: 'rgba(139, 92, 246, 0.7)',
          borderColor: 'rgba(139, 92, 246, 1)',
          borderRadius: 6,
          yAxisID: 'y'
        },
        {
          type: 'line',
          label: 'Cumulative %',
          data: paretoData.items.map(i => i.cumulativePct),
          borderColor: 'rgba(236, 72, 153, 1)',
          borderWidth: 3,
          fill: false,
          yAxisID: 'y1'
        }
      ]
    };
  }, [paretoData, yAxisCol]);

  const paretoChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { family: 'Inter', size: 12 } } },
      tooltip: { backgroundColor: '#0f172a', titleColor: '#f8fafc', bodyColor: '#cbd5e1' }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
      y: { type: 'linear', position: 'left', ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
      y1: { type: 'linear', position: 'right', min: 0, max: 100, ticks: { color: '#f472b6', callback: (v) => `${v}%` }, grid: { drawOnChartArea: false } }
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { family: 'Inter', size: 12 } } },
      tooltip: { backgroundColor: '#0f172a', titleColor: '#f8fafc', bodyColor: '#cbd5e1' }
    },
    scales: chartType !== 'pie' ? {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } }
    } : {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Top Header & Visual Mode Tabs */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-brand-400" />
            <span>Deep Historical Analytics & Visual Studio</span>
          </h1>
          <p className="text-xs text-slate-400">Discover historical momentum, moving averages, Pareto 80/20 drivers, and correlation heatmaps.</p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'historical_trend', label: 'Historical Trend & SMA', icon: TrendingUp },
            { id: 'pareto_8020', label: 'Pareto 80/20', icon: Target },
            { id: 'correlation_matrix', label: 'Correlation Heatmap', icon: Flame },
            { id: 'custom_chart', label: 'Custom Visuals', icon: Sliders },
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setVisualMode(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  visualMode === tab.id ? 'bg-brand-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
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

      {/* Visual Workspace Switcher */}

      {/* 1. Historical Trend & Moving Averages */}
      {visualMode === 'historical_trend' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>Historical Trend & Moving Average Momentum ({yAxisCol})</span>
                </h3>
                <p className="text-xs text-slate-400">Analyzes long-term growth trajectory smoothed with 3-period and 6-period Simple Moving Averages (SMA).</p>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <select
                  value={xAxisCol}
                  onChange={(e) => setXAxisCol(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  {columns.map(c => <option key={c} value={c}>Time/Dimension: {c}</option>)}
                </select>

                <select
                  value={yAxisCol}
                  onChange={(e) => setYAxisCol(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  {numericCols.map(c => <option key={c} value={c}>Target Metric: {c}</option>)}
                </select>
              </div>
            </div>

            {historicalChartConfig ? (
              <div className="h-80 w-full pt-2">
                <Line data={historicalChartConfig} options={chartOptions} />
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">Select a date/time column to render historical trend analytics.</div>
            )}
          </div>

          {/* Historical Trend Executive Insights */}
          {historicalTrendData?.summary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase">Overall Historical Growth</span>
                <div className={`text-2xl font-extrabold font-mono ${historicalTrendData.summary.totalGrowthPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {historicalTrendData.summary.totalGrowthPct >= 0 ? '+' : ''}{historicalTrendData.summary.totalGrowthPct}%
                </div>
                <p className="text-[11px] text-slate-400">Momentum: <strong className="text-white">{historicalTrendData.summary.momentum}</strong></p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase">Peak Growth Surge</span>
                <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                  +{historicalTrendData.summary.highestGrowthPct}%
                </div>
                <p className="text-[11px] text-slate-400">Recorded in: <strong className="text-white">{historicalTrendData.summary.highestGrowthPeriod}</strong></p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase">Lowest Growth Dip</span>
                <div className="text-2xl font-extrabold text-rose-400 font-mono">
                  {historicalTrendData.summary.lowestGrowthPct}%
                </div>
                <p className="text-[11px] text-slate-400">Recorded in: <strong className="text-white">{historicalTrendData.summary.lowestGrowthPeriod}</strong></p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Pareto 80/20 Rule Distribution */}
      {visualMode === 'pareto_8020' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
                  <Target className="w-4 h-4 text-purple-400" />
                  <span>Pareto 80/20 Rule Distribution ({yAxisCol} by {xAxisCol})</span>
                </h3>
                <p className="text-xs text-slate-400">Identifies the vital 20% of category drivers contributing 80% of total cumulative volume.</p>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <select
                  value={xAxisCol}
                  onChange={(e) => setXAxisCol(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  {columns.map(c => <option key={c} value={c}>Category: {c}</option>)}
                </select>

                <select
                  value={yAxisCol}
                  onChange={(e) => setYAxisCol(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  {numericCols.map(c => <option key={c} value={c}>Metric: {c}</option>)}
                </select>
              </div>
            </div>

            {paretoChartConfig ? (
              <div className="h-80 w-full pt-2">
                <Bar data={paretoChartConfig} options={paretoChartOptions} />
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">Insufficient categorical data for Pareto analysis.</div>
            )}
          </div>

          {paretoData && (
            <div className="p-5 rounded-2xl bg-purple-950/30 border border-purple-800/60 flex items-center justify-between text-xs">
              <div className="space-y-1">
                <span className="font-bold text-purple-300 text-sm">Pareto 80/20 Insight</span>
                <p className="text-slate-300">
                  Just <strong className="text-white font-mono">{paretoData.vitalFewCount} out of {paretoData.totalCategories} categories ({paretoData.vitalFewPct}%)</strong> drive 80% of total '{yAxisCol}'.
                </p>
              </div>
              <span className="text-2xl font-extrabold text-purple-400 font-mono bg-purple-900/50 px-4 py-2 rounded-xl border border-purple-700">
                80 / 20 Rule
              </span>
            </div>
          )}
        </div>
      )}

      {/* 3. Statistical Correlation Heatmap Grid */}
      {visualMode === 'correlation_matrix' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Statistical Correlation Matrix Heatmap</span>
            </h3>

            {correlationMatrix ? (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-center border-collapse">
                  <thead>
                    <tr>
                      <th className="p-3 text-xs font-mono text-slate-400 border-b border-slate-800">Feature</th>
                      {Object.keys(correlationMatrix).map(col => (
                        <th key={col} className="p-3 text-xs font-mono text-slate-300 font-bold border-b border-slate-800 truncate max-w-[100px]">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(correlationMatrix).map(([rowCol, rowVals]) => (
                      <tr key={rowCol}>
                        <td className="p-3 text-xs font-mono font-bold text-slate-300 text-left border-r border-slate-800">
                          {rowCol}
                        </td>
                        {Object.entries(rowVals).map(([col, val]) => {
                          const absVal = Math.abs(val);
                          const isSelf = rowCol === col;
                          const bg = isSelf
                            ? 'bg-slate-800 text-slate-400'
                            : val > 0.5
                            ? 'bg-emerald-950/80 text-emerald-300 font-bold border border-emerald-800/60'
                            : val < -0.5
                            ? 'bg-rose-950/80 text-rose-300 font-bold border border-rose-800/60'
                            : 'bg-slate-900/60 text-slate-300';

                          return (
                            <td key={col} className={`p-3 text-xs font-mono rounded-lg transition-colors ${bg}`}>
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">At least 2 numeric features required for correlation heatmap.</div>
            )}
          </div>
        </div>
      )}

      {/* 4. Custom Chart Builder */}
      {visualMode === 'custom_chart' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="glass-panel p-6 rounded-2xl space-y-6 lg:col-span-1 border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-brand-400" />
              <span>Custom Chart Controls</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div className="space-y-2">
                <label className="font-semibold text-slate-300">Chart Visualization Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { type: 'bar', label: 'Bar Chart', icon: BarChart3 },
                    { type: 'line', label: 'Line Trend', icon: LineIcon },
                    { type: 'pie', label: 'Donut/Pie', icon: PieIcon },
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

              <div className="space-y-2">
                <label className="font-semibold text-slate-300">X-Axis Dimension</label>
                <select
                  value={xAxisCol}
                  onChange={(e) => setXAxisCol(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  {columns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="font-semibold text-slate-300">Y-Axis Metric</label>
                <select
                  value={yAxisCol}
                  onChange={(e) => setYAxisCol(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  {columns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="font-semibold text-slate-300">Aggregation</label>
                <select
                  value={aggregation}
                  onChange={(e) => setAggregation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200"
                >
                  <option value="sum">SUM (Total)</option>
                  <option value="mean">MEAN (Average)</option>
                  <option value="max">MAX (Highest)</option>
                  <option value="count">COUNT (Frequency)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 lg:col-span-2 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              {yAxisCol} by {xAxisCol} ({aggregation.toUpperCase()})
            </h3>

            <div className="h-80 w-full pt-2">
              {chartType === 'bar' && <Bar data={chartDataPrepared} options={chartOptions} />}
              {chartType === 'line' && <Line data={chartDataPrepared} options={chartOptions} />}
              {chartType === 'pie' && <Pie data={chartDataPrepared} options={chartOptions} />}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
