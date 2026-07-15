"""
SQLAlchemy ORM models mirroring sql/init_schema.sql.

Why have both a raw .sql file AND ORM models?
  - init_schema.sql is what Postgres runs on first boot (source of truth for DDL,
    including CHECK constraints and generated columns Postgres needs natively).
  - These ORM classes are what src/load.py uses to insert/query rows in Python
    with type safety and without hand-writing SQL everywhere.
This mirrors how real teams often keep migrations (SQL/Alembic) separate from
the application-level ORM layer.
"""
from sqlalchemy import (
    Column, String, Integer, Numeric, Date, DateTime, Boolean, ForeignKey, func
)
from sqlalchemy.orm import declarative_base

Base = declarative_base()
SCHEMA = "analytics"


class DimCustomer(Base):
    __tablename__ = "dim_customers"
    __table_args__ = {"schema": SCHEMA}

    customer_id = Column(String(20), primary_key=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255))
    country = Column(String(100))
    signup_date = Column(Date)
    created_at = Column(DateTime, server_default=func.now())


class DimProduct(Base):
    __tablename__ = "dim_products"
    __table_args__ = {"schema": SCHEMA}

    product_id = Column(String(20), primary_key=True)
    product_name = Column(String(255), nullable=False)
    category = Column(String(100))
    unit_price = Column(Numeric(10, 2))
    created_at = Column(DateTime, server_default=func.now())


class DimDate(Base):
    __tablename__ = "dim_date"
    __table_args__ = {"schema": SCHEMA}

    date_key = Column(Integer, primary_key=True)
    full_date = Column(Date, nullable=False, unique=True)
    day_of_week = Column(String(10))
    day_of_month = Column(Integer)
    month = Column(Integer)
    month_name = Column(String(10))
    quarter = Column(Integer)
    year = Column(Integer)
    is_weekend = Column(Boolean)


class DimInventory(Base):
    __tablename__ = "dim_inventory"
    __table_args__ = {"schema": SCHEMA}

    inventory_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(String(20), ForeignKey(f"{SCHEMA}.dim_products.product_id"))
    warehouse = Column(String(50))
    stock_quantity = Column(Integer)
    last_restocked = Column(Date)


class FactPayment(Base):
    __tablename__ = "fact_payments"
    __table_args__ = {"schema": SCHEMA}

    payment_id = Column(String(20), primary_key=True)
    order_id = Column(String(20), nullable=False)
    payment_method = Column(String(50))
    amount = Column(Numeric(10, 2))
    payment_date = Column(Date)


class FactSale(Base):
    __tablename__ = "fact_sales"
    __table_args__ = {"schema": SCHEMA}

    order_id = Column(String(20), primary_key=True)
    customer_id = Column(String(20), ForeignKey(f"{SCHEMA}.dim_customers.customer_id"))
    product_id = Column(String(20), ForeignKey(f"{SCHEMA}.dim_products.product_id"))
    date_key = Column(Integer, ForeignKey(f"{SCHEMA}.dim_date.date_key"))
    quantity = Column(Integer)
    unit_price = Column(Numeric(10, 2))
    amount_usd = Column(Numeric(12, 2))
    loaded_at = Column(DateTime, server_default=func.now())


class PipelineRun(Base):
    __tablename__ = "pipeline_runs"
    __table_args__ = {"schema": SCHEMA}

    run_id = Column(Integer, primary_key=True, autoincrement=True)
    started_at = Column(DateTime, nullable=False)
    finished_at = Column(DateTime)
    status = Column(String(20))
    rows_extracted = Column(Integer)
    rows_rejected = Column(Integer)
    rows_loaded = Column(Integer)
    error_message = Column(String)
