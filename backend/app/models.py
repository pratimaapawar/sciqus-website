"""
Database tables, written as Python classes (SQLAlchemy ORM).

    courses 1 ──< students 1 ── 0..1 users
    (a course has many students; a student may have one login account)

The same schema, as plain SQL, is in sql/schema.sql.
"""

from datetime import date, datetime

from sqlalchemy import (
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Course(Base):
    __tablename__ = "courses"
    __table_args__ = (
        CheckConstraint("course_duration > 0", name="ck_courses_duration_positive"),
        # SQLite AUTOINCREMENT: ids of deleted rows are never handed out again.
        {"sqlite_autoincrement": True},
    )

    course_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    course_name: Mapped[str] = mapped_column(String(100), nullable=False)
    # unique=True creates a UNIQUE index: the database itself refuses duplicates.
    course_code: Mapped[str] = mapped_column(String(20), nullable=False, unique=True)
    course_duration: Mapped[int] = mapped_column(Integer, nullable=False)  # in weeks

    # passive_deletes="all": never let SQLAlchemy quietly set students'
    # course_id to NULL when a course is deleted. The database's
    # ON DELETE RESTRICT decides instead (the API also checks first).
    students: Mapped[list["Student"]] = relationship(
        back_populates="course", passive_deletes="all"
    )


class Student(Base):
    __tablename__ = "students"
    __table_args__ = ({"sqlite_autoincrement": True},)

    student_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    first_name: Mapped[str] = mapped_column(String(50), nullable=False)
    last_name: Mapped[str] = mapped_column(String(50), nullable=False)
    email: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    phone: Mapped[str | None] = mapped_column(String(20))
    date_of_birth: Mapped[date | None] = mapped_column(Date)

    # The foreign key to courses. It is nullable so an admin can remove a
    # student's course assignment. ondelete="RESTRICT": a course that still
    # has students cannot be deleted. index=True speeds up "students in a
    # course" lookups.
    course_id: Mapped[int | None] = mapped_column(
        ForeignKey("courses.course_id", ondelete="RESTRICT"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.current_timestamp()
    )

    course: Mapped[Course | None] = relationship(back_populates="students")
    # Deleting a student also deletes their login account.
    user: Mapped["User | None"] = relationship(
        back_populates="student", cascade="all, delete-orphan", passive_deletes=True
    )


class User(Base):
    """A login account. Admins have no student record; every student
    account is linked to exactly one student."""

    __tablename__ = "users"
    __table_args__ = (
        CheckConstraint("role IN ('admin', 'student')", name="ck_users_role"),
        CheckConstraint(
            "(role = 'admin' AND student_id IS NULL) OR "
            "(role = 'student' AND student_id IS NOT NULL)",
            name="ck_users_role_student_link",
        ),
        {"sqlite_autoincrement": True},
    )

    user_id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    username: Mapped[str] = mapped_column(String(120), nullable=False, unique=True)
    # Only the bcrypt hash is stored, never the password itself.
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(10), nullable=False)
    student_id: Mapped[int | None] = mapped_column(
        ForeignKey("students.student_id", ondelete="CASCADE"), unique=True
    )

    student: Mapped[Student | None] = relationship(back_populates="user")
