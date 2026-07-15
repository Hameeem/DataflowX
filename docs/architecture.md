# DataFlowX Architecture

## Design Philosophy

The pipeline follows a **modular, single-responsibility stage design**:
each stage (extract, validate, clean, transform, load) is its own module
with one job, taking a well-defined input and producing a well-defined
output. This is deliberate:

- Each stage is independently unit-testable (see `tests/`)
- Stages can be re-ordered, replaced, or run standalone for debugging
- The same functions power both the standalone script (`src/pipeline.py`)
  and the Airflow DAG (`dags/dataflowx_dag.py`) — no logic duplication

## Data Flow

1. **Extract** (`src/extract.py`) — reads 4 CSVs + 1 JSON file into pandas
   DataFrames. No transformation happens here; this stage would be the only
   thing that changes if a source moved from local files to S3 or an API.

2. **Validate** (`src/validate.py`) — runs read-only checks against each
   source (missing columns, duplicate IDs, null critical fields, invalid
   values) and produces a structured report. Nothing is modified here —
   validation only *detects*, it doesn't *decide*.

3. **Clean** (`src/clean.py`) — acts on validation findings: drops
   duplicates, rejects rows that fail hard business rules (negative prices,
   orphaned foreign keys, invalid dates), and returns both the clean data
   and the rejected rows (for auditability — nothing is silently discarded).

4. **Transform** (`src/transform.py`) — reshapes clean, source-oriented data
   into the analytics star schema: builds a date dimension, computes the
   sales fact table, enriches with live currency conversion via the
   Exchange Rate API, and computes the KPIs that back the Power BI dashboard.

5. **Load** (`src/load.py`) — writes the transformed tables into PostgreSQL
   using SQLAlchemy bulk inserts, wrapped in a transaction (full-refresh
   pattern: truncate + reload on each run, which is simpler and appropriate
   for a nightly batch pipeline at this scale).

## Why a Star Schema

`dim_customers`, `dim_products`, `dim_date`, `dim_inventory` are dimension
tables (descriptive attributes); `fact_sales` and `fact_payments` are fact
tables (transactional measures). This is the standard modeling pattern for
BI tools like Power BI — it keeps queries fast (few joins) and makes
metrics like "revenue by month by country" a simple GROUP BY instead of a
complex multi-table join chain.

## Error Handling & Resilience

- The exchange rate API call uses `tenacity` for retry with exponential
  backoff, and falls back to static rates if the API is unreachable —
  the pipeline never crashes because of one flaky external dependency.
- The load stage retries transient DB write failures.
- Every pipeline run is recorded in `pipeline_runs` (status, rows
  extracted/rejected/loaded, error message) — this is the audit trail /
  monitoring table referenced in the bonus features.
- All stages log through a shared, rotating-file logger (`src/logger.py`)
  so failures are diagnosable after the fact without re-running anything.

## What Would Change At Real Production Scale

- Full refresh (`TRUNCATE` + reload) would become incremental loads keyed
  on a watermark column (e.g. `updated_at`), to avoid reprocessing millions
  of unchanged rows nightly.
- Local filesystem extraction would become S3/GCS reads.
- Validation rules (currently Python `if` conditions in `validate.py`)
  would move to a declarative framework like Great Expectations or dbt
  tests, so non-engineers could add rules without touching Python.
