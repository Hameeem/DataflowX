# Power BI Dashboard Guide

## 1. Connect Power BI to PostgreSQL

1. Power BI Desktop → **Get Data** → **PostgreSQL database**
2. Server: `localhost` (or your Docker host), Port: `5432`, Database: `dataflowx`
3. Use the credentials from your `.env` file
4. Under **Data Connectivity mode**, choose **Import** (dataset is small
   enough for this portfolio project; use DirectQuery at real production scale)
5. Select these views/tables from the `analytics` schema:
   - `vw_revenue_by_country`
   - `vw_top_products`
   - `vw_monthly_sales`
   - `vw_top_customers`
   - `fact_sales`, `dim_customers`, `dim_products`, `dim_date`, `fact_payments`, `dim_inventory`
     (for any drill-down visuals not covered by the pre-built views)

## 2. Suggested Pages & Visuals

**Page 1 — Executive Overview**
- Card visuals: Total Revenue, Total Orders, Average Order Value, Unique Customers
- Line chart: Monthly revenue trend (`vw_monthly_sales`)
- Map or bar chart: Revenue by country (`vw_revenue_by_country`)

**Page 2 — Products**
- Bar chart: Top 10 products by revenue (`vw_top_products`)
- Treemap: Revenue by category
- Table: Inventory status by warehouse (`dim_inventory`) with conditional
  formatting (red if `stock_quantity < 20`)

**Page 3 — Customers**
- Table: Top customers by lifetime value (`vw_top_customers`)
- Bar chart: Payment method distribution (`fact_payments` grouped by `payment_method`)
- Card: Repeat customer rate (see DAX measure below)

## 3. Useful DAX Measures

```dax
Total Revenue = SUM(fact_sales[total_amount])

Average Order Value = DIVIDE([Total Revenue], DISTINCTCOUNT(fact_sales[order_id]))

MoM Revenue Growth % =
VAR CurrentMonth = [Total Revenue]
VAR PreviousMonth =
    CALCULATE([Total Revenue], DATEADD(dim_date[full_date], -1, MONTH))
RETURN DIVIDE(CurrentMonth - PreviousMonth, PreviousMonth)

Repeat Customer Rate =
VAR RepeatCustomers =
    COUNTROWS(
        FILTER(
            VALUES(fact_sales[customer_id]),
            CALCULATE(COUNTROWS(fact_sales)) > 1
        )
    )
VAR TotalCustomers = DISTINCTCOUNT(fact_sales[customer_id])
RETURN DIVIDE(RepeatCustomers, TotalCustomers)

Customer LTV Tier =
VAR LTV = CALCULATE(SUM(fact_sales[total_amount]), ALLEXCEPT(dim_customers, dim_customers[customer_id]))
RETURN
    SWITCH(
        TRUE(),
        LTV >= 2000, "Gold",
        LTV >= 500, "Silver",
        "Bronze"
    )
```

## 4. Relationships to Set Up in Power BI's Model View

- `fact_sales[customer_id]` → `dim_customers[customer_id]` (Many-to-One)
- `fact_sales[product_id]` → `dim_products[product_id]` (Many-to-One)
- `fact_sales[date_key]` → `dim_date[date_key]` (Many-to-One), mark `dim_date`
  as a **Date Table** in Power BI for time-intelligence DAX functions to work
- `dim_inventory[product_id]` → `dim_products[product_id]` (Many-to-One)

These mirror the foreign keys already defined in `sql/init_schema.sql`, so
Power BI will typically auto-detect most of them on import.
