import * as stats from 'simple-statistics';

/**
 * Trains a browser-native Predictive Model based on selected target and feature columns
 */
export function trainPredictiveModel(data, targetCol, featureCols, modelType = 'auto') {
  if (!data || data.length === 0 || !targetCol || !featureCols || featureCols.length === 0) {
    throw new Error('Please select a target variable and at least one feature column.');
  }

  const cleanDataset = data.filter(row => {
    if (row[targetCol] === null || row[targetCol] === undefined || row[targetCol] === '') return false;
    return featureCols.every(col => row[col] !== null && row[col] !== undefined && row[col] !== '');
  });

  if (cleanDataset.length < 5) {
    throw new Error(`Insufficient data for machine learning model training (${cleanDataset.length} valid rows found, minimum 5 required).`);
  }

  const targetValues = cleanDataset.map(r => r[targetCol]);
  const isNumericTarget = targetValues.every(v => typeof v === 'number' || (!isNaN(Number(v)) && String(v).trim() !== ''));

  const uniqueTargetCount = new Set(targetValues.map(v => String(v))).size;
  const isClassification = !isNumericTarget || (uniqueTargetCount <= 5 && targetValues.every(v => v === 0 || v === 1 || v === '0' || v === '1' || typeof v === 'boolean'));

  if (isClassification || modelType === 'classification') {
    return trainClassificationModel(cleanDataset, targetCol, featureCols);
  } else {
    return trainRegressionModel(cleanDataset, targetCol, featureCols);
  }
}

/**
 * Multiple Linear Regression Engine
 */
function trainRegressionModel(data, targetCol, featureCols) {
  const processedData = prepareFeatureMatrix(data, featureCols);
  const X = processedData.matrix;
  const featureNames = processedData.featureNames;
  const y = data.map(r => Number(r[targetCol]));

  const X_with_intercept = X.map(row => [1, ...row]);

  let beta;
  try {
    const XT = transposeMatrix(X_with_intercept);
    const XTX = multiplyMatrices(XT, X_with_intercept);
    const XTX_inv = invertMatrix(XTX);
    const XTy = multiplyMatrixVector(XT, y);
    beta = multiplyVector(XTX_inv, XTy);
  } catch (err) {
    beta = univariateRegressionFallback(X_with_intercept, y);
  }

  const predictions = [];
  let ssRes = 0;
  let ssTot = 0;
  let absErrors = [];
  let squaredErrors = [];

  const yMean = stats.mean(y);

  data.forEach((row, i) => {
    const rowX = [1, ...X[i]];
    const pred = rowX.reduce((acc, val, idx) => acc + val * (beta[idx] || 0), 0);
    const actual = y[i];

    predictions.push({ actual, predicted: Number(pred.toFixed(2)), error: Number((pred - actual).toFixed(2)) });
    
    ssRes += Math.pow(actual - pred, 2);
    ssTot += Math.pow(actual - yMean, 2);
    absErrors.push(Math.abs(pred - actual));
    squaredErrors.push(Math.pow(pred - actual, 2));
  });

  const r2 = ssTot !== 0 ? Math.max(0, Math.min(1, 1 - (ssRes / ssTot))) : 1;
  const mae = stats.mean(absErrors);
  const rmse = Math.sqrt(stats.mean(squaredErrors));

  const weights = beta.slice(1);
  const totalWeight = weights.reduce((acc, w) => acc + Math.abs(w), 0) || 1;
  const featureImportance = featureNames.map((name, i) => ({
    feature: name,
    importance: Math.round((Math.abs(weights[i] || 0) / totalWeight) * 100),
    coefficient: Number((weights[i] || 0).toFixed(4))
  })).sort((a, b) => b.importance - a.importance);

  return {
    type: 'Regression',
    targetCol,
    featureCols,
    featureNames,
    coefficients: beta,
    metrics: {
      r2: Number(r2.toFixed(4)),
      mae: Number(mae.toFixed(2)),
      rmse: Number(rmse.toFixed(2)),
      sampleCount: data.length
    },
    featureImportance,
    predictions: predictions.slice(0, 50),
    predict: (inputObj) => {
      const inputVector = featureNames.map(fName => Number(inputObj[fName]) || 0);
      const rowX = [1, ...inputVector];
      return Number(rowX.reduce((acc, val, idx) => acc + val * (beta[idx] || 0), 0).toFixed(2));
    }
  };
}

/**
 * Logistic & Decision Classifier Engine
 */
