"""
End-to-end API tests: each one calls the real endpoints through
FastAPI's TestClient, against a temporary SQLite database.

Run:  python -m pytest -v
"""

import sqlite3
from pathlib import Path

import pytest
from sqlalchemy import select

from app.database import Base, SessionLocal, transaction
from app.models import Course
from tests.conftest import AARAV_EMAIL, STUDENT_PASSWORD, login

NEW_STUDENT = {
    "first_name": "Riya",
    "last_name": "Kulkarni",
    "email": "Riya.Kulkarni@Example.com",
    "phone": "+91 98200 12345",
    "date_of_birth": "2003-04-18",
    "course_id": 2,
    "password": "Riya@2025",
}


# ===========================================================================
# Authentication
# ===========================================================================
class TestAuth:
    def test_admin_can_log_in(self, client):
        response = login(client, "admin", "Admin@12345")
        assert response.status_code == 200
        assert response.json()["token_type"] == "bearer"

    def test_wrong_password_is_rejected(self, client):
        assert login(client, "admin", "wrong-password").status_code == 401

    def test_unknown_user_gets_the_same_message(self, client):
        response = login(client, "nobody@example.com", "whatever123")
        assert response.status_code == 401
        assert response.json()["detail"] == "Incorrect username or password"

    def test_missing_token_is_rejected(self, client):
        assert client.get("/students").status_code == 401

    def test_tampered_token_is_rejected(self, client, admin):
        token = admin["Authorization"]
        forged = {"Authorization": token[:-3] + ("aaa" if not token.endswith("aaa") else "bbb")}
        assert client.get("/students", headers=forged).status_code == 401

    def test_me_returns_the_logged_in_account(self, client, aarav):
        body = client.get("/auth/me", headers=aarav).json()
        assert body == {"user_id": 2, "username": AARAV_EMAIL, "role": "student", "student_id": 1}

    def test_password_hash_never_appears_in_responses(self, client, admin):
        assert "hashed_password" not in client.get("/auth/me", headers=admin).text


# ===========================================================================
# Courses
# ===========================================================================
class TestCourses:
    def test_admin_lists_sample_courses(self, client, admin):
        codes = [c["course_code"] for c in client.get("/courses", headers=admin).json()]
        assert codes == ["FSWD-101", "DSP-201", "DBMS-210", "CCF-301", "UXD-110"]

    def test_student_cannot_list_all_courses(self, client, aarav):
        assert client.get("/courses", headers=aarav).status_code == 403

    def test_create_course(self, client, admin):
        payload = {"course_name": "Machine Learning Basics", "course_code": "mlb-220", "course_duration": 14}
        response = client.post("/courses", json=payload, headers=admin)
        assert response.status_code == 201
        assert response.json() == {
            "course_id": 6, "course_name": "Machine Learning Basics",
            "course_code": "MLB-220", "course_duration": 14,
        }

    def test_duplicate_course_code_is_rejected(self, client, admin):
        payload = {"course_name": "Another", "course_code": "fswd-101", "course_duration": 4}
        response = client.post("/courses", json=payload, headers=admin)
        assert response.status_code == 409
        assert "already exists" in response.json()["detail"]

    @pytest.mark.parametrize("bad", [
        {"course_name": "X", "course_code": "OK-1", "course_duration": 4},         # name too short
        {"course_name": "Valid", "course_code": "bad code!", "course_duration": 4},  # bad characters
        {"course_name": "Valid", "course_code": "OK-1", "course_duration": 0},      # not positive
        {"course_name": "Valid", "course_code": "OK-1"},                            # missing field
    ])
    def test_invalid_course_is_rejected(self, client, admin, bad):
        assert client.post("/courses", json=bad, headers=admin).status_code == 422

    def test_update_course_to_an_existing_code_is_rejected(self, client, admin):
        response = client.patch("/courses/2", json={"course_code": "FSWD-101"}, headers=admin)
        assert response.status_code == 409

    def test_update_course(self, client, admin):
        response = client.patch("/courses/4", json={"course_duration": 10}, headers=admin)
        assert response.status_code == 200
        assert response.json()["course_duration"] == 10

    def test_course_with_students_cannot_be_deleted(self, client, admin):
        response = client.delete("/courses/1", headers=admin)
        assert response.status_code == 409
        assert "still has 2 student(s)" in response.json()["detail"]

    def test_empty_course_can_be_deleted(self, client, admin):
        assert client.delete("/courses/5", headers=admin).status_code == 204
        assert client.get("/courses/5", headers=admin).status_code == 404

    def test_student_sees_only_their_own_course(self, client, aarav):
        assert client.get("/courses/1", headers=aarav).status_code == 200
        assert client.get("/courses/2", headers=aarav).status_code == 403

    def test_students_enrolled_in_a_course(self, client, admin):
        body = client.get("/courses/1/students", headers=admin).json()
        assert body["course"]["course_code"] == "FSWD-101"
        assert body["student_count"] == 2
        assert [s["first_name"] for s in body["students"]] == ["Aarav", "Kabir"]

    def test_students_of_a_missing_course(self, client, admin):
        assert client.get("/courses/999/students", headers=admin).status_code == 404


