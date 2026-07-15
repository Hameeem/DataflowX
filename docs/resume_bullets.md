# Resume Bullet Points

Pick 2-3 that fit your resume format best — don't use all of them, that's overkill for one project.

- Designed and built an end-to-end ETL pipeline (Python, SQLAlchemy,
  PostgreSQL) processing 5 heterogeneous data sources (CSV, JSON, REST API)
  into a star-schema analytics database, with automated data quality
  validation catching 8 distinct classes of data issues.

- Orchestrated a daily batch pipeline using Apache Airflow with task-level
  retries and dependency management; containerized the full stack (pipeline +
  PostgreSQL) with Docker Compose for reproducible local and cloud deployment.

- Implemented a configurable data validation and cleaning framework
  (duplicate detection, referential integrity checks, schema validation)
  driven by YAML-based business rules rather than hardcoded logic, with
  full audit trail via generated JSON quality reports.

- Integrated a third-party REST API (live currency exchange rates) with
  retry/exponential-backoff and graceful fallback, ensuring pipeline
  resilience against external service failures.

- Wrote a 19-test pytest suite covering validation, cleaning, and
  transformation logic, achieving deterministic, reproducible verification
  of data quality rules against a purpose-built dirty dataset.

- Built a normalized star-schema PostgreSQL database (dimension + fact
  tables, indexes, foreign keys, analytical views) powering a Power BI
  dashboard surfacing revenue, customer, and inventory KPIs.
