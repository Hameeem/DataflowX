"""
Exchange rate API client, with retry + exponential backoff.

Real-world APIs fail transiently (rate limits, network blips). Instead of
crashing the whole pipeline on the first hiccup, we retry a few times with
increasing delay using `tenacity`. If the API is unavailable entirely
(e.g. no API key configured, offline dev/demo), we fall back to a static
rate table so the pipeline still runs end-to-end - a common pattern for
demo/portfolio pipelines that depend on a free-tier external API.
"""
import requests
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from src.config import settings
from src.logger import get_logger

logger = get_logger(__name__)

# Fallback used if the live API is unreachable/unconfigured, so the demo
# always runs without requiring a paid API key.
_FALLBACK_RATES = {"EUR": 0.92, "GBP": 0.79, "INR": 83.4, "JPY": 157.2}


@retry(
    stop=stop_after_attempt(settings.MAX_RETRIES),
    wait=wait_exponential(multiplier=settings.RETRY_BACKOFF_SECONDS, min=1, max=10),
    retry=retry_if_exception_type(requests.RequestException),
    reraise=True,
)
def _call_exchange_rate_api() -> dict:
    url = f"https://v6.exchangerate-api.com/v6/{settings.EXCHANGE_RATE_API_KEY}/latest/{settings.EXCHANGE_RATE_BASE_CURRENCY}"
    response = requests.get(url, timeout=10)
    response.raise_for_status()
    return response.json()["conversion_rates"]


def get_exchange_rates() -> dict:
    """Returns {currency_code: rate_relative_to_USD}. Retries on failure,
    then falls back to a static table so downstream stages never crash
    just because a free external API had a bad day."""
    if not settings.EXCHANGE_RATE_API_KEY or settings.EXCHANGE_RATE_API_KEY == "your_api_key_here":
        logger.warning("No exchange rate API key configured - using fallback static rates")
        return _FALLBACK_RATES

    try:
        rates = _call_exchange_rate_api()
        logger.info("Fetched live exchange rates for %s", list(rates.keys())[:5])
        return {k: v for k, v in rates.items() if k in settings.EXCHANGE_TARGET_CURRENCIES}
    except requests.RequestException as e:
        logger.error("Exchange rate API failed after retries (%s) - using fallback rates", e)
        return _FALLBACK_RATES
