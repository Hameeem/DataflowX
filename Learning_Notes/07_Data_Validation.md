# 07 — Data Validation & Quality

## Why This Exists

"Garbage in, garbage out." A dashboard showing revenue is worthless if the
underlying data has duplicate orders being double-counted, or negative
prices dragging down totals. Data validation is how you catch these
problems BEFORE they reach a report someone makes a business decision from.

## How Companies Approach This

At small scale, teams write custom validation code (what we do here). At
larger scale, they often adopt declarative frameworks like **Great
Expectations** or **dbt tests**, where you *describe* a rule ("this column
should never be null") instead of writing imperative `if` checks — this
makes rules reusable, versionable, and readable by non-engineers.

## How Our Project Does It

`src/validate.py` checks 5 sources against rules defined in
`config/config.yaml` (not hardcoded — so the *policy* for what counts as
"bad data" is configurable without touching Python):

- **Missing required columns** (schema validation — did an upstream system
  change its export format?)
- **Duplicate IDs** (same order/customer/product appearing twice)
- **Null critical fields** (an order with no customer_id)
- **Invalid values** (negative prices, negative stock, future-dated orders)
- **Referential integrity** (a payment referencing an order_id that
  doesn't exist — an "orphan" record)

Every check returns a **count**, not a boolean — knowing "12 rows have
negative prices" is more actionable than just "some rows are bad."

`src/clean.py` then decides what to DO about each issue — see
`02_ETL_Explained.md` for why detection and action are kept separate.

## The Validation Report

Every pipeline run writes `reports/validation_report_<timestamp>.json` —
a permanent, timestamped record of exactly what data quality issues existed
in that day's data. This is what you'd show a stakeholder who asks "how do
you know the dashboard numbers are trustworthy?"

## Common Interview Questions

- "How do you decide whether to drop a bad row vs. try to fix it?" (depends
  on whether the fix would be a guess — we never invent a customer_id, but
  we DO drop exact duplicate rows keeping the first occurrence)
- "What's an orphan record, and how do you detect one?"
- "How would you validate data at a much larger scale (millions of rows)?"
  (push validation into the database/warehouse itself via SQL-based checks,
  e.g. dbt tests, rather than loading everything into pandas in memory)
- "What's the difference between schema validation and data quality
  validation?" (schema = are the right columns/types present; quality = are
  the values in those columns sensible)
