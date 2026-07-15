# 04 — SQLAlchemy

## What It Is

SQLAlchemy is a Python library for talking to SQL databases. It has two
main layers we use:
1. **Core** — lets you build/execute SQL statements from Python
2. **ORM (Object-Relational Mapper)** — lets you represent database tables
   as Python classes, so a row becomes a Python object instead of a raw tuple

## Why Companies Use It

- Avoids writing raw SQL strings scattered across the codebase (harder to
  maintain, easier to introduce SQL injection bugs)
- The ORM models double as living documentation of the schema — anyone
  reading `src/db/models.py` sees the whole database structure in Python,
  without needing to open the database itself
- Works with any SQL database (Postgres, MySQL, SQLite) — swapping
  databases mostly just means changing the connection string

## How Our Project Uses It

- `src/db/models.py` — defines `DimCustomer`, `DimProduct`, `FactSale`, etc.
  as Python classes matching `sql/init_schema.sql`
- `src/db/session.py` — creates the database `engine` (manages the
  connection pool) and `SessionLocal` (used for individual transactions,
  e.g. writing to `pipeline_runs`)
- `src/load.py` — uses `pandas.DataFrame.to_sql()`, which uses SQLAlchemy
  under the hood, for fast bulk inserts of the transformed data

## Why Both an ORM AND Raw SQL (`init_schema.sql`)?

Some things — `CHECK` constraints, `GENERATED ALWAYS AS` columns, views —
are easiest and clearest to express in native SQL. The ORM models are for
the application code (inserting/querying rows in Python); the SQL file is
the authoritative schema definition. This mirrors how many real teams
separate migrations (SQL or a tool like Alembic) from the ORM layer.

## Key Concepts

- **Engine**: manages the actual connections to the database (connection
  pooling — reusing connections instead of opening a new one per query)
- **Session**: represents a single unit of work / transaction
- **Bulk insert**: writing many rows in one batch instead of one-by-one —
  drastically faster for loading thousands of rows

## Common Interview Questions

- "What's the difference between SQLAlchemy Core and the ORM?"
- "Why use an ORM instead of writing raw SQL?"
- "What's a connection pool, and why does it matter for performance?"
- "How would you handle a bulk insert of a million rows efficiently?"
  (chunking — see `chunksize=500` in `src/load.py`)
