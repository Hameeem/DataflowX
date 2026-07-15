"""Tests for the exchange rate client's fallback behaviour (no live network
calls are made in CI - fallback path is what's exercised without an API key)."""
from src.exchange_rate_api import get_exchange_rates, _FALLBACK_RATES


def test_falls_back_to_static_rates_without_api_key(monkeypatch):
    monkeypatch.setattr("src.config.settings.EXCHANGE_RATE_API_KEY", "")
    rates = get_exchange_rates()
    assert rates == _FALLBACK_RATES


def test_fallback_rates_cover_target_currencies():
    from src.config import settings
    for ccy in settings.EXCHANGE_TARGET_CURRENCIES:
        assert ccy in _FALLBACK_RATES
