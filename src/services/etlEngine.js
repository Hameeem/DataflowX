import * as stats from 'simple-statistics';

/**
 * Infer data types for each column in the dataset
 */
export function inferColumnTypes(data, columns) {
  const columnProfiles = {};

  columns.forEach(col => {
    let numericCount = 0;
    let stringCount = 0;
    let dateCount = 0;
    let nullCount = 0;
    let emailCount = 0;
    let booleanCount = 0;
    const uniqueValues = new Set();
    const values = [];

    data.forEach(row => {
      const val = row[col];
      if (val === null || val === undefined || val === '' || val === 'NaN' || val === 'null' || val === 'N/A') {
        nullCount++;
      } else {
        uniqueValues.add(String(val).trim());
        values.push(val);

        if (typeof val === 'boolean' || val === 'true' || val === 'false' || val === 'TRUE' || val === 'FALSE') {
          booleanCount++;
        }

        if (typeof val === 'number' && !isNaN(val)) {
          numericCount++;
        } else if (typeof val === 'string') {
          const trimmed = val.trim();
          // Check if string can be coerced to number
          const cleanNum = trimmed.replace(/[$,€£%]/g, '');
          if (!isNaN(Number(cleanNum)) && cleanNum !== '') {
            numericCount++;
          } else if (isValidDate(trimmed)) {
            dateCount++;
          } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            emailCount++;
          } else {
            stringCount++;
          }
        }
      }
    });

    const totalValid = values.length;
    let inferredType = 'text';

    if (totalValid > 0) {
      if (numericCount / totalValid >= 0.7) {
        inferredType = 'numeric';
      } else if (dateCount / totalValid >= 0.7) {
        inferredType = 'datetime';
      } else if (booleanCount / totalValid >= 0.7) {
        inferredType = 'boolean';
      } else if (emailCount / totalValid >= 0.5) {
        inferredType = 'email';
      } else if (uniqueValues.size <= Math.min(totalValid * 0.2, 50)) {
        inferredType = 'categorical';
      }
    }

    // Check if column is an ID column
    if (col.toLowerCase().includes('id') || col.toLowerCase().includes('code') || col.toLowerCase().includes('uuid')) {
      if (uniqueValues.size / Math.max(totalValid, 1) > 0.8) {
        inferredType = 'identifier';
      }
    }

    columnProfiles[col] = {
      type: inferredType,
      nullCount,
      nullPercentage: ((nullCount / Math.max(data.length, 1)) * 100).toFixed(1),
      uniqueCount: uniqueValues.size,
      totalCount: data.length,
      sampleValues: Array.from(uniqueValues).slice(0, 5)
    };
  });

  return columnProfiles;
}

/**
 * Calculates Data Quality Score (0 - 100%) and generates audit issues
 */
