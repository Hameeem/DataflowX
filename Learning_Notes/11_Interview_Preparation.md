# 11 — Interview Preparation

See also `docs/interview_prep.md` for scripted answers. This file is a
quick-reference checklist of things you should be able to explain cold.

## Things You Should Be Able To Draw On A Whiteboard

- [ ] The 5-stage pipeline flow (extract → validate → clean → transform → load)
- [ ] The star schema (which tables are facts, which are dimensions, how
      they connect)
- [ ] The Airflow DAG's 4 tasks and their order

## Things You Should Be Able To Explain Without Notes

- [ ] Why validation and cleaning are separate stages
- [ ] Why the exchange rate API has retry + fallback logic
- [ ] What a CHECK constraint does and why it's a "second line of defense"
      after Python-level validation
- [ ] What full refresh means, and why you'd switch to incremental loads
      at larger scale
- [ ] What each of the 19 tests actually proves (pick 3-4 and be ready to
      explain what dirty data they're checking against)

## Numbers Worth Memorizing

- 5 data sources (4 CSV, 1 JSON) + 1 external REST API
- 5 pipeline stages
- 19 automated tests
- 7 database tables (4 dimension, 2 fact, 1 monitoring) + 4 analytical views
- 8 distinct data quality checks

## Questions To Ask Yourself Before The Interview

- "If I added a 6th data source tomorrow, which files would I touch?"
  (extract.py, validate.py, clean.py, transform.py — walk through each)
- "If revenue on the dashboard looked wrong, how would I debug it?"
  (check the KPI report JSON → check fact_sales row count → check
  validation report for that day → check logs for warnings/errors)
- "What's the one thing I'd change if this had to run 100x more data
  tomorrow?" (be ready with a specific, honest answer — see
  `docs/architecture.md`'s "What Would Change At Real Production Scale")

## A Note On Honesty In Interviews

If asked something this project doesn't cover (e.g. "have you used Kafka?"
or "have you done CDC?"), it's fine to say "not in this project, but here's
how I understand it works and how I'd approach adding it" — interviewers
respect honest reasoning over pretending prior experience you don't have.
