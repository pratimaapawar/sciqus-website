"""
Database connection, the session factory, and a transaction helper.

A *session* is SQLAlchemy's unit of work: it tracks the objects we load or
change and writes them to the database when we commit.
"""

from collections.abc import Iterator
from contextlib import contextmanager

from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import DATABASE_URL

# SQLite only allows a connection to be used by the thread that created it.
# FastAPI may run a request on a different thread, so we relax that check.
# Each request still gets its own session (see get_db below).
connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)


@event.listens_for(engine, "connect")
def enable_sqlite_foreign_keys(dbapi_connection, _connection_record):
    """SQLite ignores FOREIGN KEY constraints unless this is switched on
    for every new connection. Without it, ON DELETE RESTRICT/CASCADE and
    "course must exist" checks at the database level would do nothing."""
    if DATABASE_URL.startswith("sqlite"):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys = ON")
        cursor.close()


# expire_on_commit=False: objects keep their loaded values after commit,
# so we can return them in the response without another query.
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    """Parent class of every table model (see models.py)."""


def get_db() -> Iterator[Session]:
    """FastAPI dependency: one session per request, always closed afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@contextmanager
def transaction(db: Session) -> Iterator[None]:
    """
    Run a block of changes as ONE transaction: all of them are saved, or
    none are.

        with transaction(db):
            db.add(student)
            student.user = User(...)

    If anything inside the block raises an error, we roll back, so the
    database is never left half-updated. SQLite has no stored procedures,
    so this is how the API keeps multi-step changes consistent.
    """
    try:
        yield
        db.commit()
    except Exception:
        db.rollback()
        raise