export function analyzeDataQuality(data, columns, profiles) {
  if (!data || data.length === 0) {
    return { score: 100, issues: [], completeness: 100, uniqueness: 100, validity: 100 };
  }

  const issues = [];
  let totalCells = data.length * columns.length;
  let totalNulls = 0;

  // 1. Check Missing Values & Invalid Formats per Column
  columns.forEach(col => {
    const profile = profiles[col];
    totalNulls += profile.nullCount;

    if (profile.nullCount > 0) {
      issues.push({
        id: `null_${col}`,
        severity: profile.nullCount > data.length * 0.2 ? 'high' : 'medium',
        column: col,
        type: 'Missing Values',
        message: `Column '${col}' has ${profile.nullCount} missing values (${profile.nullPercentage}% null).`,
        count: profile.nullCount
      });
    }

    // Negative numerical values check for price, quantity, amount
    if (profile.type === 'numeric') {
      let negativeCount = 0;
      let zeroCount = 0;
      const numValues = [];

      data.forEach(row => {
        const val = Number(String(row[col]).replace(/[$,€£%]/g, ''));
        if (!isNaN(val)) {
          numValues.push(val);
          if (val < 0) negativeCount++;
          if (val === 0) zeroCount++;
        }
      });

      if (negativeCount > 0 && (col.toLowerCase().includes('price') || col.toLowerCase().includes('qty') || col.toLowerCase().includes('amount') || col.toLowerCase().includes('total'))) {
        issues.push({
          id: `neg_${col}`,
          severity: 'high',
          column: col,
          type: 'Invalid Domain Value',
          message: `Column '${col}' contains ${negativeCount} negative values where positive numbers are expected.`,
          count: negativeCount
        });
      }

      // Outlier check via IQR
      if (numValues.length >= 5) {
        const sorted = [...numValues].sort((a, b) => a - b);
        const q1 = stats.quantile(sorted, 0.25);
        const q3 = stats.quantile(sorted, 0.75);
        const iqr = q3 - q1;
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;

        const outliers = sorted.filter(v => v < lowerBound || v > upperBound);
        if (outliers.length > 0) {
          issues.push({
            id: `outlier_${col}`,
            severity: 'low',
            column: col,
            type: 'Outliers Detected',
            message: `Column '${col}' contains ${outliers.length} statistical outliers (outside IQR bounds [${lowerBound.toFixed(2)}, ${upperBound.toFixed(2)}]).`,
            count: outliers.length,
            bounds: { lowerBound, upperBound }
          });
        }
      }
    }
  });

  // 2. Check Duplicate Rows
  const rowStrings = data.map(r => JSON.stringify(r));
  const uniqueRows = new Set(rowStrings);
  const duplicateCount = data.length - uniqueRows.size;

  if (duplicateCount > 0) {
    issues.push({
      id: 'duplicate_rows',
      severity: 'high',
      column: 'All Columns',
      type: 'Duplicate Records',
      message: `Found ${duplicateCount} exact duplicate row(s) in the dataset.`,
      count: duplicateCount
    });
  }

  // 3. Compute Weighted Quality Score
  const completenessScore = Math.max(0, 100 - (totalNulls / totalCells) * 100);
  const uniquenessScore = Math.max(0, 100 - (duplicateCount / data.length) * 100);
  const issuePenalty = Math.min(40, issues.filter(i => i.severity === 'high').length * 10 + issues.filter(i => i.severity === 'medium').length * 5);
  
  const overallScore = Math.round(Math.max(0, Math.min(100, (completenessScore * 0.5 + uniquenessScore * 0.5) - issuePenalty)));

  return {
    score: overallScore,
    issues,
    completeness: Math.round(completenessScore),
    uniqueness: Math.round(uniquenessScore),
    validity: Math.round(Math.max(0, 100 - issuePenalty))
  };
}

/**
 * Execute automated cleaning steps based on user configuration
 */
