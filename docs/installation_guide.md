# Installation Guide

## Prerequisites
- Docker & Docker Compose (recommended path)
- OR Python 3.11+ and a local/remote PostgreSQL 16 instance (manual path)

## Option A: Docker (recommended)

```bash
cp .env.example .env
# Edit .env if you want a non-default DB password (optional for local dev)

docker-compose up --build
```

This starts:
1. `postgres` — PostgreSQL 16, auto-initialized with `sql/init_schema.sql`
2. `dataflowx_pipeline` — runs `python -m src.pipeline` once against it

Check logs: `docker-compose logs -f dataflowx_pipeline`

## Option B: Manual / local Python

```bash
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # point POSTGRES_HOST at your running Postgres instance

# Create the schema (if not using docker-compose's auto-init)
psql -h $POSTGRES_HOST -U $POSTGRES_USER -d $POSTGRES_DB -f sql/init_schema.sql

python -m src.pipeline
```

## Setting up Airflow (optional, for the full orchestration demo)

Airflow is intentionally NOT bundled into the lightweight pipeline Docker
image (it has heavy, conflicting dependencies). To run the DAG:

```bash
pip install apache-airflow==2.9.1
export AIRFLOW_HOME=~/airflow
airflow db init
cp dags/dataflowx_dag.py $AIRFLOW_HOME/dags/
airflow webserver -p 8080 &
airflow scheduler &
```

Then open `http://localhost:8080`, enable the `dataflowx_etl_pipeline` DAG,
and trigger a manual run.

## Configuring the Exchange Rate API (optional)

The pipeline works out of the box with static fallback exchange rates. To
use live rates:
1. Get a free API key at https://www.exchangerate-api.com/
2. Set `EXCHANGE_RATE_API_KEY` in `.env`

## Running Tests

```bash
pip install -r requirements.txt
pytest tests/ -v
```
