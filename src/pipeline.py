"""
PIPELINE ORCHESTRATOR.

This is the single entrypoint that runs the full ETL flow end-to-end:

    extract -> validate -> clean -> transform -> load -> reports

It also records each run in the `pipeline_runs` table (bonus feature: gives
you a monitoring/execution history for free) and writes a JSON validation
report + a JSON KPI report to reports/ on every run.

Run it directly with:  python -m src.pipeline
Airflow calls these same functions from dags/dataflowx_dag.py - the DAG is a
thin wrapper around this module, so the pipeline logic is testable and
runnable completely independently of Airflow.
"""
import json
import sys
import time
import traceback
from datetime import datetime
from pathlib import Path

from src.config import settings
from src.logger import get_logger
from src.extract import extract_all
from src.validate import run_validation
from src.clean import run_cleaning
from src.transform import run_transformation
from src.load import run_load
from src.db.session import SessionLocal
from src.db.models import PipelineRun

logger = get_logger(__name__)


def _write_json_report(data: dict, prefix: str) -> Path:
    ts = datetime.utcnow().strftime("%Y%m%dT%H%M%SZ")
    path = Path(settings.REPORTS_DIR) / f"{prefix}_{ts}.json"
    with open(path, "w") as f:
        json.dump(data, f, indent=2, default=str)
    logger.info("Wrote report: %s", path)
    return path


def _record_run(session, started_at, status, extracted=0, rejected=0, loaded=0, error=None):
    run = PipelineRun(
        started_at=started_at,
        finished_at=datetime.utcnow(),
        status=status,
        rows_extracted=extracted,
        rows_rejected=rejected,
        rows_loaded=loaded,
        error_message=error,
    )
    session.add(run)
    session.commit()


def run_pipeline() -> dict:
    started_at = datetime.utcnow()
    t0 = time.time()
    logger.info("=" * 60)
    logger.info("DataFlowX pipeline run started at %s", started_at.isoformat())
    logger.info("=" * 60)

    session = SessionLocal()
    try:
        # 1. EXTRACT
        raw_data = extract_all()
        total_extracted = sum(len(df) for df in raw_data.values())

        # 2. VALIDATE
        validation_report = run_validation(raw_data)
        _write_json_report(validation_report, "validation_report")

        # 3. CLEAN
        cleaning_result = run_cleaning(raw_data)

        # 4. TRANSFORM
        transformed = run_transformation(cleaning_result["clean"])
        _write_json_report(transformed["kpis"], "kpi_report")
        _write_json_report(transformed["exchange_rates"], "exchange_rate_report")

        # 5. LOAD
        load_result = run_load(transformed)

        elapsed = round(time.time() - t0, 2)
        logger.info("Pipeline completed successfully in %s seconds", elapsed)

        _record_run(
            session, started_at, "SUCCESS",
            extracted=total_extracted,
            rejected=cleaning_result["total_rejected"],
            loaded=load_result["rows_loaded"],
        )

        return {
            "status": "SUCCESS",
            "elapsed_seconds": elapsed,
            "rows_extracted": total_extracted,
            "rows_rejected": cleaning_result["total_rejected"],
            "rows_loaded": load_result["rows_loaded"],
            "kpis": transformed["kpis"],
        }

    except Exception as e:
        logger.error("Pipeline FAILED: %s", e)
        logger.error(traceback.format_exc())
        _record_run(session, started_at, "FAILED", error=str(e))
        raise
    finally:
        session.close()


if __name__ == "__main__":
    result = run_pipeline()
    print(json.dumps(result, indent=2, default=str))
    sys.exit(0 if result["status"] == "SUCCESS" else 1)