export function executeETLPipeline(data, columns, profiles, options) {
  let cleanedData = data.map(row => ({ ...row })); // Clone data
  const auditLogs = [];

  // Step 1: Remove Exact Duplicates
  if (options.removeDuplicates) {
    const initialLen = cleanedData.length;
    const seen = new Set();
    cleanedData = cleanedData.filter(row => {
      const rowKey = options.duplicateSubsetCols && options.duplicateSubsetCols.length > 0
        ? options.duplicateSubsetCols.map(c => row[c]).join('||')
        : JSON.stringify(row);
      
      if (seen.has(rowKey)) {
        return false;
      }
      seen.add(rowKey);
      return true;
    });
    const dropped = initialLen - cleanedData.length;
    if (dropped > 0) {
      auditLogs.push(`Removed ${dropped} duplicate record(s).`);
    }
  }

  // Step 2: Handle Missing Values
  columns.forEach(col => {
    const strategy = options.missingStrategies?.[col] || 'none';
    if (strategy === 'none') return;

    if (strategy === 'drop_row') {
      const initialLen = cleanedData.length;
      cleanedData = cleanedData.filter(r => isPresent(r[col]));
      const dropped = initialLen - cleanedData.length;
      if (dropped > 0) auditLogs.push(`Dropped ${dropped} row(s) with missing '${col}' values.`);
    } else if (strategy === 'impute_mean' || strategy === 'impute_median' || strategy === 'impute_mode') {
      const validVals = cleanedData.map(r => r[col]).filter(isPresent);
      let fillVal = 0;

      if (profiles[col].type === 'numeric') {
        const numVals = validVals.map(v => Number(String(v).replace(/[$,€£%]/g, ''))).filter(v => !isNaN(v));
        if (numVals.length > 0) {
          if (strategy === 'impute_mean') fillVal = stats.mean(numVals);
          else if (strategy === 'impute_median') fillVal = stats.median(numVals);
          else if (strategy === 'impute_mode') fillVal = stats.mode(numVals);
        }
      } else {
        fillVal = getMostFrequentValue(validVals) || 'Unknown';
      }

      let count = 0;
      cleanedData.forEach(r => {
        if (!isPresent(r[col])) {
          r[col] = typeof fillVal === 'number' ? Number(fillVal.toFixed(2)) : fillVal;
          count++;
        }
      });
      if (count > 0) auditLogs.push(`Imputed ${count} missing '${col}' value(s) with ${strategy.replace('impute_', '')} (${fillVal}).`);
    } else if (strategy === 'constant') {
      const constVal = options.customConstants?.[col] ?? 'N/A';
      let count = 0;
      cleanedData.forEach(r => {
        if (!isPresent(r[col])) {
          r[col] = constVal;
          count++;
        }
      });
      if (count > 0) auditLogs.push(`Filled ${count} missing '${col}' value(s) with constant '${constVal}'.`);
    }
  });

  // Step 3: Outlier Handling & Negative Value Fixes
  columns.forEach(col => {
    if (profiles[col].type === 'numeric') {
      const outlierOption = options.outlierOptions?.[col]; // 'winsorize', 'trim', 'none'
      
      // Fix domain negatives if requested (e.g. prices/quantities)
      if (options.fixNegativeValues && (col.toLowerCase().includes('price') || col.toLowerCase().includes('qty') || col.toLowerCase().includes('amount') || col.toLowerCase().includes('total'))) {
        let negCount = 0;
        cleanedData.forEach(r => {
          if (isPresent(r[col]) && Number(r[col]) < 0) {
            r[col] = Math.abs(Number(r[col]));
            negCount++;
          }
        });
        if (negCount > 0) auditLogs.push(`Converted ${negCount} negative value(s) in '${col}' to absolute positive values.`);
      }

      if (outlierOption === 'winsorize' || outlierOption === 'trim') {
        const numVals = cleanedData.map(r => Number(r[col])).filter(v => !isNaN(v)).sort((a, b) => a - b);
        if (numVals.length >= 5) {
          const q1 = stats.quantile(numVals, 0.25);
          const q3 = stats.quantile(numVals, 0.75);
          const iqr = q3 - q1;
          const lower = q1 - 1.5 * iqr;
          const upper = q3 + 1.5 * iqr;

          if (outlierOption === 'winsorize') {
            let capCount = 0;
            cleanedData.forEach(r => {
              if (isPresent(r[col])) {
                const val = Number(r[col]);
                if (val < lower) { r[col] = lower; capCount++; }
                else if (val > upper) { r[col] = upper; capCount++; }
              }
            });
            if (capCount > 0) auditLogs.push(`Winsorized ${capCount} outlier(s) in '${col}' to IQR bounds [${lower.toFixed(2)}, ${upper.toFixed(2)}].`);
          } else if (outlierOption === 'trim') {
            const initLen = cleanedData.length;
            cleanedData = cleanedData.filter(r => {
              if (!isPresent(r[col])) return true;
              const val = Number(r[col]);
              return val >= lower && val <= upper;
            });
            const trimmed = initLen - cleanedData.length;
            if (trimmed > 0) auditLogs.push(`Trimmed ${trimmed} row(s) with extreme outliers in '${col}'.`);
          }
        }
      }
    }
  });

  // Step 4: String & Date Standardization
  columns.forEach(col => {
    if (options.trimWhitespace && (profiles[col].type === 'text' || profiles[col].type === 'categorical' || profiles[col].type === 'email')) {
      cleanedData.forEach(r => {
        if (typeof r[col] === 'string') {
          r[col] = r[col].trim();
        }
      });
    }

    if (options.standardizeDates && profiles[col].type === 'datetime') {
      cleanedData.forEach(r => {
        if (isPresent(r[col])) {
          const d = new Date(r[col]);
          if (!isNaN(d.getTime())) {
            r[col] = d.toISOString().split('T')[0]; // Format as YYYY-MM-DD
          }
        }
      });
    }

    if (options.cleanCurrencies && profiles[col].type === 'numeric') {
      cleanedData.forEach(r => {
        if (typeof r[col] === 'string') {
          const cleaned = r[col].replace(/[$,€£%]/g, '').trim();
          if (!isNaN(Number(cleaned)) && cleaned !== '') {
            r[col] = Number(cleaned);
          }
        }
      });
    }
  });

  // Step 5: Custom Calculated Columns
  if (options.calculatedColumns && options.calculatedColumns.length > 0) {
    options.calculatedColumns.forEach(calc => {
      if (calc.newCol && calc.formula) {
        cleanedData.forEach(r => {
          try {
            // Evaluates simple formula e.g. "quantity * unit_price"
            let expression = calc.formula;
            columns.forEach(c => {
              const regex = new RegExp(`\\b${c}\\b`, 'g');
              expression = expression.replace(regex, r[c] ?? 0);
            });
            const evalFn = new Function(`"use strict"; return (${expression})`);
            r[calc.newCol] = Number(evalFn().toFixed(2));
          } catch (e) {
            r[calc.newCol] = null;
          }
        });
        auditLogs.push(`Added calculated column '${calc.newCol}' with formula (${calc.formula}).`);
      }
    });
  }

  // Re-calculate updated profiles & quality score for cleaned dataset
  const updatedColumns = Object.keys(cleanedData[0] || {});
  const updatedProfiles = inferColumnTypes(cleanedData, updatedColumns);
  const updatedQuality = analyzeDataQuality(cleanedData, updatedColumns, updatedProfiles);

  return {
    cleanedData,
    columns: updatedColumns,
    profiles: updatedProfiles,
    quality: updatedQuality,
    auditLogs
  };
}

