# 10 — Full Project Flow (Start to Finish)

This walks through exactly what happens from raw files to a working dashboard.

## Step 1: Data Lands

`data/raw/` contains `orders.csv`, `customers.csv`, `products.csv`,
`payments.csv`, `inventory.json` — simulating files an upstream system
would drop daily (in real life, these might come from S3 or another team's
database export).

## Step 2: Pipeline Triggers

Either you run `python -m src.pipeline` directly, or Airflow triggers the
`dataflowx_etl_pipeline` DAG on its 2 AM daily schedule.

## Step 3: Extract

`src/extract.py` reads all 5 files into pandas DataFrames. Row counts are
logged immediately — the first sanity check ("did we actually get data?").

## Step 4: Validate

`src/validate.py` runs checks against each DataFrame (duplicates, nulls,
invalid values, referential integrity) and produces a report dict, which
gets saved as `reports/validation_report_<timestamp>.json`.

## Step 5: Clean

`src/clean.py` uses the same checks to actually drop/reject bad rows:
duplicate IDs are removed (keeping the first), rows with negative prices or
null required fields are rejected entirely. Clean and rejected DataFrames
are both returned — nothing is silently thrown away.

## Step 6: Transform

`src/transform.py` takes the clean, source-shaped data and:
- Builds `dim_date` from the distinct order dates
- Builds `fact_sales` (one row per order line, with `total_amount`
  calculated as `quantity * unit_price`)
- Calls the exchange rate API to convert total revenue into EUR/GBP/INR/JPY
- Computes KPIs (total revenue, AOV, top products/customers, revenue by
  country) — saved as `reports/kpi_report_<timestamp>.json`

## Step 7: Load

`src/load.py` truncates the existing tables (full refresh) and bulk-inserts
the transformed DataFrames into PostgreSQL via SQLAlchemy's `to_sql()`. The
run's outcome (success/failure, row counts) is recorded in `pipeline_runs`.

## Step 8: Dashboard Updates

Power BI, connected to the `analytics` schema's views, refreshes and shows
updated revenue/customer/product/inventory KPIs — either manually or on a
scheduled refresh matching the pipeline's cadence.

## What Happens On Failure

Any exception during steps 3-7 is caught in `src/pipeline.py`, logged with
a full stack trace, recorded in `pipeline_runs` with status `FAILED` and
the error message, and re-raised — which Airflow sees as a task failure
and retries automatically (up to 2 times, 5 minutes apart, per
`default_args` in the DAG).
