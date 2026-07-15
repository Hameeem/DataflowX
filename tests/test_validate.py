"""
Tests for the validation stage. Uses the actual sample data in data/raw/,
which was generated WITH known, intentional data quality issues so these
assertions are checking real detection, not hardcoded/fake numbers.
"""
from src.validate import run_validation


def test_validation_report_has_all_sections(raw_data):
    report = run_validation(raw_data)
    for key in ["customers", "products", "orders", "payments", "inventory"]:
        assert key in report


def test_validation_detects_duplicate_customer(raw_data):
    report = run_validation(raw_data)
    assert report["customers"]["duplicate_ids"] >= 1


def test_validation_detects_invalid_email(raw_data):
    report = run_validation(raw_data)
    assert report["customers"]["null_emails"] >= 1
    assert report["customers"]["invalid_emails"] >= 1


def test_validation_detects_negative_product_price(raw_data):
    report = run_validation(raw_data)
    assert report["products"]["negative_or_null_prices"] >= 1


def test_validation_detects_null_customer_id_in_orders(raw_data):
    report = run_validation(raw_data)
    assert report["orders"]["null_customer_ids"] >= 1


def test_validation_detects_invalid_order_date(raw_data):
    report = run_validation(raw_data)
    assert report["orders"]["invalid_dates"] >= 1


def test_validation_detects_negative_payment(raw_data):
    report = run_validation(raw_data)
    assert report["payments"]["negative_amounts"] >= 1


def test_validation_detects_orphan_payment(raw_data):
    report = run_validation(raw_data)
    assert report["payments"]["orphan_order_ids"] >= 1


def test_validation_detects_negative_stock(raw_data):
    report = run_validation(raw_data)
    assert report["inventory"]["negative_stock"] >= 1
