"""Tests for the cleaning stage - verifies bad rows are actually removed
and good rows survive."""
from src.clean import run_cleaning


def test_cleaning_removes_duplicate_customers(raw_data):
    result = run_cleaning(raw_data)
    clean_customers = result["clean"]["customers"]
    assert clean_customers["customer_id"].duplicated().sum() == 0


def test_cleaning_removes_negative_priced_products(raw_data):
    result = run_cleaning(raw_data)
    clean_products = result["clean"]["products"]
    assert (clean_products["unit_price"] < 0).sum() == 0
    assert clean_products["unit_price"].isna().sum() == 0


def test_cleaning_removes_orders_with_null_customer(raw_data):
    result = run_cleaning(raw_data)
    clean_orders = result["clean"]["orders"]
    assert clean_orders["customer_id"].isna().sum() == 0


def test_cleaning_removes_negative_quantity_orders(raw_data):
    result = run_cleaning(raw_data)
    clean_orders = result["clean"]["orders"]
    assert (clean_orders["quantity"] <= 0).sum() == 0


def test_cleaning_removes_orphan_payments(raw_data):
    result = run_cleaning(raw_data)
    clean_orders_ids = set(result["clean"]["orders"]["order_id"])
    clean_payments = result["clean"]["payments"]
    assert clean_payments["order_id"].isin(clean_orders_ids).all()


def test_cleaning_reports_rejected_rows(raw_data):
    result = run_cleaning(raw_data)
    assert result["total_rejected"] > 0
    assert len(result["rejected"]["customers"]) >= 1
