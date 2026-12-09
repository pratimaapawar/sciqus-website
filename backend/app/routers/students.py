"""
Student endpoints.

- Admins can do everything.
- A student can only read their own record (GET /students/me, or
  GET /students/{their own id}). Changing the id in the URL to someone
  else's returns 403.
"""

from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.database import transaction
from app.dependencies import AdminUser, CurrentUser, DbSession
from app.models import Course, Student, User
from app.schemas import DeleteMode, StudentCreate, StudentOut, StudentUpdate
from app.security import hash_password

router = APIRouter(prefix="/students", tags=["Students"])


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def get_student_or_404(db: Session, student_id: int) -> Student:
    """Load a student and their course in ONE query (a JOIN), instead of
    a second query for the course."""
    student = db.scalar(
        select(Student)
        .options(joinedload(Student.course))
        .where(Student.student_id == student_id)
    )
    if student is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Student {student_id} not found")
    return student


def ensure_course_exists(db: Session, course_id: int) -> None:
    """The brief: validate that the course exists before saving."""
    if db.get(Course, course_id) is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, f"Course {course_id} does not exist"
        )


def ensure_email_is_free(db: Session, email: str, exclude_student_id: int | None = None) -> None:
    """The email is also the student's login, so it must be unused by any
    other student and by any other account."""
    student_query = select(Student.student_id).where(Student.email == email)
    if exclude_student_id is not None:
        student_query = student_query.where(Student.student_id != exclude_student_id)

    user_query = select(User.user_id).where(User.username == email)
    if exclude_student_id is not None:
        user_query = user_query.where(
            (User.student_id.is_(None)) | (User.student_id != exclude_student_id)
        )

    if db.scalar(student_query) is not None or db.scalar(user_query) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Email '{email}' is already registered")


def duplicate_email_error() -> HTTPException:
    return HTTPException(status.HTTP_409_CONFLICT, "Email is already registered")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@router.post(
    "", response_model=StudentOut, status_code=status.HTTP_201_CREATED,
    summary="Register a student with a course (admin)",
)
def create_student(payload: StudentCreate, db: DbSession, _admin: AdminUser):
    """
    Creates the student **and** their login account (username = email) in
    one transaction: if either insert fails, neither is saved.
    """
    ensure_course_exists(db, payload.course_id)
    ensure_email_is_free(db, payload.email)

    student = Student(**payload.model_dump(exclude={"password"}))
    student.user = User(
        username=payload.email,
        hashed_password=hash_password(payload.password),
        role="student",
    )
    try:
        with transaction(db):
            db.add(student)  # also adds student.user
    except IntegrityError:
        raise duplicate_email_error() from None

    return get_student_or_404(db, student.student_id)


@router.get(
    "", response_model=list[StudentOut],
    summary="All students with their course details (admin)",
)
def list_students(db: DbSession, _admin: AdminUser):
    # joinedload: students and their courses come back from one JOIN query,
    # not one extra query per student (the "N+1 queries" problem).
    return db.scalars(
        select(Student).options(joinedload(Student.course)).order_by(Student.student_id)
    ).all()


@router.get("/me", response_model=StudentOut, summary="My own student record (student)")
def read_my_record(user: CurrentUser, db: DbSession):
    if user.student_id is None:
        raise HTTPException(
            status.HTTP_404_NOT_FOUND, "This account has no student record (admin account)"
        )
    return get_student_or_404(db, user.student_id)


@router.get(
    "/{student_id}", response_model=StudentOut,
    summary="One student with course details (admin, or the student themselves)",
)
def read_student(student_id: int, db: DbSession, user: CurrentUser):
    # Checked BEFORE loading the record: a student gets 403 for every other
    # id, so they cannot even discover which ids exist.
    if user.role != "admin" and user.student_id != student_id:
        raise HTTPException(
            status.HTTP_403_FORBIDDEN, "You can only view your own student record"
        )
    return get_student_or_404(db, student_id)


@router.patch(
    "/{student_id}", response_model=StudentOut,
    summary="Update a student, including course reassignment (admin)",
)
def update_student(student_id: int, payload: StudentUpdate, db: DbSession, _admin: AdminUser):
    """
    Send only the fields that change. `"course_id": 2` moves the student to
    course 2; `"course_id": null` removes their course assignment.
    Changing the email also changes their login username, in the same
    transaction.
    """
    student = get_student_or_404(db, student_id)
    changes = payload.model_dump(exclude_unset=True)

    if changes.get("course_id") is not None:
        ensure_course_exists(db, changes["course_id"])
    if "email" in changes and changes["email"] != student.email:
        ensure_email_is_free(db, changes["email"], exclude_student_id=student_id)

    try:
        with transaction(db):
            for field, value in changes.items():
                setattr(student, field, value)
            if "email" in changes and student.user is not None:
                student.user.username = changes["email"]
    except IntegrityError:
        raise duplicate_email_error() from None

    # Re-read the row: the session still holds the course object loaded
    # before the change, and the response must show the NEW course.
    db.refresh(student)
    return student


@router.delete(
    "/{student_id}", status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a student (admin)",
)
def delete_student(
    student_id: int,
    db: DbSession,
    _admin: AdminUser,
    mode: Annotated[
        DeleteMode,
        Query(
            description=(
                "`restrict` (default): refuse if the student is assigned to a course. "
                "`cascade`: delete the student together with their course assignment "
                "and login account."
            )
        ),
    ] = DeleteMode.restrict,
):
    student = get_student_or_404(db, student_id)

    if mode == DeleteMode.restrict and student.course_id is not None:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"Student {student_id} is enrolled in course {student.course.course_code}. "
            "Remove the course assignment first (PATCH with \"course_id\": null) "
            "or delete with ?mode=cascade.",
        )

    with transaction(db):
        db.delete(student)  # the login account goes too (ON DELETE CASCADE)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