function trainClassificationModel(data, targetCol, featureCols) {
  const processedData = prepareFeatureMatrix(data, featureCols);
  const X = processedData.matrix;
  const featureNames = processedData.featureNames;
  
  const rawY = data.map(r => String(r[targetCol]));
  const classes = Array.from(new Set(rawY));
  const positiveClass = classes.length === 2 ? classes[1] : classes[0];
  
  const yBinary = rawY.map(v => (v === positiveClass ? 1 : 0));
  
  const numFeatures = featureNames.length;
  let weights = new Array(numFeatures).fill(0);
  let bias = 0;
  const learningRate = 0.05;
  const epochs = 150;

  for (let epoch = 0; epoch < epochs; epoch++) {
    for (let i = 0; i < X.length; i++) {
      const z = dotProduct(weights, X[i]) + bias;
      const predProb = sigmoid(z);
      const error = predProb - yBinary[i];

      for (let j = 0; j < numFeatures; j++) {
        weights[j] -= learningRate * error * X[i][j];
      }
      bias -= learningRate * error;
    }
  }

  let truePos = 0, falsePos = 0, trueNeg = 0, falseNeg = 0;
  const predictions = [];

  data.forEach((row, i) => {
    const z = dotProduct(weights, X[i]) + bias;
    const prob = sigmoid(z);
    const predictedClass = prob >= 0.5 ? positiveClass : (classes.find(c => c !== positiveClass) || 'Other');
    const actualClass = rawY[i];

    predictions.push({ actual: actualClass, predicted: predictedClass, probability: Number(prob.toFixed(2)) });

    if (actualClass === positiveClass && predictedClass === positiveClass) truePos++;
    else if (actualClass !== positiveClass && predictedClass === positiveClass) falsePos++;
    else if (actualClass !== positiveClass && predictedClass !== positiveClass) trueNeg++;
    else if (actualClass === positiveClass && predictedClass !== positiveClass) falseNeg++;
  });

  const total = data.length;
  const accuracy = total > 0 ? (truePos + trueNeg) / total : 1;
  const precision = (truePos + falsePos) > 0 ? truePos / (truePos + falsePos) : 1;
  const recall = (truePos + falseNeg) > 0 ? truePos / (truePos + falseNeg) : 1;
  const f1 = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 1;

  const featureImportance = featureNames.map((name, i) => ({
    feature: name,
    importance: Math.round((Math.abs(weights[i]) / (weights.reduce((a, b) => a + Math.abs(b), 0) || 1)) * 100),
    weight: Number(weights[i].toFixed(4))
  })).sort((a, b) => b.importance - a.importance);

  return {
    type: 'Classification',
    targetCol,
    featureCols,
    featureNames,
    classes,
    positiveClass,
    metrics: {
      accuracy: Number((accuracy * 100).toFixed(1)),
      precision: Number((precision * 100).toFixed(1)),
      recall: Number((recall * 100).toFixed(1)),
      f1Score: Number((f1 * 100).toFixed(1)),
      sampleCount: total
    },
    confusionMatrix: {
      truePos, falsePos, trueNeg, falseNeg
    },
    featureImportance,
    predictions: predictions.slice(0, 50),
    predict: (inputObj) => {
      const inputVector = featureNames.map(fName => Number(inputObj[fName]) || 0);
      const z = dotProduct(weights, inputVector) + bias;
      const prob = sigmoid(z);
      return {
        predictedClass: prob >= 0.5 ? positiveClass : (classes.find(c => c !== positiveClass) || '0'),
        probability: Number((prob * 100).toFixed(1))
      };
    }
  };
}

/**
 * Prophet-Style Time-Series Decomposition (Trend + Seasonality + Noise)
 */
