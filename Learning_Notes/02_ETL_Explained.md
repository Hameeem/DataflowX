# 02 — ETL Explained

## What ETL Means

**E**xtract, **T**ransform, **L**oad. It's the classic pattern for moving
data from where it's created to where it's analyzed.

- **Extract**: get the raw data (read a file, call an API, query another database)
- **Transform**: clean it, reshape it, calculate new fields from it
- **Load**: write the final result somewhere it can be queried (usually a database)

DataFlowX actually splits this into 5 stages, not 3, because real pipelines
usually separate **validation** and **cleaning** from a generic
"transform" step — they're different concerns:

```
Extract → Validate → Clean → Transform → Load
```

## Why Split Validate From Clean?

- **Validate** only *measures*: "how many rows have a negative price?" It
  doesn't change anything. This means you always have an honest picture of
  data quality, even if you later decide not to act on every issue.
- **Clean** *acts*: it decides what to do about each issue (drop it? keep
  it with a default value? reject the row entirely?).

Keeping these separate means you can test "did we correctly detect the
problem" and "did we correctly fix the problem" independently — which is
exactly what `tests/test_validate.py` and `tests/test_clean.py` do.

## Why Split Transform From Clean?

Cleaning works on data in its *original shape* (still looks like the
source CSVs). Transform reshapes it into a *new* shape (the star schema)
suited for reporting. Mixing these together would make debugging much
harder — if a KPI number looks wrong, you wouldn't know whether it's a
cleaning bug or a transformation bug.

## ETL vs ELT (a common interview question)

ELT (**E**xtract, **L**oad, **T**ransform) loads raw data into the
warehouse first, then transforms it using the warehouse's own compute
(common with tools like dbt + Snowflake/BigQuery). DataFlowX uses classic
ETL — transforming in Python before loading — because the dataset is small
enough that Python/pandas is simpler than standing up a second
transformation layer inside the database.

## How Our Project Implements It

- `src/extract.py` → Extract
- `src/validate.py` → Validate
- `src/clean.py` → Clean
- `src/transform.py` → Transform
- `src/load.py` → Load
- `src/pipeline.py` → glues all 5 together in order

## Common Interview Questions

- "What's the difference between ETL and ELT?"
- "Why would you validate data before transforming it?"
- "How do you handle a row that fails validation — drop it, fix it, or flag it?"
- "What happens if the pipeline fails halfway through?" (see 08_Logging.md
  and the `pipeline_runs` table)
