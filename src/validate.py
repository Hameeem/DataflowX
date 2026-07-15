"""
VALIDATION stage.

Checks raw data against business rules BEFORE cleaning/transformation.
Produces a structured validation report (dict) that gets saved to
reports/validation_report_<timestamp>.json after every run - this is what
you'd show a stakeholder (or interviewer) to prove the pipeline catches
bad data instead of silently loading garbage.

Design choice: validation does not mutate data. It only flags issues.
Cleaning (src/clean.py) decides what to actually do about each issue.
This separation makes each stage independently testable.
"""
import pandas as pd
from datetime import datetime, timedelta
from src.config import settings
from src.logger import get_logger

logger = get_logger(__name__)


def _check_required_columns(df: pd.DataFrame, required: list, source: str) -> list:
    missing = [c for c in required if c not in df.columns]
    if missing:
        logger.error("Schema validation FAILED for %s: missing columns %s", source, missing)
    return missing


def validate_customers(df: pd.DataFrame) -> dict:
    issues = {
        "missing_columns": _check_required_columns(df, settings.VALIDATION["required_customer_columns"], "customers"),
        "duplicate_ids": int(df["customer_id"].duplicated().sum()),
        "null_emails": int(df["email"].isna().sum()),
        "invalid_emails": int((~df["email"].fillna("").str.contains("@", regex=False)).sum()),
    }
    return issues


def validate_products(df: pd.DataFrame) -> dict:
    issues = {
        "missing_columns": _check_required_columns(df, settings.VALIDATION["required_product_columns"], "products"),
        "duplicate_ids": int(df["product_id"].duplicated().sum()),
        "negative_or_null_prices": int(
            (df["unit_price"].isna() | (df["unit_price"] < settings.VALIDATION["min_valid_price"])).sum()
        ),
    }
    return issues


def validate_orders(df: pd.DataFrame) -> dict:
    tomorrow = pd.Timestamp.now() + timedelta(days=settings.VALIDATION["future_date_tolerance_days"])
    order_dates = pd.to_datetime(df["order_date"], errors="coerce")

    issues = {
        "missing_columns": _check_required_columns(df, settings.VALIDATION["required_order_columns"], "orders"),
        "duplicate_ids": int(df["order_id"].duplicated().sum()),
        "null_customer_ids": int(df["customer_id"].isna().sum()),
        "invalid_dates": int((order_dates.isna() | (order_dates > tomorrow)).sum()),
        "negative_or_zero_quantity": int((df["quantity"] <= 0).sum()),
    }
    return issues


def validate_payments(df: pd.DataFrame, valid_order_ids: set) -> dict:
    issues = {
        "missing_columns": _check_required_columns(df, settings.VALIDATION["required_payment_columns"], "payments"),
        "negative_amounts": int((df["amount"] < 0).sum()),
        "orphan_order_ids": int((~df["order_id"].isin(valid_order_ids)).sum()),
    }
    return issues


def validate_inventory(df: pd.DataFrame) -> dict:
    issues = {
        "negative_stock": int((df["stock_quantity"] < 0).sum()),
        "duplicate_product_warehouse": int(df.duplicated(subset=["product_id", "warehouse"]).sum()),
    }
    return issues


def run_validation(data: dict) -> dict:
    """Runs all validators and returns a single combined report dict."""
    logger.info("Starting validation stage")

    report = {
        "run_timestamp": datetime.utcnow().isoformat(),
        "customers": validate_customers(data["customers"]),
        "products": validate_products(data["products"]),
        "orders": validate_orders(data["orders"]),
        "payments": validate_payments(data["payments"], set(data["orders"]["order_id"])),
        "inventory": validate_inventory(data["inventory"]),
    }

    total_issues = sum(
        v for section in report.values() if isinstance(section, dict)
        for v in section.values() if isinstance(v, int)
    )
    report["total_issues_found"] = total_issues
    logger.info("Validation complete - %s total issues found across all sources", total_issues)
    return report
