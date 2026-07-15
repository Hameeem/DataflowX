"""
TRANSFORMATION stage.

Turns clean, source-shaped DataFrames into the analytics/star-schema shape
that matches sql/init_schema.sql:
  - builds a date dimension from the distinct order dates seen
  - enriches fact_sales with a USD-normalized amount using live exchange rates
  - computes basic aggregates (used for the KPI report)

This is the stage a Data Engineering interviewer will ask the most about,
since it's where "raw data" becomes "a business-ready model".
"""
import pandas as pd
from src.exchange_rate_api import get_exchange_rates
from src.logger import get_logger

logger = get_logger(__name__)


def build_date_dimension(order_dates: pd.Series) -> pd.DataFrame:
    dates = pd.to_datetime(order_dates.dropna().unique())
    dim = pd.DataFrame({"full_date": dates})
    dim["date_key"] = dim["full_date"].dt.strftime("%Y%m%d").astype(int)
    dim["day_of_week"] = dim["full_date"].dt.day_name()
    dim["day_of_month"] = dim["full_date"].dt.day
    dim["month"] = dim["full_date"].dt.month
    dim["month_name"] = dim["full_date"].dt.month_name()
    dim["quarter"] = dim["full_date"].dt.quarter
    dim["year"] = dim["full_date"].dt.year
    dim["is_weekend"] = dim["full_date"].dt.dayofweek >= 5
    dim["full_date"] = dim["full_date"].dt.date
    logger.info("Built date dimension with %s distinct dates", len(dim))
    return dim.sort_values("date_key").reset_index(drop=True)


def build_fact_sales(orders: pd.DataFrame) -> pd.DataFrame:
    """orders here is already CLEAN. amount_usd defaults to amount since
    our source currency is USD; exchange rates are attached separately
    for multi-currency reporting (see enrich_with_exchange_rates)."""
    fact = orders[["order_id", "customer_id", "product_id", "quantity", "unit_price"]].copy()
    fact["date_key"] = pd.to_datetime(orders["order_date_parsed"]).dt.strftime("%Y%m%d").astype(int)
    fact["total_amount"] = fact["quantity"] * fact["unit_price"]
    fact["amount_usd"] = fact["total_amount"]  # base currency is USD
    logger.info("Built fact_sales with %s rows", len(fact))
    return fact


def enrich_with_exchange_rates(fact_sales: pd.DataFrame) -> dict:
    """Attaches a small lookup table of total revenue converted into each
    target currency - this is what the API integration is for. Returned
    separately (not merged into the fact table) since exchange rates are a
    point-in-time snapshot, not a per-row attribute."""
    rates = get_exchange_rates()
    total_usd = float(fact_sales["amount_usd"].sum())
    converted = {ccy: round(total_usd * rate, 2) for ccy, rate in rates.items()}
    logger.info("Total revenue converted to %s currencies via exchange rate API", len(converted))
    return {"rates_used": rates, "total_revenue_usd": round(total_usd, 2), "total_revenue_converted": converted}


def compute_kpis(fact_sales: pd.DataFrame, customers: pd.DataFrame, products: pd.DataFrame, payments: pd.DataFrame) -> dict:
    """Computes the numbers that will feed the Power BI dashboard / README metrics."""
    merged = fact_sales.merge(customers, on="customer_id", how="left").merge(products, on="product_id", how="left", suffixes=("", "_prod"))

    kpis = {
        "total_revenue": round(float(fact_sales["total_amount"].sum()), 2),
        "total_orders": int(len(fact_sales)),
        "average_order_value": round(float(fact_sales["total_amount"].mean()), 2),
        "unique_customers": int(fact_sales["customer_id"].nunique()),
        "revenue_by_country": merged.groupby("country")["total_amount"].sum().round(2).sort_values(ascending=False).to_dict(),
        "top_5_products_by_revenue": merged.groupby("product_name")["total_amount"].sum().round(2).sort_values(ascending=False).head(5).to_dict(),
        "payment_method_split": payments.groupby("payment_method")["amount"].sum().round(2).to_dict(),
    }
    logger.info("Computed KPIs: total_revenue=%s, total_orders=%s", kpis["total_revenue"], kpis["total_orders"])
    return kpis


def run_transformation(clean_data: dict) -> dict:
    logger.info("Starting transformation stage")
    orders = clean_data["orders"]

    date_dim = build_date_dimension(orders["order_date_parsed"])
    fact_sales = build_fact_sales(orders)
    fx = enrich_with_exchange_rates(fact_sales)
    kpis = compute_kpis(fact_sales, clean_data["customers"], clean_data["products"], clean_data["payments"])

    logger.info("Transformation stage complete")
    return {
        "dim_date": date_dim,
        "fact_sales": fact_sales,
        "dim_customers": clean_data["customers"],
        "dim_products": clean_data["products"],
        "dim_inventory": clean_data["inventory"],
        "fact_payments": clean_data["payments"],
        "exchange_rates": fx,
        "kpis": kpis,
    }
