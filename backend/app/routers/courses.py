"""
Course endpoints.

Admins manage courses. A student may only read the course they are
enrolled in.
"""

from fastapi import APIRouter, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import transaction
from app.dependencies import AdminUser, CurrentUser, DbSession
from app.models import Course, Student
from app.schemas import CourseCreate, CourseOut, CourseUpdate, CourseWithStudents

router = APIRouter(prefix="/courses", tags=["Courses"])


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def get_course_or_404(db: Session, course_id: int) -> Course:
    course = db.get(Course, course_id)
    if course is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Course {course_id} not found")
    return course


def ensure_code_is_free(db: Session, code: str, exclude_course_id: int | None = None) -> None:
    """Friendly 409 before saving. The UNIQUE constraint on course_code is
    the real guarantee; this just gives a clear message."""
    query = select(Course.course_id).where(Course.course_code == code)
    if exclude_course_id is not None:
        query = query.where(Course.course_id != exclude_course_id)
    if db.scalar(query) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Course code '{code}' already exists")


def duplicate_code_error(code: str) -> HTTPException:
    return HTTPException(status.HTTP_409_CONFLICT, f"Course code '{code}' already exists")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@router.get("", response_model=list[CourseOut], summary="List all courses (admin)")
def list_courses(db: DbSession, _admin: AdminUser):
    return db.scalars(select(Course).order_by(Course.course_id)).all()


@router.post(
    "", response_model=CourseOut, status_code=status.HTTP_201_CREATED,
    summary="Create a course (admin)",
)
def create_course(payload: CourseCreate, db: DbSession, _admin: AdminUser):
    ensure_code_is_free(db, payload.course_code)
    course = Course(**payload.model_dump())
    try:
        with transaction(db):
            db.add(course)
    except IntegrityError:
        # Two requests raced: the database's UNIQUE constraint caught it.
        raise duplicate_code_error(payload.course_code) from None
    return course


@router.get(
    "/{course_id}", response_model=CourseOut,
    summary="One course (admin, or a student enrolled in it)",
)
def read_course(course_id: int, db: DbSession, user: CurrentUser):
    if user.role != "admin":
        # A student may only see their own course.
        own_course_id = user.student.course_id if user.student else None
        if own_course_id != course_id:
            raise HTTPException(
                status.HTTP_403_FORBIDDEN, "You can only view your own course"
            )
    return get_course_or_404(db, course_id)


@router.patch("/{course_id}", response_model=CourseOut, summary="Update a course (admin)")
def update_course(course_id: int, payload: CourseUpdate, db: DbSession, _admin: AdminUser):
    course = get_course_or_404(db, course_id)
    changes = payload.model_dump(exclude_unset=True)  # only the fields that were sent

    if "course_code" in changes:
        ensure_code_is_free(db, changes["course_code"], exclude_course_id=course_id)

    try:
        with transaction(db):
            for field, value in changes.items():
                setattr(course, field, value)
    except IntegrityError:
        raise duplicate_code_error(changes.get("course_code", course.course_code)) from None
    return course


@router.delete(
    "/{course_id}", status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a course with no students (admin)",
)
def delete_course(course_id: int, db: DbSession, _admin: AdminUser):
    course = get_course_or_404(db, course_id)

    enrolled = db.scalar(
        select(func.count()).select_from(Student).where(Student.course_id == course_id)
    )
    if enrolled:
        raise HTTPException(
            status.HTTP_409_CONFLICT,
            f"Course {course.course_code} still has {enrolled} student(s). "
            "Reassign or delete them first.",
        )

    with transaction(db):
        db.delete(course)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get(
    "/{course_id}/students", response_model=CourseWithStudents,
    summary="Students enrolled in a course (admin)",
)
def list_course_students(course_id: int, db: DbSession, _admin: AdminUser):
    course = get_course_or_404(db, course_id)
    # One query, filtered by the indexed course_id column.
    students = db.scalars(
        select(Student).where(Student.course_id == course_id).order_by(Student.student_id)
    ).all()
    return CourseWithStudents(course=course, student_count=len(students), students=students)
