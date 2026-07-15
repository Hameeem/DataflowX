"""Tests for the transformation stage - shape and business-logic correctness
of the star schema outputs."""
import pandas as pd
from src.clean import run_cleaning
from src.transform import build_date_dimension, build_fact_sales, compute_kpis


def test_fact_sales_total_amount_is_quantity_times_price(raw_data):
    cleaning_result = run_cleaning(raw_data)
    orders = cleaning_result["clean"]["orders"]
    fact = build_fact_sales(orders)
    expected = (fact["quantity"] * fact["unit_price"]).round(2)
    assert (fact["total_amount"].round(2) == expected).all()


def test_date_dimension_has_no_duplicate_date_keys(raw_data):
    cleaning_result = run_cleaning(raw_data)
    orders = cleaning_result["clean"]["orders"]
    date_dim = build_date_dimension(orders["order_date_parsed"])
    assert date_dim["date_key"].duplicated().sum() == 0


def test_kpis_total_revenue_matches_fact_sales_sum(raw_data):
    cleaning_result = run_cleaning(raw_data)
    orders = cleaning_result["clean"]["orders"]
    fact = build_fact_sales(orders)
    kpis = compute_kpis(fact, cleaning_result["clean"]["customers"], cleaning_result["clean"]["products"], cleaning_result["clean"]["payments"])
    assert kpis["total_revenue"] == round(float(fact["total_amount"].sum()), 2)


def test_kpis_average_order_value_is_positive(raw_data):
    cleaning_result = run_cleaning(raw_data)
    orders = cleaning_result["clean"]["orders"]
    fact = build_fact_sales(orders)
    kpis = compute_kpis(fact, cleaning_result["clean"]["customers"], cleaning_result["clean"]["products"], cleaning_result["clean"]["payments"])
    assert kpis["average_order_value"] > 0
