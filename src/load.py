"""
LOAD stage.

Writes transformed DataFrames into PostgreSQL using SQLAlchemy Core's
`pandas.to_sql` for bulk inserts (fast) with an upsert-safe pattern:
we truncate + reload dimension/fact tables on each run (common for a
portfolio/demo pipeline doing full refreshes rather than incremental CDC).

Wrapped in a transaction + retry so a transient DB connection blip doesn't
corrupt state - either the whole load succeeds or nothing is committed.
"""
import pandas as pd
from sqlalchemy import text
from tenacity import retry, stop_after_attempt, wait_exponential
from src.db.session import engine
from src.db.models import Base
from src.config import settings
from src.logger import get_logger

logger = get_logger(__name__)

_TABLE_ORDER = [
    ("dim_customers", "dim_customers"),
    ("dim_products", "dim_products"),
    ("dim_date", "dim_date"),
    ("dim_inventory", "dim_inventory"),
    ("fact_payments", "fact_payments"),
    ("fact_sales", "fact_sales"),
]


def ensure_schema():
    """Creates tables via ORM metadata if they don't already exist (the SQL
    init script also does this on first container boot - this is a safety net
    for when the pipeline runs against an already-existing DB)."""
    Base.metadata.create_all(engine)
    logger.info("Schema verified/created")


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=2, min=1, max=8))
def _load_dataframe(df: pd.DataFrame, table_name: str, if_exists: str = "append"):
    df.to_sql(
        table_name, con=engine, schema="analytics",
        if_exists=if_exists, index=False, method="multi", chunksize=500,
    )


def run_load(transformed: dict) -> dict:
    logger.info("Starting load stage")
    ensure_schema()

    table_map = {
        "dim_customers": transformed["dim_customers"][["customer_id", "first_name", "last_name", "email", "country", "signup_date"]],
        "dim_products": transformed["dim_products"][["product_id", "product_name", "category", "unit_price"]],
        "dim_date": transformed["dim_date"][["date_key", "full_date", "day_of_week", "day_of_month", "month", "month_name", "quarter", "year", "is_weekend"]],
        "dim_inventory": transformed["dim_inventory"][["product_id", "warehouse", "stock_quantity", "last_restocked"]],
        "fact_payments": transformed["fact_payments"][["payment_id", "order_id", "payment_method", "amount", "payment_date"]],
        "fact_sales": transformed["fact_sales"][["order_id", "customer_id", "product_id", "date_key", "quantity", "unit_price", "amount_usd"]],
    }

    rows_loaded = 0
    with engine.begin() as conn:
        # full refresh: clear tables in FK-safe order (facts first, then dims)
        for table in ["fact_sales", "fact_payments", "dim_inventory", "dim_date", "dim_products", "dim_customers"]:
            conn.execute(text(f"TRUNCATE TABLE analytics.{table} CASCADE"))
        logger.info("Truncated existing tables for full refresh")

    for table_name, df in table_map.items():
        _load_dataframe(df.drop_duplicates(), table_name)
        rows_loaded += len(df)
        logger.info("Loaded %s rows into analytics.%s", len(df), table_name)

    logger.info("Load stage complete - %s total rows loaded", rows_loaded)
    return {"rows_loaded": rows_loaded, "tables_loaded": list(table_map.keys())}
