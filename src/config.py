"""
Centralized configuration loader.

Loads:
  1. Environment variables from .env (secrets, deployment-specific values)
  2. Static settings from config/config.yaml (pipeline behaviour/business rules)

Every other module imports `settings` from here instead of reading files itself.
This keeps configuration in ONE place, which is standard practice in production
pipelines - you don't want 10 files each doing os.getenv() independently.
"""
import os
import yaml
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

with open(BASE_DIR / "config" / "config.yaml", "r") as f:
    _yaml_config = yaml.safe_load(f)


class Settings:
    # --- Database ---
    POSTGRES_HOST = os.getenv("POSTGRES_HOST", "localhost")
    POSTGRES_PORT = os.getenv("POSTGRES_PORT", "5432")
    POSTGRES_DB = os.getenv("POSTGRES_DB", "dataflowx")
    POSTGRES_USER = os.getenv("POSTGRES_USER", "dataflowx_user")
    POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "change_me")
    # Leave unset for local Docker Postgres. Set to "require" for Neon
    # (and most other free managed Postgres hosts, which mandate SSL).
    POSTGRES_SSLMODE = os.getenv("POSTGRES_SSLMODE", "")

    @property
    def database_url(self) -> str:
        url = (
            f"postgresql+psycopg2://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}"
            f"@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"
        )
        if self.POSTGRES_SSLMODE:
            url += f"?sslmode={self.POSTGRES_SSLMODE}"
        return url

    # --- Exchange rate API ---
    EXCHANGE_RATE_API_KEY = os.getenv("EXCHANGE_RATE_API_KEY", "")
    EXCHANGE_RATE_BASE_CURRENCY = os.getenv("EXCHANGE_RATE_BASE_CURRENCY", "USD")

    # --- Pipeline paths (resolved to absolute paths) ---
    RAW_ORDERS = BASE_DIR / _yaml_config["paths"]["raw_orders"]
    RAW_CUSTOMERS = BASE_DIR / _yaml_config["paths"]["raw_customers"]
    RAW_PRODUCTS = BASE_DIR / _yaml_config["paths"]["raw_products"]
    RAW_PAYMENTS = BASE_DIR / _yaml_config["paths"]["raw_payments"]
    RAW_INVENTORY = BASE_DIR / _yaml_config["paths"]["raw_inventory"]
    PROCESSED_DIR = BASE_DIR / _yaml_config["paths"]["processed_dir"]
    REPORTS_DIR = BASE_DIR / _yaml_config["paths"]["reports_dir"]
    LOGS_DIR = BASE_DIR / _yaml_config["paths"]["logs_dir"]

    # --- Behaviour ---
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
    MAX_RETRIES = int(os.getenv("MAX_RETRIES", 3))
    RETRY_BACKOFF_SECONDS = int(os.getenv("RETRY_BACKOFF_SECONDS", 2))

    # --- Business rules from YAML ---
    VALIDATION = _yaml_config["validation"]
    QUALITY_THRESHOLDS = _yaml_config["quality_thresholds"]
    EXCHANGE_TARGET_CURRENCIES = _yaml_config["exchange_rate"]["target_currencies"]


settings = Settings()

# Ensure runtime directories exist
for d in [settings.PROCESSED_DIR, settings.REPORTS_DIR, settings.LOGS_DIR]:
    Path(d).mkdir(parents=True, exist_ok=True)
