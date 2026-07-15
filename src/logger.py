"""
Central logging setup.

Every module gets a logger via `get_logger(__name__)` so log lines are traceable
to the exact file/function that produced them. Logs go to BOTH the console
(for local dev / Airflow task logs) and a rotating file (for audit history).

Why this matters in production: when a pipeline fails at 3AM, logs are the
only way to diagnose what happened without re-running everything.
"""
import logging
import sys
from logging.handlers import RotatingFileHandler
from pathlib import Path
from src.config import settings

_LOG_FORMAT = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s"
_DATE_FORMAT = "%Y-%m-%d %H:%M:%S"


def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)
    if logger.handlers:  # avoid duplicate handlers if called multiple times
        return logger

    logger.setLevel(settings.LOG_LEVEL)

    formatter = logging.Formatter(_LOG_FORMAT, datefmt=_DATE_FORMAT)

    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(formatter)
    logger.addHandler(console_handler)

    log_file = Path(settings.LOGS_DIR) / "dataflowx.log"
    file_handler = RotatingFileHandler(log_file, maxBytes=5_000_000, backupCount=5)
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)

    return logger
