# 01 — Project Overview

## Why This Project Exists

Companies that sell things (e-commerce, SaaS, retail) generate data
constantly: orders, payments, inventory changes, customer signups. That
data usually starts scattered — a CSV export here, a JSON dump there, a
live API somewhere else — and it's messy: duplicates, missing fields,
invalid values. A **Data Engineer's core job** is building the systems that
take this messy, scattered data and turn it into clean, structured,
trustworthy data that analysts and dashboards can rely on.

DataFlowX simulates exactly that job for a fictional e-commerce company.

## What It Does, In Plain English

1. Reads 5 different data files (like a company's daily data exports)
2. Checks each one for problems (missing customer IDs, negative prices, etc.)
3. Fixes what it safely can, and throws out (but logs) what it can't
4. Reshapes the clean data into a format optimized for reporting
5. Saves it into a proper database
6. That database powers dashboards showing revenue, top products, etc.

## Why Each Piece Exists (Preview)

| Piece | Why It Exists |
|---|---|
| PostgreSQL | A real database to store clean, structured data — not just files |
| SQLAlchemy | Lets Python talk to PostgreSQL safely, without writing raw SQL everywhere |
| Airflow | Automatically runs the pipeline on a schedule, and reruns failed steps |
| Docker | Makes sure the project runs identically on any machine |
| Data validation | Catches bad data BEFORE it corrupts your reports |
| Power BI | Turns database tables into charts humans can understand |

## How To Use These Notes

Read them in order (01 → 11). Each one assumes you've read the ones before
it. By the end, you should be able to explain any part of this project in
an interview without needing to look at the code.
