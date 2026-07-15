# 03 — PostgreSQL

## What It Is

PostgreSQL ("Postgres") is an open-source relational database — data is
stored in tables with rows and columns, tables can reference each other via
foreign keys, and you query it with SQL.

## Why Companies Use It

- Free and open source, but powerful enough for serious production systems
  (used by Instagram, Spotify, and many others at scale)
- Enforces data integrity through constraints (a `CHECK` can physically
  prevent a negative price from ever being stored, no matter what code
  writes to it)
- Excellent support in every BI tool (Power BI, Tableau, Looker all connect
  to it natively)
- ACID-compliant: transactions either fully happen or fully don't — no
  half-written data even if something crashes mid-write

## How Our Project Uses It

`sql/init_schema.sql` defines the entire database structure:
- **Tables**: `dim_customers`, `dim_products`, `dim_date`, `dim_inventory`,
  `fact_sales`, `fact_payments`, `pipeline_runs`
- **Constraints**: `CHECK (unit_price >= 0)` physically blocks bad data at
  the database level, as a last line of defense even if a bug slipped past
  Python-level validation
- **Indexes**: speed up the columns we filter/join on most (customer_id,
  product_id, date_key) — without them, queries would scan the entire table
  every time
- **Views**: `vw_top_products`, `vw_monthly_sales`, etc. — pre-written
  queries that Power BI connects to directly, so the dashboard doesn't need
  its own complex SQL

## Key Concepts

- **Primary Key (PK)**: uniquely identifies a row (`customer_id` in
  `dim_customers`)
- **Foreign Key (FK)**: a column that references another table's primary
  key (`fact_sales.customer_id` references `dim_customers.customer_id`) —
  this is what *enforces* that you can't have a sale for a customer that
  doesn't exist
- **Generated column**: `total_amount` in `fact_sales` is calculated
  automatically by Postgres (`quantity * unit_price`) — it's always
  correct and can never drift out of sync

## Common Interview Questions

- "What's a primary key vs a foreign key?"
- "Why use CHECK constraints if you already validate in Python?" (defense
  in depth — code can have bugs, constraints are a safety net)
- "What's an index, and why not put one on every column?" (indexes speed up
  reads but slow down writes and use disk space — you index columns you
  actually filter/join on)
- "What does ACID mean?"