export function decomposeTimeSeries(data, dateCol, valueCol) {
  if (!data || data.length < 6 || !dateCol || !valueCol) return null;

  const timeData = data
    .map(r => ({ dateStr: String(r[dateCol] || r.month_name || ''), val: Number(r[valueCol]) || 0 }))
    .filter(r => r.dateStr !== '' && !isNaN(r.val));

  if (timeData.length < 6) return null;

  const rawValues = timeData.map(r => r.val);

  // 1. Calculate Linear Trend Line via Simple Regression
  const xIndices = rawValues.map((_, i) => i + 1);
  const xMean = stats.mean(xIndices);
  const yMean = stats.mean(rawValues);

  let num = 0, den = 0;
  xIndices.forEach((x, i) => {
    num += (x - xMean) * (rawValues[i] - yMean);
    den += Math.pow(x - xMean, 2);
  });

  const slope = den !== 0 ? num / den : 0;
  const intercept = yMean - slope * xMean;

  const trendLine = xIndices.map(x => Number((slope * x + intercept).toFixed(2)));

  // 2. Detrended values (Seasonal + Residual)
  const detrended = rawValues.map((y, i) => y - trendLine[i]);

  // 3. Estimate Seasonality (Periodicity assumption 4/12)
  const period = Math.min(12, Math.max(3, Math.floor(rawValues.length / 2)));
  const seasonalPattern = new Array(period).fill(0);
  const counts = new Array(period).fill(0);

  detrended.forEach((val, i) => {
    const idx = i % period;
    seasonalPattern[idx] += val;
    counts[idx]++;
  });

  const seasonalComponent = detrended.map((_, i) => {
    const idx = i % period;
    const avg = counts[idx] > 0 ? seasonalPattern[idx] / counts[idx] : 0;
    return Number(avg.toFixed(2));
  });

  // 4. Residual Noise (Actual - Trend - Seasonal)
  const residualNoise = rawValues.map((y, i) => Number((y - trendLine[i] - seasonalComponent[i]).toFixed(2)));

  return {
    labels: timeData.map(r => r.dateStr),
    actual: rawValues,
    trendLine,
    seasonalComponent,
    residualNoise
  };
}

/**
 * K-Means Clustering Algorithm for Unsupervised Customer & Data Segmentation
 */
export function runKMeansClustering(data, featureCols, k = 3) {
  if (!data || data.length === 0 || !featureCols || featureCols.length === 0) {
    return null;
  }

  const points = data.map(r => featureCols.map(c => Number(r[c]) || 0));
  
  const minMax = featureCols.map((_, colIdx) => {
    const vals = points.map(p => p[colIdx]);
    return { min: Math.min(...vals), max: Math.max(...vals) };
  });

  const normalizedPoints = points.map(p => p.map((val, idx) => {
    const range = minMax[idx].max - minMax[idx].min;
    return range === 0 ? 0 : (val - minMax[idx].min) / range;
  }));

  let centroids = normalizedPoints.slice(0, Math.min(k, normalizedPoints.length));
  let assignments = new Array(data.length).fill(0);
  let iterations = 0;
  let changed = true;

  while (changed && iterations < 20) {
    changed = false;
    iterations++;

    normalizedPoints.forEach((point, i) => {
      let minDist = Infinity;
      let nearestCluster = 0;

      centroids.forEach((centroid, cIdx) => {
        const dist = euclideanDistance(point, centroid);
        if (dist < minDist) {
          minDist = dist;
          nearestCluster = cIdx;
        }
      });

      if (assignments[i] !== nearestCluster) {
        assignments[i] = nearestCluster;
        changed = true;
      }
    });

    const newCentroids = Array.from({ length: k }, () => new Array(featureCols.length).fill(0));
    const counts = new Array(k).fill(0);

    normalizedPoints.forEach((point, i) => {
      const cIdx = assignments[i];
      counts[cIdx]++;
      point.forEach((val, fIdx) => {
        newCentroids[cIdx][fIdx] += val;
      });
    });

    centroids = newCentroids.map((c, cIdx) => {
      const count = counts[cIdx] || 1;
      return c.map(val => val / count);
    });
  }

  const displayCentroids = centroids.map(c => c.map((val, fIdx) => {
    return Number((val * (minMax[fIdx].max - minMax[fIdx].min) + minMax[fIdx].min).toFixed(2));
  }));

  const clusterCounts = new Array(k).fill(0);
  assignments.forEach(a => clusterCounts[a]++);

  return {
    k,
    assignments,
    centroids: displayCentroids,
    clusterCounts,
    clusterProfiles: displayCentroids.map((c, i) => ({
      clusterName: `Segment ${i + 1}`,
      size: clusterCounts[i],
      percentage: Number(((clusterCounts[i] / data.length) * 100).toFixed(1)),
      features: featureCols.reduce((acc, col, idx) => {
        acc[col] = c[idx];
        return acc;
      }, {})
    }))
  };
}

/**
 * Time Series Forecasting Engine (Holt Exponential Smoothing)
 */
