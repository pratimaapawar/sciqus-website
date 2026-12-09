"""
Test setup. Every test gets a fresh database containing the sample data
from app/seed.py, so tests never depend on each other.
"""

import os
import tempfile

# These must be set BEFORE the app is imported, because app/config.py
# reads them once at import time.
_test_dir = tempfile.mkdtemp(prefix="student-course-tests-")
os.environ["DATABASE_URL"] = f"sqlite:///{_test_dir}/test.db"
os.environ["SECRET_KEY"] = "test-only-secret-key-0123456789abcdef"
os.environ["BCRYPT_ROUNDS"] = "4"  # fast hashing, tests only

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.database import Base, SessionLocal, engine, transaction  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed_admin, seed_courses, seed_students  # noqa: E402

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "Admin@12345"
STUDENT_PASSWORD = "Student@123"
# Seeded students: id 1 Aarav (FSWD-101), id 2 Isha (DSP-201), id 3 Kabir (FSWD-101)
AARAV_EMAIL = "aarav.sharma@example.com"


@pytest.fixture(autouse=True)
def fresh_database():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        with transaction(db):
            seed_courses(db)
            seed_admin(db, ADMIN_USERNAME, ADMIN_PASSWORD)
            seed_students(db, STUDENT_PASSWORD)
    finally:
        db.close()
    yield


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def login(client: TestClient, username: str, password: str):
    return client.post("/auth/login", data={"username": username, "password": password})


def auth_headers(client: TestClient, username: str, password: str) -> dict:
    response = login(client, username, password)
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture
def admin(client):
    return auth_headers(client, ADMIN_USERNAME, ADMIN_PASSWORD)


@pytest.fixture
def aarav(client):
    """Logged in as student 1 (Aarav, enrolled in course 1, FSWD-101)."""
    return auth_headers(client, AARAV_EMAIL, STUDENT_PASSWORD)
