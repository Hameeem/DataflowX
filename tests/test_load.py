"""
Tests for the load stage.

These require a live Postgres connection (see docker-compose.yml) and are
skipped automatically if DATAFLOWX_TEST_DB is not set to '1' - this is the
standard pattern for keeping "unit" and "integration" tests separate so
`pytest tests/` still works in CI without a database.

Run with a live DB:
    docker-compose up -d postgres
    DATAFLOWX_TEST_DB=1 pytest tests/test_load.py -v
"""
import os
import pytest
from sqlalchemy import text

pytestmark = pytest.mark.skipif(
    os.getenv("DATAFLOWX_TEST_DB") != "1",
    reason="Set DATAFLOWX_TEST_DB=1 with a live Postgres container to run load/integration tests",
)


def test_load_populates_fact_sales(raw_data):
    from src.clean import run_cleaning
    from src.transform import run_transformation
    from src.load import run_load
    from src.db.session import engine

    cleaning_result = run_cleaning(raw_data)
    transformed = run_transformation(cleaning_result["clean"])
    result = run_load(transformed)
    assert result["rows_loaded"] > 0

    with engine.connect() as conn:
        count = conn.execute(text("SELECT COUNT(*) FROM analytics.fact_sales")).scalar()
        assert count > 0


def test_load_respects_foreign_keys(raw_data):
    """Every customer_id in fact_sales must exist in dim_customers - proves
    referential integrity wasn't broken by the load step."""
    from src.db.session import engine
    with engine.connect() as conn:
        orphans = conn.execute(text("""
            SELECT COUNT(*) FROM analytics.fact_sales s
            LEFT JOIN analytics.dim_customers c ON s.customer_id = c.customer_id
            WHERE c.customer_id IS NULL
        """)).scalar()
        assert orphans == 0
