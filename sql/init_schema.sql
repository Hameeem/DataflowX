-- ============================================================
-- DataFlowX analytics database schema
-- Star-schema style: dimension tables + a sales fact table.
-- This is what runs automatically when the Postgres container starts.
-- ============================================================

CREATE SCHEMA IF NOT EXISTS analytics;
SET search_path TO analytics;

-- ---------------- DIMENSION: CUSTOMERS ----------------
CREATE TABLE IF NOT EXISTS dim_customers (
    customer_id      VARCHAR(20) PRIMARY KEY,
    first_name       VARCHAR(100) NOT NULL,
    last_name        VARCHAR(100) NOT NULL,
    email            VARCHAR(255),
    country          VARCHAR(100),
    signup_date      DATE,
    created_at       TIMESTAMP DEFAULT NOW()
);

-- ---------------- DIMENSION: PRODUCTS ----------------
CREATE TABLE IF NOT EXISTS dim_products (
    product_id       VARCHAR(20) PRIMARY KEY,
    product_name     VARCHAR(255) NOT NULL,
    category         VARCHAR(100),
    unit_price       NUMERIC(10, 2) CHECK (unit_price >= 0),
    created_at       TIMESTAMP DEFAULT NOW()
);

-- ---------------- DIMENSION: DATE ----------------
CREATE TABLE IF NOT EXISTS dim_date (
    date_key         INTEGER PRIMARY KEY,     -- YYYYMMDD
    full_date        DATE NOT NULL UNIQUE,
    day_of_week      VARCHAR(10),
    day_of_month     INTEGER,
    month            INTEGER,
    month_name       VARCHAR(10),
    quarter          INTEGER,
    year             INTEGER,
    is_weekend       BOOLEAN
);

-- ---------------- DIMENSION: INVENTORY ----------------
CREATE TABLE IF NOT EXISTS dim_inventory (
    inventory_id     SERIAL PRIMARY KEY,
    product_id       VARCHAR(20) REFERENCES dim_products(product_id),
    warehouse        VARCHAR(50),
    stock_quantity   INTEGER CHECK (stock_quantity >= 0),
    last_restocked   DATE,
    UNIQUE (product_id, warehouse)
);

-- ---------------- FACT: PAYMENTS ----------------
CREATE TABLE IF NOT EXISTS fact_payments (
    payment_id       VARCHAR(20) PRIMARY KEY,
    order_id         VARCHAR(20) NOT NULL,
    payment_method   VARCHAR(50),
    amount           NUMERIC(10, 2) CHECK (amount >= 0),
    payment_date     DATE
);

-- ---------------- FACT: SALES (grain = 1 row per order line) ----------------
CREATE TABLE IF NOT EXISTS fact_sales (
    order_id         VARCHAR(20) PRIMARY KEY,
    customer_id      VARCHAR(20) REFERENCES dim_customers(customer_id),
    product_id       VARCHAR(20) REFERENCES dim_products(product_id),
    date_key         INTEGER REFERENCES dim_date(date_key),
    quantity         INTEGER CHECK (quantity > 0),
    unit_price       NUMERIC(10, 2) CHECK (unit_price >= 0),
    total_amount     NUMERIC(12, 2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
    amount_usd       NUMERIC(12, 2),
    loaded_at        TIMESTAMP DEFAULT NOW()
);

-- ---------------- INDEXES ----------------
CREATE INDEX IF NOT EXISTS idx_fact_sales_customer ON fact_sales(customer_id);
CREATE INDEX IF NOT EXISTS idx_fact_sales_product ON fact_sales(product_id);
CREATE INDEX IF NOT EXISTS idx_fact_sales_date ON fact_sales(date_key);
CREATE INDEX IF NOT EXISTS idx_fact_payments_order ON fact_payments(order_id);
CREATE INDEX IF NOT EXISTS idx_dim_customers_country ON dim_customers(country);

-- ---------------- PIPELINE METADATA (bonus: run history / monitoring) ----------------
CREATE TABLE IF NOT EXISTS pipeline_runs (
    run_id           SERIAL PRIMARY KEY,
    started_at       TIMESTAMP NOT NULL,
    finished_at      TIMESTAMP,
    status           VARCHAR(20),            -- SUCCESS / FAILED / RUNNING
    rows_extracted   INTEGER,
    rows_rejected    INTEGER,
    rows_loaded      INTEGER,
    error_message    TEXT
);

-- ---------------- ANALYTICAL VIEWS ----------------
CREATE OR REPLACE VIEW vw_revenue_by_country AS
SELECT c.country, ROUND(SUM(s.total_amount), 2) AS revenue
FROM fact_sales s
JOIN dim_customers c ON s.customer_id = c.customer_id
GROUP BY c.country
ORDER BY revenue DESC;

CREATE OR REPLACE VIEW vw_top_products AS
SELECT p.product_name, p.category, SUM(s.quantity) AS units_sold,
       ROUND(SUM(s.total_amount), 2) AS revenue
FROM fact_sales s
JOIN dim_products p ON s.product_id = p.product_id
GROUP BY p.product_name, p.category
ORDER BY revenue DESC;

CREATE OR REPLACE VIEW vw_monthly_sales AS
SELECT d.year, d.month, d.month_name, ROUND(SUM(s.total_amount), 2) AS revenue,
       COUNT(*) AS order_count
FROM fact_sales s
JOIN dim_date d ON s.date_key = d.date_key
GROUP BY d.year, d.month, d.month_name
ORDER BY d.year, d.month;

CREATE OR REPLACE VIEW vw_top_customers AS
SELECT c.customer_id, c.first_name || ' ' || c.last_name AS customer_name,
       c.country, ROUND(SUM(s.total_amount), 2) AS lifetime_value,
       COUNT(*) AS total_orders
FROM fact_sales s
JOIN dim_customers c ON s.customer_id = c.customer_id
GROUP BY c.customer_id, customer_name, c.country
ORDER BY lifetime_value DESC;
