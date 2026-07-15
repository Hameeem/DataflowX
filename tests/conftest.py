import pytest
from src.extract import extract_all


@pytest.fixture(scope="module")
def raw_data():
    """Loads the real sample data from data/raw/ once per test module."""
    return extract_all()
