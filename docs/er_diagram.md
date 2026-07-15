# Entity-Relationship Diagram

```
                         ┌────────────────────┐
                         │   dim_customers     │
                         │─────────────────────│
                         │ PK customer_id       │
                         │    first_name        │
                         │    last_name         │
                         │    email              │
                         │    country            │
                         │    signup_date        │
                         └──────────┬───────────┘
                                    │ 1
                                    │
                                    │ N
                         ┌──────────▼───────────┐        ┌──────────────────────┐
                         │     fact_sales         │  N   1│     dim_products       │
                         │────────────────────────│◀──────│───────────────────────│
                         │ PK order_id             │        │ PK product_id          │
                         │ FK customer_id           │        │    product_name        │
                         │ FK product_id            │        │    category            │
                         │ FK date_key              │        │    unit_price          │
                         │    quantity              │        └───────────┬───────────┘
                         │    unit_price             │                    │ 1
                         │    total_amount (generated)│                   │
                         │    amount_usd              │                   │ N
                         └──────────┬────────────────┘        ┌───────────▼───────────┐
                                    │ N                        │    dim_inventory        │
                                    │                          │─────────────────────────│
                                    │ 1                        │ PK inventory_id (serial) │
                         ┌──────────▼───────────┐              │ FK product_id            │
                         │      dim_date          │             │    warehouse             │
                         │────────────────────────│             │    stock_quantity        │
                         │ PK date_key (YYYYMMDD)  │             │    last_restocked        │
                         │    full_date            │             └──────────────────────────┘
                         │    day_of_week           │
                         │    month / month_name    │
                         │    quarter / year         │
                         │    is_weekend             │
                         └────────────────────────┘

                         ┌────────────────────────┐
                         │     fact_payments         │
                         │───────────────────────────│
                         │ PK payment_id               │
                         │    order_id (logical FK      │
                         │       to fact_sales.order_id)│
                         │    payment_method            │
                         │    amount                    │
                         │    payment_date               │
                         └───────────────────────────┘

                         ┌────────────────────────┐
                         │      pipeline_runs        │   (monitoring / bonus feature)
                         │───────────────────────────│
                         │ PK run_id (serial)          │
                         │    started_at / finished_at │
                         │    status                    │
                         │    rows_extracted/rejected/  │
                         │       loaded                 │
                         │    error_message              │
                         └───────────────────────────┘
```

**Grain of `fact_sales`**: one row per order line item (order_id is the
grain and primary key since each order in the sample data is a single
product line — extendable to `order_id + line_number` for multi-item orders).

**Why `fact_payments.order_id` is a logical, not enforced, FK**: payments
can legitimately reference orders that were filtered out during cleaning
(e.g. a payment linked to a since-rejected order) — the pipeline logs these
as orphaned rather than crashing, which is closer to how real payment
reconciliation works.
