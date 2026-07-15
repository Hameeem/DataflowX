"""
EXTRACT stage.

Responsible only for reading raw data from each source into pandas DataFrames.
No cleaning or business logic here - keeping extraction "dumb" makes it easy
to swap a CSV source for a database or API later without touching downstream code.
"""
import pandas as pd
import json
from src.config import settings
from src.logger import get_logger

logger = get_logger(__name__)


def extract_customers() -> pd.DataFrame:
    logger.info("Extracting customers from %s", settings.RAW_CUSTOMERS)
    return pd.read_csv(settings.RAW_CUSTOMERS)


def extract_products() -> pd.DataFrame:
    logger.info("Extracting products from %s", settings.RAW_PRODUCTS)
    return pd.read_csv(settings.RAW_PRODUCTS)


def extract_orders() -> pd.DataFrame:
    logger.info("Extracting orders from %s", settings.RAW_ORDERS)
    return pd.read_csv(settings.RAW_ORDERS)


def extract_payments() -> pd.DataFrame:
    logger.info("Extracting payments from %s", settings.RAW_PAYMENTS)
    return pd.read_csv(settings.RAW_PAYMENTS)


def extract_inventory() -> pd.DataFrame:
    logger.info("Extracting inventory from %s", settings.RAW_INVENTORY)
    with open(settings.RAW_INVENTORY, "r") as f:
        data = json.load(f)
    return pd.DataFrame(data)


def extract_all() -> dict:
    """Extract every source and return them keyed by name. Logs row counts,
    which is the first thing you want to see in production logs - if a source
    returns 0 rows, something upstream is broken."""
    data = {
        "customers": extract_customers(),
        "products": extract_products(),
        "orders": extract_orders(),
        "payments": extract_payments(),
        "inventory": extract_inventory(),
    }
    for name, df in data.items():
        logger.info("Extracted %s rows from '%s'", len(df), name)
    return data
