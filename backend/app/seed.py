"""
Fill the database with sample courses, an admin account and three sample
students. Safe to run more than once: existing rows are left alone.

    python -m app.seed

The demo passwords come from SEED_ADMIN_PASSWORD / SEED_STUDENT_PASSWORD
(see .env.example). They are for a local demo only.
"""

import os
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models  # noqa: F401  (registers the tables)
from app.database import Base, SessionLocal, engine, transaction
from app.models import Course, Student, User
from app.security import hash_password

SAMPLE_COURSES = [
    # (course_name, course_code, course_duration in weeks)
    ("Full Stack Web Development", "FSWD-101", 24),
    ("Data Science with Python", "DSP-201", 20),
    ("Database Management Systems", "DBMS-210", 16),
    ("Cloud Computing Fundamentals", "CCF-301", 12),
    ("UI/UX Design Essentials", "UXD-110", 8),
]

SAMPLE_STUDENTS = [
    # (first_name, last_name, email, phone, date_of_birth, course_code)
    ("Aarav", "Sharma", "aarav.sharma@example.com", "+91 98765 43210", date(2002, 5, 14), "FSWD-101"),
    ("Isha", "Patel", "isha.patel@example.com", "+91 91234 56780", date(2003, 11, 2), "DSP-201"),
    ("Kabir", "Mehta", "kabir.mehta@example.com", None, date(2001, 8, 23), "FSWD-101"),
]


def seed_courses(db: Session) -> None:
    for name, code, weeks in SAMPLE_COURSES:
        if db.scalar(select(Course).where(Course.course_code == code)) is None:
            db.add(Course(course_name=name, course_code=code, course_duration=weeks))


def seed_admin(db: Session, username: str, password: str) -> None:
    if db.scalar(select(User).where(User.username == username)) is None:
        db.add(User(username=username, hashed_password=hash_password(password), role="admin"))


def seed_students(db: Session, password: str) -> None:
    db.flush()  # make the courses added above visible to the queries below
    for first, last, email, phone, born, code in SAMPLE_STUDENTS:
        if db.scalar(select(Student).where(Student.email == email)) is not None:
            continue
        course = db.scalar(select(Course).where(Course.course_code == code))
        student = Student(
            first_name=first, last_name=last, email=email, phone=phone,
            date_of_birth=born, course=course,
        )
        student.user = User(username=email, hashed_password=hash_password(password), role="student")
        db.add(student)


def main() -> None:
    admin_username = os.getenv("SEED_ADMIN_USERNAME", "admin").strip().lower()
    admin_password = os.getenv("SEED_ADMIN_PASSWORD", "Admin@12345")
    student_password = os.getenv("SEED_STUDENT_PASSWORD", "Student@123")

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        with transaction(db):  # everything is seeded, or nothing is
            seed_courses(db)
            seed_admin(db, admin_username, admin_password)
            seed_students(db, student_password)
    finally:
        db.close()

    print("Database ready.")
    print(f"  Admin login:   {admin_username} / {admin_password}")
    print(f"  Student login: {SAMPLE_STUDENTS[0][2]} / {student_password}  (any sample student)")


if __name__ == "__main__":
    main()
