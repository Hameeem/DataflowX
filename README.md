# DataflowX 2.0 🚀
**Universal Browser-Native ETL & Predictive Analytics Platform**

[![GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-4f61f6?style=for-the-badge&logo=github)](https://Hameeem.github.io/DataflowX)
[![License](https://img.shields.io/badge/License-MIT-blue.style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/Frontend-React%2018-61dafb?style=for-the-badge&logo=react)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Bundler-Vite-646cff?style=for-the-badge&logo=vite)](https://vitejs.dev)
[![TailwindCSS](https://img.shields.io/badge/Styling-TailwindCSS-06b6d4?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)

DataflowX 2.0 is a production-grade, zero-backend, client-side **ETL (Extract, Transform, Load), Data Cleaning, BI Analytics, and Predictive Machine Learning Studio** deployed live on **GitHub Pages**.

Upload any dataset (CSV, Excel `.xlsx`/`.xls`, TSV, or JSON). DataflowX validates quality health, cleans missing values and outliers, auto-generates interactive BI charts, and trains browser-native ML models — with 100% data privacy and zero server cost.

---

## 🌟 Key Features

### 1. 📥 Universal File Ingestion
- **Formats**: Drag-and-drop support for CSV, Excel (`.xlsx`, `.xls`), TSV, and JSON datasets.
- **Multi-Sheet Workbooks**: Native sheet selector for multi-sheet Excel files.
- **1-Click Test Drive**: Pre-loaded benchmark datasets (E-Commerce Dirty Dataset, Customer Churn ML Benchmark, Housing Price Regression).

### 2. 🧹 Automated ETL & Data Quality Engine
- **Quality Score & Issue Audit**: Auto-calculates data health (0-100%) based on completeness, uniqueness, and validity.
- **Missing Value Imputation**: Impute missing values via Mean, Median, Mode, Constant fill, or Row drop.
- **Outlier Cleaning**: Detects IQR / Z-Score outliers and applies Winsorization or Trimming.
- **Data Normalization**: Standardizes ISO dates (`YYYY-MM-DD`), strips currency symbols (`$`, `€`), trims whitespace, and converts negative price/quantity anomalies.
- **Star Schema Generator**: Auto-splits flat raw tables into `fact_analytics` and `dimension` lookup tables with surrogate keys.

### 3. 📊 BI Analytics & Visualization Studio
- **Dynamic Chart Generator**: Interactive Bar, Line, Area, Scatter, and Donut/Pie charts via Chart.js.
- **Automated Insights Engine**: Auto-discovers top driver categories, distribution skewness, and statistical correlations.

### 4. 🤖 Predictive Machine Learning Suite
- **Supervised Regression & Classification**:
  - *Regression*: Fits Multiple Linear Regression models, computing $R^2$, MAE, RMSE, and feature importance.
  - *Classification*: Fits Logistic & Decision Classifiers with Accuracy %, Precision %, Recall %, F1-score, and Confusion Matrix.
- **Interactive What-If Scenario Simulator**: Adjust feature input sliders to test real-time model predictions.
- **Unsupervised K-Means Customer Clustering**: Segments data into optimal customer clusters ($k=2 \dots 5$) with segment profiles.
- **Exponential Time-Series Forecasting**: Projects future trends over 6-month horizons.

### 5. 💻 Export & Code Generation
- **Cleaned Dataset Exporters**: Download cleaned data as CSV, Excel (`.xlsx`), or JSON.
- **Executive PDF / Printable Summary**: One-click printable PDF report.
- **Reproducible Python & SQL Scripts**: Generates runnable Python (`pandas` + `scikit-learn`) code and SQL DDL scripts that match your visual workflow.

---

## 🌐 Live GitHub Pages Deployment

The application is deployed live via GitHub Actions:
👉 **[https://Hameeem.github.io/DataflowX](https://Hameeem.github.io/DataflowX)**

### Automated CI/CD Deployment Workflow
DataflowX uses `.github/workflows/deploy.yml` to automatically compile the Vite application and deploy static bundle output to the `gh-pages` branch on every push to `main` or `master`.

---

## 💻 Local Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/Hameeem/DataflowX.git
cd DataflowX

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Build production static bundle for GitHub Pages
npm run build
```

---

## 🏗️ Architecture

```
 Raw Datasets ──▶ [ File Parser ] ──▶ [ ETL Engine ] ──▶ [ Quality Audit ]
 (CSV / XLSX / JSON)    (PapaParse / SheetJS)   (Type Profiling)    (Completeness & Outliers)
                                                     │
               ┌─────────────────────────────────────┼─────────────────────────────────────┐
               ▼                                     ▼                                     ▼
     [ BI Analytics Studio ]               [ Predictive ML Engine ]                [ Export & Code Gen ]
     - Dynamic Chart.js Charts             - Linear/Logistic Regression           - Cleaned CSV / XLSX / JSON
     - Summary Metrics                     - K-Means Customer Segmentation        - Python pandas + sklearn code
     - Automated AI Insights               - Scenario Simulator & Forecasting     - SQL DDL & Analytics Views
```

---

## 🐍 Legacy Python & Airflow Pipeline

The original Python pipeline (`src/`, `dags/`, `sql/`) remains available in the repository for server-side PostgreSQL & Apache Airflow ETL workflows.

To run the legacy Python pipeline:
```bash
docker-compose up --build
```

---

## 📄 License
MIT License. Free to use, modify, and distribute for portfolio and enterprise projects.
