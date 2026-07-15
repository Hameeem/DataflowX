# 05 — Apache Airflow

## What It Is

Airflow is an orchestration tool: it runs a sequence of tasks (a **DAG** —
Directed Acyclic Graph) on a schedule, tracks which tasks succeeded/failed,
retries failed tasks automatically, and gives you a web UI to see it all.

"Directed Acyclic Graph" just means: tasks have a defined order (directed),
and there are no circular dependencies (acyclic) — task A can lead to task
B, but B can't lead back to A.

## Why Companies Use It

- Manually running scripts and remembering to rerun failed ones doesn't
  scale past a handful of pipelines. Airflow automates scheduling,
  retrying, and alerting.
- Gives visibility: a web dashboard shows exactly which task in which
  pipeline failed, when, and why (via logs)
- Handles dependencies between tasks (don't start "load" until "validate"
  succeeds)

## How Our Project Uses It

`dags/dataflowx_dag.py` defines a DAG with 4 tasks:

```
extract → validate_and_clean → transform_and_load → notify_success
```

Each task calls into the same `src/` functions used by the standalone
`src/pipeline.py` — the DAG file itself contains almost no logic, just
orchestration. This is intentional: DAG files should be thin wrappers, so
the actual pipeline logic stays testable without needing Airflow running.

`default_args` configures automatic retries (`retries: 2`) with a 5-minute
delay — if a task fails due to a transient issue (network blip, DB
temporarily unreachable), Airflow retries it automatically before giving up
and alerting.

## Key Concepts

- **DAG**: the whole pipeline definition (which tasks, in what order)
- **Task / Operator**: a single unit of work (we use `PythonOperator` to
  run Python functions)
- **Schedule interval**: `"0 2 * * *"` is cron syntax for "every day at 2 AM"
- **XCom**: Airflow's mechanism for passing small pieces of data between
  tasks (we use it to pass row counts, not entire DataFrames — DataFrames
  are too large for XCom's storage, which is meant for small metadata)

## Common Interview Questions

- "What's a DAG, and why does it need to be acyclic?"
- "How does Airflow handle a failed task?"
- "Why not just use a cron job instead of Airflow?" (Airflow gives you
  retries, dependency management, a UI, alerting, and backfilling — a cron
  job just runs a script blindly with none of that)
- "What's XCom, and what are its limitations?" (small data only — not
  meant for passing large datasets between tasks)
