"""
Airflow DAG for DataFlowX.

Deliberately thin: each task calls into the already-tested src/ modules
rather than reimplementing logic in the DAG file. This is best practice -
DAG files should orchestrate, not contain business logic, so you can unit
test src/ without ever spinning up Airflow.

Flow:  extract -> validate -> transform (clean+transform+load) -> report -> notify

Schedule: runs daily at 2 AM (after upstream systems finish writing the
previous day's CSV/JSON dumps).
"""
from datetime import datetime, timedelta
from airflow import DAG
from airflow.operators.python import PythonOperator

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.extract import extract_all
from src.validate import run_validation
from src.clean import run_cleaning
from src.transform import run_transformation
from src.load import run_load
from src.pipeline import _write_json_report, _record_run
from src.db.session import SessionLocal

default_args = {
    "owner": "data_engineering",
    "depends_on_past": False,
    "retries": 2,
    "retry_delay": timedelta(minutes=5),
    "email_on_failure": False,  # set True + configure SMTP in production
}


def _extract(**context):
    data = extract_all()
    context["ti"].xcom_push(key="row_counts", value={k: len(v) for k, v in data.items()})
    # In a real deployment you'd push to a shared object store (S3/GCS) between
    # tasks instead of relying on in-memory XCom for full DataFrames.
    return "extract_complete"


def _validate_and_clean(**context):
    data = extract_all()  # re-extract for task isolation (Airflow tasks should be independently rerunnable)
    validation_report = run_validation(data)
    _write_json_report(validation_report, "validation_report")
    cleaning_result = run_cleaning(data)
    context["ti"].xcom_push(key="total_rejected", value=cleaning_result["total_rejected"])
    return cleaning_result["total_rejected"]


def _transform_and_load(**context):
    data = extract_all()
    cleaning_result = run_cleaning(data)
    transformed = run_transformation(cleaning_result["clean"])
    _write_json_report(transformed["kpis"], "kpi_report")
    load_result = run_load(transformed)
    context["ti"].xcom_push(key="rows_loaded", value=load_result["rows_loaded"])
    return load_result


def _notify_success(**context):
    rows_loaded = context["ti"].xcom_pull(key="rows_loaded", task_ids="transform_and_load")
    print(f"DataFlowX pipeline completed successfully. Rows loaded: {rows_loaded}")
    # Real deployment: send Slack webhook / email here.


with DAG(
    dag_id="dataflowx_etl_pipeline",
    default_args=default_args,
    description="DataFlowX: daily end-to-end e-commerce ETL pipeline",
    schedule_interval="0 2 * * *",   # every day at 2 AM
    start_date=datetime(2026, 1, 1),
    catchup=False,
    tags=["dataflowx", "etl", "portfolio"],
) as dag:

    extract_task = PythonOperator(task_id="extract", python_callable=_extract)
    validate_task = PythonOperator(task_id="validate_and_clean", python_callable=_validate_and_clean)
    load_task = PythonOperator(task_id="transform_and_load", python_callable=_transform_and_load)
    notify_task = PythonOperator(task_id="notify_success", python_callable=_notify_success)

    extract_task >> validate_task >> load_task >> notify_task
