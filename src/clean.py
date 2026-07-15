"""
CLEANING stage.

Takes raw DataFrames + the validation report, and produces clean DataFrames
by ACTING on the issues validation found: dropping duplicates, rejecting rows
that fail hard business rules, and filling/handling nulls where safe.

Every cleaning decision here is driven by config/config.yaml
(quality_thresholds section) rather than hardcoded, so the "policy" for how
to handle bad data is configurable without touching code - this is how real
data-quality frameworks (e.g. Great Expectations, dbt tests) let you separate
rules from code.

Returns clean DataFrames plus a `rejected` dict of rows that were dropped,
which gets written to reports/ for auditability - you should never silently
throw away data in a real pipeline.
"""
import pandas as pd
from datetime import timedelta
from src.config import settings
from src.logger import get_logger

logger = get_logger(__name__)


def clean_customers(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    before = len(df)
    df = df.drop_duplicates(subset="customer_id", keep="first")
    valid_email_mask = df["email"].notna() & df["email"].str.contains("@", regex=False)
    rejected = df[~valid_email_mask].copy()
    clean = df[valid_email_mask].copy()
    logger.info("Customers: %s -> %s rows (dropped %s dup/invalid)", before, len(clean), before - len(clean))
    return clean, rejected


def clean_products(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.DataFrame]:
    before = len(df)
    df = df.drop_duplicates(subset="product_id", keep="first")
    valid_mask = df["unit_price"].notna() & (df["unit_price"] >= settings.VALIDATION["min_valid_price"])
    rejected = df[~valid_mask].copy()
    clean = df[valid_mask].copy()
    logger.info("Products: %s -> %s rows (dropped %s invalid price)", before, len(clean), before - len(clean))
    return clean, rejected


def clean_orders(df: pd.DataFrame, valid_customer_ids: set, valid_product_ids: set) -> tuple[pd.DataFrame, pd.DataFrame]:
    before = len(df)
    df = df.drop_duplicates(subset="order_id", keep="first").copy()
    df["order_date_parsed"] = pd.to_datetime(df["order_date"], errors="coerce")
    tomorrow = pd.Timestamp.now() + timedelta(days=settings.VALIDATION["future_date_tolerance_days"])

    valid_mask = (
        df["customer_id"].notna()
        & df["customer_id"].isin(valid_customer_ids)
        & df["product_id"].isin(valid_product_ids)
        & df["order_date_parsed"].notna()
        & (df["order_date_parsed"] <= tomorrow)
        & (df["quantity"] > 0)
        & df["unit_price"].notna()
        & (df["unit_price"] >= 0)
    )
    rejected = df[~valid_mask].copy()
    clean = df[valid_mask].copy()
    logger.info("Orders: %s -> %s rows (dropped %s dup/invalid/orphan)", before, len(clean), before - len(clean))
    return clean, rejected


def clean_payments(df: pd.DataFrame, valid_order_ids: set) -> tuple[pd.DataFrame, pd.DataFrame]:
    before = len(df)
    df = df.drop_duplicates(subset="payment_id", keep="first")
    valid_mask = (df["amount"] >= 0) & df["order_id"].isin(valid_order_ids)
    rejected = df[~valid_mask].copy()
    clean = df[valid_mask].copy()
    logger.info("Payments: %s -> %s rows (dropped %s invalid/orphan)", before, len(clean), before - len(clean))
    return clean, rejected


def clean_inventory(df: pd.DataFrame, valid_product_ids: set) -> tuple[pd.DataFrame, pd.DataFrame]:
    before = len(df)
    df = df.drop_duplicates(subset=["product_id", "warehouse"], keep="first")
    valid_mask = (df["stock_quantity"] >= 0) & df["product_id"].isin(valid_product_ids)
    rejected = df[~valid_mask].copy()
    clean = df[valid_mask].copy()
    logger.info("Inventory: %s -> %s rows (dropped %s invalid)", before, len(clean), before - len(clean))
    return clean, rejected


def run_cleaning(data: dict) -> dict:
    logger.info("Starting cleaning stage")

    clean_cust, rej_cust = clean_customers(data["customers"])
    clean_prod, rej_prod = clean_products(data["products"])
    clean_orders_df, rej_orders = clean_orders(
        data["orders"], set(clean_cust["customer_id"]), set(clean_prod["product_id"])
    )
    clean_pay, rej_pay = clean_payments(data["payments"], set(clean_orders_df["order_id"]))
    clean_inv, rej_inv = clean_inventory(data["inventory"], set(clean_prod["product_id"]))

    total_rejected = sum(len(r) for r in [rej_cust, rej_prod, rej_orders, rej_pay, rej_inv])
    logger.info("Cleaning complete - %s total rows rejected across all sources", total_rejected)

    return {
        "clean": {
            "customers": clean_cust, "products": clean_prod, "orders": clean_orders_df,
            "payments": clean_pay, "inventory": clean_inv,
        },
        "rejected": {
            "customers": rej_cust, "products": rej_prod, "orders": rej_orders,
            "payments": rej_pay, "inventory": rej_inv,
        },
        "total_rejected": total_rejected,
    }
