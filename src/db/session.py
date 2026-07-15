"""
Database engine/session factory. Uses connection pooling (SQLAlchemy default)
so the pipeline doesn't open a fresh TCP connection per query.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from src.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False, future=True)
