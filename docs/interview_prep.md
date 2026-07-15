# Interview Preparation — DataFlowX

## "Walk me through this project"

"DataFlowX simulates a daily batch pipeline for an e-commerce company. Raw
data lands as CSVs and a JSON file from different upstream systems — orders,
customers, products, payments, inventory. My pipeline extracts all five,
runs them through validation to detect data quality issues, cleans what can
safely be cleaned and rejects what can't, transforms everything into a
star-schema model, enriches it with live currency conversion from an
external API, and loads it into PostgreSQL. Apache Airflow orchestrates it
on a daily schedule, and the whole thing is containerized with Docker so it
runs the same way locally as it would in production."

## Likely Questions & How to Answer Them

**Q: Why a star schema instead of just one big flat table?**
A: Star schemas separate descriptive attributes (dimensions: customers,
products, dates) from transactional measures (facts: sales, payments).
This keeps fact tables narrow and fast to aggregate, and lets BI tools like
Power BI build relationships instead of requiring pre-joined flat exports.
A flat table would also duplicate customer/product attributes on every row,
wasting storage and making updates error-prone.

**Q: How does your pipeline handle bad data?**
A: Validation and cleaning are separate stages on purpose. Validation is
read-only — it just measures and reports how many rows have each kind of
issue (nulls, duplicates, negative values, invalid foreign keys). Cleaning
then acts on that: drops duplicates keeping the first occurrence, and
rejects rows that fail hard rules like a negative price or an order
referencing a customer that doesn't exist. Every rejected row is kept, not
discarded, so there's an audit trail.

**Q: What happens if the exchange rate API is down?**
A: The client retries with exponential backoff a few times via `tenacity`,
and if it still fails, falls back to a static rate table so the pipeline
still completes instead of failing entirely on a non-critical dependency.
That's a deliberate reliability trade-off — currency conversion shouldn't
be a single point of failure for the whole nightly load.

**Q: Why full refresh instead of incremental loads?**
A: At this data volume (thousands of rows), truncating and reloading nightly
is simpler and has fewer failure modes than tracking watermarks/CDC. At real
production scale (millions of rows daily) I'd switch to incremental loads
keyed on an `updated_at` timestamp or a message queue (Kafka/CDC) instead.

**Q: How did you test this without a "real" production system?**
A: I generated a synthetic dataset with Faker and deliberately injected
known data quality issues — duplicate customer IDs, negative prices, null
foreign keys, future-dated orders — so my pytest suite tests against
real, reproducible bad data rather than assumptions. All 19 tests assert
that specific known issues are actually caught and cleaned.

**Q: What would you change for a real production deployment?**
A: Move validation rules into a declarative framework (Great Expectations
or dbt tests) so business analysts can add rules without touching Python;
switch to incremental loads; land raw files in S3/GCS instead of local
disk; add Airflow failure alerting via Slack; and add a CI pipeline running
tests on every PR before merge.

**Q: Why SQLAlchemy instead of raw SQL / an ORM like Django's?**
A: SQLAlchemy Core + a thin ORM layer gives type-safe Python access without
tying the project to a web framework. `to_sql()` gives fast bulk inserts for
the load stage, while the ORM models double as schema documentation that
stays in sync with the database via `Base.metadata`.
