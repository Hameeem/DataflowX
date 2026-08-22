/**
 * Generates runnable Python code replicating the exact visual ETL & ML pipeline
 */
export function generatePythonPipelineCode(fileName, options, mlConfig) {
  let pythonCode = `import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score, accuracy_score, classification_report
${mlConfig?.type === 'Classification' ? 'from sklearn.linear_model import LogisticRegression' : 'from sklearn.linear_model import LinearRegression'}

# ==============================================================================
# DATAFLOWX 2.0 AUTOMATED ETL & ML PIPELINE
# Source Dataset: ${fileName || 'dataset.csv'}
# Generated automatically by DataflowX Studio
# ==============================================================================

def run_etl_pipeline(file_path):
    print("🚀 [STAGE 1: EXTRACT] Ingesting raw dataset...")
    df = pd.read_csv(file_path) if file_path.endswith('.csv') else pd.read_excel(file_path)
    print(f"Loaded {len(df)} rows and {len(df.columns)} columns.")

    print("\\n🧹 [STAGE 2 & 3: VALIDATE & CLEAN]")
`;

  if (options?.removeDuplicates) {
    pythonCode += `    # 1. Deduplication
    initial_rows = len(df)
    df = df.drop_duplicates()
    print(f"Dropped {initial_rows - len(df)} duplicate row(s).")
\n`;
  }

  if (options?.trimWhitespace) {
    pythonCode += `    # 2. Trim string whitespace
    str_cols = df.select_dtypes(include=['object']).columns
    df[str_cols] = df[str_cols].apply(lambda x: x.str.strip() if x.dtype == "object" else x)
\n`;
  }

  if (options?.missingStrategies) {
    pythonCode += `    # 3. Handle Missing Values\n`;
    Object.entries(options.missingStrategies).forEach(([col, strategy]) => {
      if (strategy === 'impute_mean') {
        pythonCode += `    df['${col}'] = df['${col}'].fillna(df['${col}'].mean())\n`;
      } else if (strategy === 'impute_median') {
        pythonCode += `    df['${col}'] = df['${col}'].fillna(df['${col}'].median())\n`;
      } else if (strategy === 'drop_row') {
        pythonCode += `    df = df.dropna(subset=['${col}'])\n`;
      } else if (strategy === 'constant') {
        pythonCode += `    df['${col}'] = df['${col}'].fillna('N/A')\n`;
      }
    });
    pythonCode += `\n`;
  }

  if (options?.fixNegativeValues) {
    pythonCode += `    # 4. Correct Domain Negatives (Prices, Amounts)
    num_cols = df.select_dtypes(include=[np.number]).columns
    for col in num_cols:
        if any(k in col.lower() for k in ['price', 'qty', 'amount', 'total']):
            df[col] = df[col].abs()
\n`;
  }

  if (options?.calculatedColumns && options.calculatedColumns.length > 0) {
    pythonCode += `    # 5. Calculated Columns\n`;
    options.calculatedColumns.forEach(calc => {
      if (calc.newCol && calc.formula) {
        pythonCode += `    df['${calc.newCol}'] = df.eval('${calc.formula}')\n`;
      }
    });
    pythonCode += `\n`;
  }

  pythonCode += `    print(f"ETL completed cleanly. Final shape: {df.shape}")
    return df

# Run ETL
df_clean = run_etl_pipeline('${fileName || 'dataset.csv'}')
df_clean.to_csv('cleaned_output.csv', index=False)
print("Saved cleaned dataset to 'cleaned_output.csv'.")
`;

  if (mlConfig && mlConfig.targetCol && mlConfig.featureCols) {
    pythonCode += `
# ==============================================================================
# [STAGE 4: PREDICTIVE MACHINE LEARNING MODEL]
# Target: '${mlConfig.targetCol}'
# ==============================================================================

X = pd.get_dummies(df_clean[${JSON.stringify(mlConfig.featureCols)}], drop_first=True)
y = df_clean['${mlConfig.targetCol}']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = ${mlConfig.type === 'Classification' ? 'LogisticRegression(max_iter=500)' : 'LinearRegression()'}
model.fit(X_train, y_train)

y_pred = model.predict(X_test)

print("\\n📊 Model Evaluation Results:")
`;

    if (mlConfig.type === 'Classification') {
      pythonCode += `print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
print("\\nClassification Report:")
print(classification_report(y_test, y_pred))
`;
    } else {
      pythonCode += `print(f"R² Score: {r2_score(y_test, y_pred):.4f}")
print(f"RMSE: {np.sqrt(mean_squared_error(y_test, y_pred)):.4f}")
`;
    }
  }

  return pythonCode;
}

/**
 * Generates SQL DDL and Query scripts
 */
export function generateSQLScript(tableName, columns, profiles) {
  const table = tableName.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
  
  let sql = `-- ==============================================================================\n`;
  sql += `-- DATAFLOWX SQL DDL & ANALYTICS VIEWS\n`;
  sql += `-- Target Table: ${table}\n`;
  sql += `-- ==============================================================================\n\n`;

  sql += `DROP TABLE IF EXISTS ${table} CASCADE;\n\n`;
  sql += `CREATE TABLE ${table} (\n`;

  const colDefinitions = columns.map(col => {
    const p = profiles[col];
    let sqlType = 'VARCHAR(255)';
    if (p.type === 'numeric') sqlType = 'NUMERIC(12,2)';
    else if (p.type === 'datetime') sqlType = 'TIMESTAMP';
    else if (p.type === 'boolean') sqlType = 'BOOLEAN';
    else if (p.type === 'text' && p.uniqueCount > 100) sqlType = 'TEXT';
    
    return `    ${col.toLowerCase().replace(/[^a-zA-Z0-9_]/g, '_')} ${sqlType}`;
  });

  sql += colDefinitions.join(',\n') + `\n);\n\n`;

  sql += `-- Analytical Summary View\n`;
  sql += `CREATE OR REPLACE VIEW vw_${table}_summary AS\n`;
  sql += `SELECT\n`;
  sql += `    COUNT(*) AS total_records,\n`;

  const numericCols = columns.filter(c => profiles[c].type === 'numeric');
  if (numericCols.length > 0) {
    sql += numericCols.map(c => `    ROUND(AVG(${c.toLowerCase()}), 2) AS avg_${c.toLowerCase()},\n    SUM(${c.toLowerCase()}) AS total_${c.toLowerCase()}`).join(',\n');
  } else {
    sql += `    COUNT(DISTINCT ${columns[0].toLowerCase()}) AS distinct_keys\n`;
  }

  sql += `\nFROM ${table};\n`;

  return sql;
}