# ===========================================================================
# Students: create and read
# ===========================================================================
class TestStudentCreateAndRead:
    def test_register_student_with_course(self, client, admin):
        response = client.post("/students", json=NEW_STUDENT, headers=admin)
        assert response.status_code == 201
        body = response.json()
        assert body["student_id"] == 4
        assert body["email"] == "riya.kulkarni@example.com"  # stored in lowercase
        assert body["course"]["course_code"] == "DSP-201"
        assert "password" not in body

        # The new student can log in with their email and password.
        assert login(client, "riya.kulkarni@example.com", "Riya@2025").status_code == 200

    def test_course_must_exist_and_nothing_is_saved(self, client, admin):
        response = client.post("/students", json={**NEW_STUDENT, "course_id": 999}, headers=admin)
        assert response.status_code == 400
        assert response.json()["detail"] == "Course 999 does not exist"
        assert len(client.get("/students", headers=admin).json()) == 3

    def test_duplicate_email_is_rejected(self, client, admin):
        response = client.post("/students", json={**NEW_STUDENT, "email": AARAV_EMAIL}, headers=admin)
        assert response.status_code == 409

    @pytest.mark.parametrize("field, value", [
        ("email", "not-an-email"),
        ("date_of_birth", "2999-01-01"),
        ("phone", "abc"),
        ("password", "short"),
        ("first_name", ""),
    ])
    def test_invalid_student_is_rejected(self, client, admin, field, value):
        response = client.post("/students", json={**NEW_STUDENT, field: value}, headers=admin)
        assert response.status_code == 422

    def test_validation_errors_do_not_echo_the_password(self, client, admin):
        response = client.post("/students", json={**NEW_STUDENT, "password": "secret1"}, headers=admin)
        assert response.status_code == 422
        assert response.json()["detail"][0]["loc"] == ["body", "password"]
        assert "secret1" not in response.text

    def test_only_admin_can_register(self, client, aarav):
        assert client.post("/students", json=NEW_STUDENT, headers=aarav).status_code == 403

    def test_admin_lists_students_with_course_details(self, client, admin):
        students = client.get("/students", headers=admin).json()
        assert [(s["first_name"], s["course"]["course_code"]) for s in students] == [
            ("Aarav", "FSWD-101"), ("Isha", "DSP-201"), ("Kabir", "FSWD-101"),
        ]

    def test_student_cannot_list_all_students(self, client, aarav):
        assert client.get("/students", headers=aarav).status_code == 403

    def test_student_reads_own_record(self, client, aarav):
        assert client.get("/students/me", headers=aarav).json()["student_id"] == 1
        assert client.get("/students/1", headers=aarav).status_code == 200

    @pytest.mark.parametrize("other_id", [2, 3, 999])
    def test_student_cannot_read_another_record_by_changing_the_url(self, client, aarav, other_id):
        response = client.get(f"/students/{other_id}", headers=aarav)
        assert response.status_code == 403  # even for ids that do not exist

    def test_admin_has_no_student_record(self, client, admin):
        assert client.get("/students/me", headers=admin).status_code == 404

    def test_missing_student(self, client, admin):
        assert client.get("/students/999", headers=admin).status_code == 404