export function generateTimeSeriesForecast(data, dateCol, valueCol, periodsAhead = 6) {
  if (!dateCol || !valueCol || !data || data.length < 3) return null;

  const timeData = data
    .map(r => ({ date: new Date(r[dateCol]), val: Number(r[valueCol]) }))
    .filter(r => !isNaN(r.date.getTime()) && !isNaN(r.val))
    .sort((a, b) => a.date - b.date);

  if (timeData.length < 3) return null;

  const y = timeData.map(r => r.val);
  const alpha = 0.4;
  const beta = 0.2;

  let level = y[0];
  let trend = y[1] - y[0];
  const history = [{ date: timeData[0].date.toISOString().split('T')[0], actual: y[0], forecast: y[0] }];

  for (let i = 1; i < y.length; i++) {
    const prevLevel = level;
    level = alpha * y[i] + (1 - alpha) * (level + trend);
    trend = beta * (level - prevLevel) + (1 - beta) * trend;

    history.push({
      date: timeData[i].date.toISOString().split('T')[0],
      actual: y[i],
      forecast: Number((level + trend).toFixed(2))
    });
  }

  const lastDate = timeData[timeData.length - 1].date;
  const forecasts = [];

  for (let h = 1; h <= periodsAhead; h++) {
    const futureDate = new Date(lastDate);
    futureDate.setDate(futureDate.getDate() + h * 30);
    const futureVal = level + h * trend;

    forecasts.push({
      date: futureDate.toISOString().split('T')[0],
      forecast: Number(Math.max(0, futureVal).toFixed(2)),
      lowerBound: Number(Math.max(0, futureVal * 0.85).toFixed(2)),
      upperBound: Number((futureVal * 1.15).toFixed(2))
    });
  }

  return {
    history,
    forecasts
  };
}

function prepareFeatureMatrix(data, featureCols) {
  const featureNames = [];
  const matrix = [];

  const colTypes = {};
  featureCols.forEach(col => {
    const sample = data.find(r => r[col] !== null && r[col] !== undefined)?.[col];
    colTypes[col] = (typeof sample === 'number' || (!isNaN(Number(sample)) && String(sample).trim() !== '')) ? 'num' : 'cat';
  });

  featureCols.forEach(col => {
    if (colTypes[col] === 'num') {
      featureNames.push(col);
    } else {
      const uniqueVals = Array.from(new Set(data.map(r => String(r[col]))));
      uniqueVals.slice(0, 5).forEach(val => {
        featureNames.push(`${col}_${val}`);
      });
    }
  });

  data.forEach(row => {
    const rowVec = [];
    featureCols.forEach(col => {
      if (colTypes[col] === 'num') {
        rowVec.push(Number(row[col]) || 0);
      } else {
        const uniqueVals = Array.from(new Set(data.map(r => String(r[col])))).slice(0, 5);
        uniqueVals.forEach(val => {
          rowVec.push(String(row[col]) === val ? 1 : 0);
        });
      }
    });
    matrix.push(rowVec);
  });

  return { matrix, featureNames };
}

function sigmoid(z) {
  return 1 / (1 + Math.exp(-Math.max(-10, Math.min(10, z))));
}

function dotProduct(vecA, vecB) {
  return vecA.reduce((sum, val, i) => sum + val * (vecB[i] || 0), 0);
}

function euclideanDistance(a, b) {
  return Math.sqrt(a.reduce((sum, val, i) => sum + Math.pow(val - (b[i] || 0), 2), 0));
}

function transposeMatrix(A) {
  return A[0].map((_, colIdx) => A.map(row => row[colIdx]));
}

function multiplyMatrices(A, B) {
  return A.map(rowA => 
    B[0].map((_, colIdxB) => 
      rowA.reduce((sum, valA, rowIdxA) => sum + valA * B[rowIdxA][colIdxB], 0)
    )
  );
}

function multiplyMatrixVector(A, v) {
  return A.map(row => dotProduct(row, v));
}

function multiplyVector(A, v) {
  return A.map(row => dotProduct(row, v));
}

function invertMatrix(M) {
  const n = M.length;
  const I = Array.from({ length: n }, (_, i) => 
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );

  const A = M.map(row => [...row]);

  for (let i = 0; i < n; i++) {
    let pivot = A[i][i];
    if (Math.abs(pivot) < 1e-10) pivot = 1e-10;

    for (let j = 0; j < n; j++) {
      A[i][j] /= pivot;
      I[i][j] /= pivot;
    }

    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = A[k][i];
        for (let j = 0; j < n; j++) {
          A[k][j] -= factor * A[i][j];
          I[k][j] -= factor * I[i][j];
        }
      }
    }
  }

  return I;
}

function univariateRegressionFallback(X, y) {
  return X[0].map((_, colIdx) => {
    if (colIdx === 0) return stats.mean(y);
    const xCol = X.map(row => row[colIdx]);
    const correlation = stats.sampleCorrelation(xCol, y) || 0;
    return Number(correlation.toFixed(4));
  });
}
