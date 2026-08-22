import React, { useState, useEffect, useMemo } from 'react';
import { Brain, Sparkles, Play, Target, Gauge, Sliders, CheckCircle2, TrendingUp, Users, Cpu, ArrowRight, Layers } from 'lucide-react';
import { trainPredictiveModel, runKMeansClustering, generateTimeSeriesForecast, decomposeTimeSeries } from '../services/mlEngine';
import { Line } from 'react-chartjs-2';

export default function PredictiveStudio({ dataState }) {
  const data = dataState.cleanedData || dataState.data || [];
  const columns = dataState.cleanedColumns || dataState.columns || [];
  const profiles = dataState.profiles || {};

  const numericCols = columns.filter(c => profiles[c]?.type === 'numeric');
  const dateCols = columns.filter(c => profiles[c]?.type === 'datetime' || c.toLowerCase().includes('date') || c.toLowerCase().includes('month'));

  // ML State
  const [targetCol, setTargetCol] = useState(numericCols[0] || columns[0] || '');
  const [selectedFeatures, setSelectedFeatures] = useState(
    columns.filter(c => c !== targetCol).slice(0, 4)
  );

  const [modelResult, setModelResult] = useState(null);
  const [isTraining, setIsTraining] = useState(false);
  const [mlError, setMlError] = useState(null);

  // What-If Simulator Inputs
  const [simulatorInputs, setSimulatorInputs] = useState({});
  const [simulatedPrediction, setSimulatedPrediction] = useState(null);

  // Active Sub-Tab State
  const [activeTab, setActiveTab] = useState('supervised'); // 'supervised', 'decomposition', 'clustering', 'forecasting'
  const [clusterK, setClusterK] = useState(3);
  const [clusteringResult, setClusteringResult] = useState(null);

  // Time-Series Forecast State
  const [dateCol, setDateCol] = useState(dateCols[0] || columns[0] || '');
  const [forecastValCol, setForecastValCol] = useState(numericCols[0] || '');
  const [forecastResult, setForecastResult] = useState(null);

  // Auto-train model when target or features change
  useEffect(() => {
    if (targetCol && selectedFeatures.length > 0 && data.length >= 5) {
      handleTrainModel();
    }
  }, [targetCol]);

  const handleTrainModel = () => {
    setIsTraining(true);
    setMlError(null);
    try {
      const trained = trainPredictiveModel(data, targetCol, selectedFeatures);
      setModelResult(trained);

      const initialSim = {};
      trained.featureNames.forEach(f => {
        initialSim[f] = 0;
      });
      setSimulatorInputs(initialSim);
      if (trained.predict) {
        setSimulatedPrediction(trained.predict(initialSim));
      }
    } catch (err) {
      setMlError(err.message || 'Failed to train predictive model.');
      setModelResult(null);
    } finally {
      setIsTraining(false);
    }
  };

  const toggleFeature = (col) => {
    if (selectedFeatures.includes(col)) {
      setSelectedFeatures(selectedFeatures.filter(c => c !== col));
    } else {
      setSelectedFeatures([...selectedFeatures, col]);
    }
  };

  const handleSimulatorInputChange = (featureName, value) => {
    const updated = { ...simulatorInputs, [featureName]: Number(value) };
    setSimulatorInputs(updated);
    if (modelResult && modelResult.predict) {
      setSimulatedPrediction(modelResult.predict(updated));
    }
  };

  const handleRunClustering = () => {
    if (numericCols.length === 0) return;
    const res = runKMeansClustering(data, numericCols.slice(0, 5), clusterK);
    setClusteringResult(res);
  };

  const handleRunForecast = () => {
    if (!dateCol || !forecastValCol) return;
    const res = generateTimeSeriesForecast(data, dateCol, forecastValCol, 6);
    setForecastResult(res);
  };

  // Time-Series Decomposition Data
  const decompositionData = useMemo(() => {
    return decomposeTimeSeries(data, dateCol, forecastValCol);
  }, [data, dateCol, forecastValCol]);

  const decompositionChartConfig = useMemo(() => {
    if (!decompositionData) return null;
    return {
      labels: decompositionData.labels,
      datasets: [
        {
          label: 'Actual Data',
          data: decompositionData.actual,
          borderColor: 'rgba(79, 97, 246, 0.8)',
          backgroundColor: 'rgba(79, 97, 246, 0.1)',
          borderWidth: 2,
          fill: true
        },
        {
          label: 'Estimated Trend Line',
          data: decompositionData.trendLine,
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2.5,
          borderDash: [4, 4],
          fill: false
        },
        {
          label: 'Seasonal Pattern',
          data: decompositionData.seasonalComponent,
          borderColor: 'rgba(245, 158, 11, 1)',
          borderWidth: 2,
          fill: false
        }
      ]
    };
  }, [decompositionData]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#cbd5e1', font: { family: 'Inter', size: 12 } } },
      tooltip: { backgroundColor: '#0f172a', titleColor: '#f8fafc', bodyColor: '#cbd5e1' }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(51, 65, 85, 0.3)' } }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <Brain className="w-6 h-6 text-purple-400" />
            <span>Browser Predictive Machine Learning Studio</span>
          </h1>
          <p className="text-xs text-slate-400">Train regression, classification, time-series decomposition, and clustering models in browser memory.</p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 mt-3 sm:mt-0">
          <button
            onClick={() => setActiveTab('supervised')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'supervised' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Predictive ML
          </button>
          <button
            onClick={() => setActiveTab('decomposition')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'decomposition' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Trend Decomposition
          </button>
          <button
            onClick={() => { setActiveTab('clustering'); handleRunClustering(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'clustering' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Customer Segmentation
          </button>
          <button
            onClick={() => { setActiveTab('forecasting'); handleRunForecast(); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'forecasting' ? 'bg-purple-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Trajectory Forecast
          </button>
        </div>
      </div>

      {activeTab === 'supervised' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="glass-panel p-6 rounded-2xl space-y-6 lg:col-span-1 border border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
              <Target className="w-4 h-4 text-purple-400" />
              <span>Model Configuration</span>
            </h3>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-300">1. Target Variable (What to Predict)</label>
              <select
                value={targetCol}
                onChange={(e) => setTargetCol(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 font-bold focus:ring-purple-500"
              >
                {columns.map(c => (
                  <option key={c} value={c}>{c} ({profiles[c]?.type})</option>
                ))}
              </select>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-300">2. Predictor Features (Select Input Signals)</label>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {columns.filter(c => c !== targetCol).map(c => (
                  <label
                    key={c}
                    className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition-all ${
                      selectedFeatures.includes(c)
                        ? 'bg-purple-950/40 border-purple-800 text-purple-200'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="font-mono">{c}</span>
                    <input
                      type="checkbox"
                      checked={selectedFeatures.includes(c)}
                      onChange={() => toggleFeature(c)}
                      className="rounded bg-slate-800 border-slate-700 text-purple-500 w-4 h-4"
                    />
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleTrainModel}
              disabled={isTraining || selectedFeatures.length === 0}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-lg shadow-purple-600/25 transition-all disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>{isTraining ? 'Training Model...' : 'Train ML Model'}</span>
            </button>
          </div>

          <div className="space-y-6 lg:col-span-2">
            {mlError && (
              <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
                ⚠️ {mlError}
              </div>
            )}

            {modelResult && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="glass-panel p-5 rounded-2xl space-y-1 border border-slate-800">
                    <span className="text-xs text-slate-400 font-semibold uppercase">Model Architecture</span>
                    <div className="text-xl font-bold text-white flex items-center space-x-2">
                      <Cpu className="w-5 h-5 text-purple-400" />
                      <span>{modelResult.type}</span>
                    </div>
                  </div>

                  {modelResult.type === 'Regression' ? (
                    <>
                      <div className="glass-panel p-5 rounded-2xl space-y-1 border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold uppercase">R² Accuracy Score</span>
                        <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                          {(modelResult.metrics.r2 * 100).toFixed(1)}%
                        </div>
                      </div>

                      <div className="glass-panel p-5 rounded-2xl space-y-1 border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold uppercase">RMSE Error Metric</span>
                        <div className="text-2xl font-extrabold text-amber-400 font-mono">
                          {modelResult.metrics.rmse}
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="glass-panel p-5 rounded-2xl space-y-1 border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold uppercase">Accuracy Rate</span>
                        <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                          {modelResult.metrics.accuracy}%
                        </div>
                      </div>

                      <div className="glass-panel p-5 rounded-2xl space-y-1 border border-slate-800">
                        <span className="text-xs text-slate-400 font-semibold uppercase">F1 Metric Score</span>
                        <div className="text-2xl font-extrabold text-purple-400 font-mono">
                          {modelResult.metrics.f1Score}%
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Top Predictor Features (Feature Importance)
                  </h3>

                  <div className="space-y-3 pt-2">
                    {modelResult.featureImportance.map((item) => (
                      <div key={item.feature} className="space-y-1 text-xs">
                        <div className="flex justify-between font-mono">
                          <span className="text-slate-300 font-bold">{item.feature}</span>
                          <span className="text-purple-300">{item.importance}% weight</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-500"
                            style={{ width: `${Math.max(5, item.importance)}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel p-6 rounded-2xl space-y-4 border border-purple-900/40 bg-purple-950/10">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                      <Sliders className="w-4 h-4 text-purple-400" />
                      <span>Interactive What-If Scenario Simulator</span>
                    </h3>
                    <span className="text-xs text-purple-300 font-mono">Real-time Inference</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    {modelResult.featureNames.map((fName) => (
                      <div key={fName} className="space-y-1 text-xs">
                        <label className="text-slate-300 font-mono">{fName}</label>
                        <input
                          type="number"
                          value={simulatorInputs[fName] ?? 0}
                          onChange={(e) => handleSimulatorInputChange(fName, e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200 font-mono text-xs focus:ring-purple-500"
                        />
                      </div>
                    ))}
                  </div>

                  {simulatedPrediction !== null && (
                    <div className="pt-4 border-t border-purple-900/60 flex items-center justify-between">
                      <span className="text-xs text-slate-300 font-semibold">Predicted Outcome for Target '{targetCol}':</span>
                      <span className="text-2xl font-extrabold text-emerald-400 font-mono bg-slate-950 px-4 py-1 rounded-xl border border-emerald-800/60">
                        {typeof simulatedPrediction === 'object'
                          ? `${simulatedPrediction.predictedClass} (${simulatedPrediction.probability}% prob)`
                          : simulatedPrediction}
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Prophet-Style Time Series Decomposition Tab */}
      {activeTab === 'decomposition' && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span>Time-Series Trend Decomposition (Trend + Seasonality + Noise)</span>
                </h3>
                <p className="text-xs text-slate-400">Decomposes historical values into baseline trend lines and cyclical seasonal patterns.</p>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <select
                  value={dateCol}
                  onChange={(e) => setDateCol(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  {columns.map(c => <option key={c} value={c}>Time: {c}</option>)}
                </select>

                <select
                  value={forecastValCol}
                  onChange={(e) => setForecastValCol(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
                >
                  {numericCols.map(c => <option key={c} value={c}>Metric: {c}</option>)}
                </select>
              </div>
            </div>

            {decompositionChartConfig ? (
              <div className="h-80 w-full pt-2">
                <Line data={decompositionChartConfig} options={chartOptions} />
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">Requires a chronological date and numeric metric column.</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'clustering' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between glass-panel p-6 rounded-2xl border border-slate-800">
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                K-Means Unsupervised Customer Segmentation
              </h3>
              <p className="text-xs text-slate-400">Groups your dataset into distinct clusters based on mathematical feature proximity.</p>
            </div>

            <div className="flex items-center space-x-3">
              <span className="text-xs text-slate-300">Cluster Count (k):</span>
              <select
                value={clusterK}
                onChange={(e) => { setClusterK(Number(e.target.value)); handleRunClustering(); }}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200 text-xs font-bold"
              >
                <option value={2}>2 Clusters</option>
                <option value={3}>3 Clusters</option>
                <option value={4}>4 Clusters</option>
                <option value={5}>5 Clusters</option>
              </select>
            </div>
          </div>

          {clusteringResult && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clusteringResult.clusterProfiles.map((profile, i) => (
                <div key={i} className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-purple-300 font-mono">{profile.clusterName}</h4>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                      {profile.size} items ({profile.percentage}%)
                    </span>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-800 text-xs font-mono">
                    {Object.entries(profile.features).map(([feat, val]) => (
                      <div key={feat} className="flex justify-between text-slate-400">
                        <span>{feat}:</span>
                        <span className="text-slate-100 font-bold">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'forecasting' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between glass-panel p-6 rounded-2xl border border-slate-800 gap-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Exponential Smoothing Trajectory Forecasting
              </h3>
              <p className="text-xs text-slate-400">Projects future trend points for metric streams over future periods.</p>
            </div>

            <div className="flex items-center space-x-2 text-xs">
              <select
                value={dateCol}
                onChange={(e) => setDateCol(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
              >
                {columns.map(c => <option key={c} value={c}>Date: {c}</option>)}
              </select>

              <select
                value={forecastValCol}
                onChange={(e) => setForecastValCol(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-slate-200"
              >
                {numericCols.map(c => <option key={c} value={c}>Metric: {c}</option>)}
              </select>

              <button
                onClick={handleRunForecast}
                className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs"
              >
                Forecast
              </button>
            </div>
          </div>

          {forecastResult && (
            <div className="glass-panel p-6 rounded-2xl space-y-4 border border-slate-800">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                Projected Horizons (6 Months Ahead)
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {forecastResult.forecasts.map((f, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
                    <div className="text-[10px] text-slate-500 font-mono">{f.date}</div>
                    <div className="text-lg font-bold text-emerald-400 font-mono">{f.forecast}</div>
                    <div className="text-[9px] text-slate-400">Range: [{f.lowerBound} - {f.upperBound}]</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
