"""
DataFlowX live dashboard.

A small read-only Flask app that connects to the same Postgres database the
pipeline writes to, queries the analytics views defined in sql/init_schema.sql,
and renders them as a simple HTML dashboard.

This is deliberately separate from the pipeline itself (src/pipeline.py):
the pipeline's job is ETL, this app's job is just to *show* the result of
that ETL somewhere a recruiter can click a link and see it live.

Run locally:
    python -m src.dashboard

Run in production (e.g. Render):
    gunicorn -b 0.0.0.0:$PORT src.dashboard:app
"""
import os
from flask import Flask, render_template
from sqlalchemy import create_engine, text

from src.config import settings

app = Flask(__name__, template_folder="../templates")

# pool_pre_ping avoids stale-connection errors on free-tier DBs that idle out
engine = create_engine(settings.database_url, pool_pre_ping=True)


def fetch_all(query: str):
    with engine.connect() as conn:
        result = conn.execute(text(query))
        return [dict(row._mapping) for row in result]


@app.route("/")
def dashboard():
    error = None
    revenue_by_country = top_products = monthly_sales = top_customers = []
    last_run = None

    try:
        revenue_by_country = fetch_all(
            "SELECT * FROM analytics.vw_revenue_by_country LIMIT 10"
        )
        top_products = fetch_all(
            "SELECT * FROM analytics.vw_top_products LIMIT 10"
        )
        monthly_sales = fetch_all(
            "SELECT * FROM analytics.vw_monthly_sales ORDER BY year, month"
        )
        top_customers = fetch_all(
            "SELECT * FROM analytics.vw_top_customers LIMIT 10"
        )
        last_run_rows = fetch_all(
            "SELECT * FROM analytics.pipeline_runs "
            "ORDER BY started_at DESC LIMIT 1"
        )
        last_run = last_run_rows[0] if last_run_rows else None
    except Exception as exc:
        # Surface the error on the page instead of a raw 500 -- much easier
        # to debug a live deployment when you can just see what went wrong.
        error = str(exc)

    return render_template(
        "dashboard.html",
        error=error,
        revenue_by_country=revenue_by_country,
        top_products=top_products,
        monthly_sales=monthly_sales,
        top_customers=top_customers,
        last_run=last_run,
    )


@app.route("/health")
def health():
    """Simple endpoint Render (or you) can hit to confirm the app is alive."""
    return {"status": "ok"}


if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    app.run(host="0.0.0.0", port=port)
