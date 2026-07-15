# 09 — Power BI

## What It Is

Power BI is a business intelligence tool: it connects to data sources
(like our PostgreSQL database) and turns tables into interactive charts,
dashboards, and reports that non-technical stakeholders can explore.

## Why Companies Use It

- Lets business users (marketing, sales, execs) explore data themselves
  without writing SQL
- Handles the "last mile" of data engineering — all the pipeline work
  (extract, clean, transform, load) exists to feed something like this
- Supports live/scheduled refresh, so dashboards stay current automatically

## How Our Project Uses It

Rather than making Power BI write complex SQL itself, `sql/init_schema.sql`
pre-defines **views** — `vw_revenue_by_country`, `vw_top_products`,
`vw_monthly_sales`, `vw_top_customers` — that already contain the grouped,
aggregated logic. Power BI just connects to these views like they were
plain tables. This is a common pattern: push reusable aggregation logic
into the database layer instead of duplicating it inside every dashboard.

See `docs/powerbi_dashboard.md` for the exact connection steps, suggested
visuals per page, and DAX measures for things the pre-built views don't
cover (like month-over-month growth, which needs Power BI's time
intelligence functions).

## Key Concepts

- **Import vs DirectQuery mode**: Import copies data into Power BI's own
  engine (fast, but needs manual/scheduled refresh); DirectQuery queries
  the database live on every interaction (always current, but slower) — we
  use Import since our dataset is small
- **DAX (Data Analysis Expressions)**: the formula language for calculated
  measures in Power BI (e.g. `Total Revenue = SUM(fact_sales[total_amount])`)
- **Relationships**: how Power BI knows fact and dimension tables connect —
  mirrors the foreign keys already defined in our database schema

## Common Interview Questions

- "Why push aggregation logic into database views instead of doing it all
  in Power BI?" (reusability — any tool can use the same view; also keeps
  business logic version-controlled in the codebase, not buried in a .pbix file)
- "What's the difference between Import and DirectQuery mode?"
- "What's a star schema's advantage for BI tools specifically?" (fewer,
  simpler joins → faster queries → snappier dashboards)