/**
 * Generates Star Schema (Fact & Dimension tables) from cleaned flat dataset
 */
export function buildStarSchema(data, columns, profiles) {
  const dimensions = {};
  const factTable = [];

  const categoricalCols = columns.filter(c => profiles[c].type === 'categorical' || profiles[c].type === 'identifier');
  const numericCols = columns.filter(c => profiles[c].type === 'numeric');
  const dateCols = columns.filter(c => profiles[c].type === 'datetime');

  // Build Dimension tables (e.g. dim_customer, dim_product, dim_date)
  categoricalCols.forEach(col => {
    const dimName = `dim_${col.replace(/_id$/i, '')}`;
    const uniqueVals = Array.from(new Set(data.map(r => r[col]).filter(isPresent)));
    
    dimensions[dimName] = uniqueVals.map((val, idx) => ({
      [`${col.replace(/_id$/i, '')}_key`]: idx + 1,
      [col]: val
    }));
  });

  // Build Fact Table
  data.forEach((row, idx) => {
    const factRow = { fact_id: idx + 1 };
    
    // Add Foreign Keys to Dim Tables
    categoricalCols.forEach(col => {
      const dimName = `dim_${col.replace(/_id$/i, '')}`;
      const dimKey = `${col.replace(/_id$/i, '')}_key`;
      const val = row[col];
      const match = dimensions[dimName]?.find(d => d[col] === val);
      factRow[dimKey] = match ? match[dimKey] : null;
    });

    // Add Metrics & Dates
    numericCols.forEach(c => factRow[c] = row[c]);
    dateCols.forEach(c => factRow[c] = row[c]);

    factTable.push(factRow);
  });

  return {
    factTable,
    dimensions
  };
}

// Helpers
function isPresent(val) {
  return val !== null && val !== undefined && val !== '' && val !== 'NaN' && val !== 'null';
}

function isValidDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(dateStr)) {
    const d = new Date(dateStr);
    return !isNaN(d.getTime());
  }
  return false;
}

function getMostFrequentValue(arr) {
  if (arr.length === 0) return null;
  const counts = {};
  let maxCount = 0;
  let mode = arr[0];
  arr.forEach(val => {
    counts[val] = (counts[val] || 0) + 1;
    if (counts[val] > maxCount) {
      maxCount = counts[val];
      mode = val;
    }
  });
  return mode;
}
