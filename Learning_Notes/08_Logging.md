# 08 — Logging

## Why This Exists

When a pipeline fails at 3 AM with nobody watching, logs are the ONLY way
to figure out what happened without re-running everything (which might not
even reproduce the failure if it was caused by that day's specific data).

## How Companies Approach This

Structured, leveled logging is standard: every log line has a timestamp,
a severity level (DEBUG/INFO/WARNING/ERROR), and the module it came from.
At larger scale, logs are shipped to a centralized system (e.g.
CloudWatch, Datadog, ELK stack) instead of just living in local files.

## How Our Project Does It

`src/logger.py` defines `get_logger(name)`, used by every module like:
```python
logger = get_logger(__name__)
logger.info("Extracted %s rows from '%s'", len(df), name)
```

Every log line writes to BOTH:
1. **Console** — visible in real time when running locally or watching
   Airflow task logs
2. **A rotating log file** (`logs/dataflowx.log`) — persists history, and
   "rotates" (starts a new file) once it hits 5MB, keeping 5 backups, so
   logs don't grow forever and fill up disk

## What Gets Logged

Following the brief's requirements: extraction started, row counts per
source, validation results, rows rejected during cleaning, transformation
completion, rows loaded, pipeline completion with elapsed time, and any
errors with full stack traces (`traceback.format_exc()` in
`src/pipeline.py`).

## Key Concepts

- **Log levels**: DEBUG < INFO < WARNING < ERROR < CRITICAL — you set a
  minimum level (we use INFO by default) and everything at or above that
  level gets logged
- **Rotating file handler**: prevents a single log file from growing
  unbounded
- **Structured logging** (not used here, but worth knowing): logging as
  JSON objects instead of plain text, making logs machine-parseable for
  tools like Datadog/Elasticsearch

## Common Interview Questions

- "What's the difference between INFO and ERROR level logs?"
- "Why log to a file AND the console?"
- "How would you debug a pipeline failure that happened overnight?"
  (check the log file for the ERROR line + stack trace, cross-reference
  with the `pipeline_runs` table for the run's status and row counts)
