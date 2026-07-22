# DataFlowX
https://dataflowx-dashboard.onrender.com/
**End-to-End Automated ETL & Analytics Platform for E-Commerce Data**

DataFlowX is a production-patterned data pipeline that ingests raw e-commerce
data from five heterogeneous sources (CSV, JSON, and a live REST API),
validates and cleans it against configurable business rules, transforms it
into a star-schema analytics model, and loads it into PostgreSQL for BI
consumption — orchestrated by Apache Airflow and containerized with Docker.

It's built to be read, not just run: every module has inline commentary
explaining *why* a design decision was made, not just what the code does.

---

## Architecture

```
 Orders CSV ─┐
 Customers CSV ─┤
 Products CSV ──┼──▶ EXTRACT ──▶ VALIDATE ──▶ CLEAN ──▶ TRANSFORM ──▶ LOAD ──▶ PostgreSQL ──▶ Power BI
 Payments CSV ──┤        │            │           │            │
 Inventory JSON ┘        │            │           │            └─ enrich with live
                          │            │           └─ drop dupes,      exchange rates
                          │            │              reject invalid
                          │            └─ generate JSON validation report
                          └─ read raw files, log row counts

 Orchestrated by: Airflow DAG (dags/dataflowx_dag.py)
 Runs in: Docker containers (docker-compose.yml)
```

See `docs/architecture.md` for the full breakdown and `docs/er_diagram.md`
for the database schema diagram.

## Tech Stack

| Layer | Technology |
|---|---|
| Language | Python 3.11 |
| Data processing | pandas, numpy |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2.0 |
| Orchestration | Apache Airflow |
| Containerization | Docker, Docker Compose |
| External API | ExchangeRate-API (live currency conversion) |
| Testing | pytest |
| BI | Power BI |

## Project Structure

```
dataflowx/
├── src/                    # All pipeline logic
│   ├── extract.py          # Stage 1: read raw sources
│   ├── validate.py         # Stage 2: detect data quality issues
│   ├── clean.py             # Stage 3: drop/fix bad rows based on rules
│   ├── transform.py        # Stage 4: build star schema + KPIs
│   ├── load.py              # Stage 5: write to PostgreSQL
│   ├── pipeline.py          # Orchestrates all 5 stages + run history
│   ├── exchange_rate_api.py # External API client with retry/fallback
│   ├── config.py            # Central settings (env + yaml)
│   ├── logger.py            # Structured logging setup
│   └── db/                  # SQLAlchemy models + session
├── dags/dataflowx_dag.py   # Airflow DAG definition
├── sql/init_schema.sql     # DDL: tables, constraints, indexes, views
├── config/config.yaml      # Business rules / thresholds (no hardcoded logic)
├── data/raw/                # Sample source data (intentionally includes dirty rows)
├── tests/                   # pytest suite (19 unit tests + DB-gated integration tests)
├── reports/                  # Generated validation/KPI reports (JSON, per run)
├── docs/                    # Architecture, ER diagram, resume bullets, interview prep
├── Learning_Notes/           # Beginner-friendly explainer for every component
├── docker-compose.yml
├── Dockerfile
└── requirements.txt
```

## Quickstart

```bash
git clone <your-repo-url> dataflowx && cd dataflowx
cp .env.example .env          # fill in DB credentials (defaults work for local Docker)

# Run everything (Postgres + pipeline) in Docker
docker-compose up --build

# OR run locally against a Postgres you already have:
pip install -r requirements.txt
python -m src.pipeline
```

After a successful run, check:
- `reports/kpi_report_<timestamp>.json` — revenue, AOV, top products/customers
- `reports/validation_report_<timestamp>.json` — every data quality issue found
- PostgreSQL `analytics` schema — query `vw_top_products`, `vw_monthly_sales`, etc.

## Running Tests

```bash
pip install -r requirements.txt
pytest tests/ -v                              # 19 unit tests, no DB required

# Integration tests against a live Postgres:
docker-compose up -d postgres
DATAFLOWX_TEST_DB=1 pytest tests/test_load.py -v
```

## Data Quality

The pipeline doesn't trust its inputs. The sample data in `data/raw/`
intentionally contains: duplicate customer IDs, null/malformed emails,
negative and missing product prices, orders with null customer IDs and
future-dated timestamps, negative order quantities, negative payment
amounts, orphaned payment→order references, and negative inventory stock.

Every one of these is caught by `src/validate.py`, logged, and either
cleaned or rejected by `src/clean.py` — with full auditability via the
JSON reports written to `reports/` on every run. See `tests/test_validate.py`
and `tests/test_clean.py` for proof.

## Power BI Dashboard

The `analytics` schema exposes purpose-built views (`vw_revenue_by_country`,
`vw_top_products`, `vw_monthly_sales`, `vw_top_customers`) designed to be
connected to directly from Power BI's PostgreSQL connector — no DAX
transformation logic needed for the base KPIs. See `docs/powerbi_dashboard.md`
for the connection steps, suggested visuals, and DAX measures for derived
metrics (MoM growth, customer LTV tiers).

## Future Improvements

- Incremental loads (CDC / watermark-based) instead of full refresh
- Great Expectations for declarative data quality rules instead of hand-rolled checks
- dbt for the transformation layer (SQL-based, testable, version-controlled models)
- Slack/email alerting on pipeline failure via Airflow callbacks
- S3/GCS as a landing zone between extract and validate (currently local filesystem)
- CI pipeline (GitHub Actions) running pytest + linting on every push

## Author Notes

Built as a portfolio project to demonstrate production ETL patterns for
Data Engineering internship applications: schema design, data validation,
retry/error handling, orchestration, containerization, and testing.
See `docs/interview_prep.md` and `docs/resume_bullets.md`.