# ===========================================================================
# Students: update and delete
# ===========================================================================
class TestStudentUpdateAndDelete:
    def test_reassign_course(self, client, admin):
        response = client.patch("/students/1", json={"course_id": 3}, headers=admin)
        assert response.status_code == 200
        assert response.json()["course"]["course_code"] == "DBMS-210"
        assert client.get("/courses/1/students", headers=admin).json()["student_count"] == 1

    def test_reassign_to_missing_course_changes_nothing(self, client, admin):
        response = client.patch("/students/1", json={"course_id": 999, "phone": "+91 90000 00000"}, headers=admin)
        assert response.status_code == 400
        student = client.get("/students/1", headers=admin).json()
        assert student["course"]["course_id"] == 1
        assert student["phone"] == "+91 98765 43210"

    def test_changing_email_changes_the_login(self, client, admin):
        new_email = "aarav.new@example.com"
        assert client.patch("/students/1", json={"email": new_email}, headers=admin).status_code == 200
        assert login(client, AARAV_EMAIL, STUDENT_PASSWORD).status_code == 401
        assert login(client, new_email, STUDENT_PASSWORD).status_code == 200

    def test_email_taken_by_another_student(self, client, admin):
        response = client.patch("/students/1", json={"email": "isha.patel@example.com"}, headers=admin)
        assert response.status_code == 409

    def test_required_field_cannot_be_null(self, client, admin):
        assert client.patch("/students/1", json={"first_name": None}, headers=admin).status_code == 422

    def test_student_cannot_update(self, client, aarav):
        assert client.patch("/students/1", json={"phone": "+91 90000 00000"}, headers=aarav).status_code == 403

    def test_restrict_delete_refuses_enrolled_student(self, client, admin):
        response = client.delete("/students/1", headers=admin)
        assert response.status_code == 409
        assert "FSWD-101" in response.json()["detail"]
        assert client.get("/students/1", headers=admin).status_code == 200

    def test_restrict_delete_after_removing_the_course(self, client, admin):
        assert client.patch("/students/1", json={"course_id": None}, headers=admin).json()["course"] is None
        assert client.delete("/students/1", headers=admin).status_code == 204
        assert client.get("/students/1", headers=admin).status_code == 404

    def test_cascade_delete_removes_student_and_login(self, client, admin, aarav):
        assert client.delete("/students/1?mode=cascade", headers=admin).status_code == 204
        assert client.get("/students/1", headers=admin).status_code == 404
        # Their old token and their password both stop working.
        assert client.get("/students/me", headers=aarav).status_code == 401
        assert login(client, AARAV_EMAIL, STUDENT_PASSWORD).status_code == 401
        # The course itself is untouched.
        assert client.get("/courses/1/students", headers=admin).json()["student_count"] == 1

    def test_invalid_delete_mode(self, client, admin):
        assert client.delete("/students/1?mode=everything", headers=admin).status_code == 422

    def test_student_cannot_delete(self, client, aarav):
        assert client.delete("/students/1?mode=cascade", headers=aarav).status_code == 403


# ===========================================================================
# Database level: transactions and the SQL schema file
# ===========================================================================
class TestDatabase:
    def test_transaction_rolls_back_on_error(self):
        db = SessionLocal()
        try:
            with pytest.raises(RuntimeError):
                with transaction(db):
                    db.add(Course(course_name="Half Saved", course_code="HALF-1", course_duration=2))
                    db.flush()  # the INSERT has been sent...
                    raise RuntimeError("something failed")  # ...but then an error happens
            assert db.scalar(select(Course).where(Course.course_code == "HALF-1")) is None
        finally:
            db.close()

    def test_schema_sql_matches_the_models(self):
        schema = (Path(__file__).parent.parent / "sql" / "schema.sql").read_text(encoding="utf-8")
        connection = sqlite3.connect(":memory:")
        connection.executescript(schema)

        for table in Base.metadata.sorted_tables:
            sql_columns = {row[1] for row in connection.execute(f"PRAGMA table_info({table.name})")}
            assert sql_columns == set(table.columns.keys()), table.name

        assert connection.execute("SELECT COUNT(*) FROM courses").fetchone()[0] == 5

        # The foreign key is enforced: a student cannot point at a missing course.
        with pytest.raises(sqlite3.IntegrityError):
            connection.execute(
                "INSERT INTO students (first_name, last_name, email, course_id) "
                "VALUES ('A', 'B', 'a@example.com', 999)"
            )
        connection.close()
