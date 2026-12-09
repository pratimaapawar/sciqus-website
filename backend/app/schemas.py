"""
Pydantic schemas: the shape of the JSON the API accepts and returns.

FastAPI validates every request body against these classes before our code
runs, and answers 422 with a clear message when something is wrong. The
*Out* classes control exactly what is sent back, so a password hash can
never leak into a response.
"""

from datetime import date, datetime
from enum import Enum
from typing import Annotated

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    field_validator,
    model_validator,
)

# ---------------------------------------------------------------------------
# Reusable field types
# ---------------------------------------------------------------------------
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
CourseName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=100)]
# Letters, digits and hyphens; stored in capitals so "fswd-101" == "FSWD-101".
CourseCode = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, to_upper=True, min_length=2, max_length=20,
        pattern=r"^[A-Za-z0-9-]+$",
    ),
]
Duration = Annotated[int, Field(gt=0, le=520, description="Course length in weeks (1–520)")]
Phone = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^\+?[0-9 ()-]{7,20}$")]
Password = Annotated[str, StringConstraints(min_length=8, max_length=72)]


def check_password_bytes(password: str) -> str:
    """bcrypt only reads the first 72 *bytes*; reject longer passwords
    instead of silently ignoring the end of them."""
    if len(password.encode("utf-8")) > 72:
        raise ValueError("Password must be at most 72 bytes long")
    return password


def check_birth_date(value: date | None) -> date | None:
    if value is not None and value >= date.today():
        raise ValueError("date_of_birth must be in the past")
    return value


def check_not_null(model: BaseModel, fields: tuple[str, ...]) -> None:
    """In a partial update, a field may be left out, but a required
    field may not be sent as null."""
    for name in fields:
        if name in model.model_fields_set and getattr(model, name) is None:
            raise ValueError(f"{name} cannot be null")


class ORMModel(BaseModel):
    """Base for response schemas: lets Pydantic read SQLAlchemy objects."""

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Courses
# ---------------------------------------------------------------------------
class CourseCreate(BaseModel):
    course_name: CourseName
    course_code: CourseCode
    course_duration: Duration

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "course_name": "Machine Learning Basics",
                "course_code": "MLB-220",
                "course_duration": 14,
            }
        }
    )


class CourseUpdate(BaseModel):
    """Every field optional: send only what changes."""

    course_name: CourseName | None = None
    course_code: CourseCode | None = None
    course_duration: Duration | None = None

    @model_validator(mode="after")
    def required_fields_not_null(self):
        check_not_null(self, ("course_name", "course_code", "course_duration"))
        return self


class CourseOut(ORMModel):
    course_id: int
    course_name: str
    course_code: str
    course_duration: int


# ---------------------------------------------------------------------------
# Students
# ---------------------------------------------------------------------------
class StudentFields(BaseModel):
    first_name: Name
    last_name: Name
    email: EmailStr
    phone: Phone | None = None
    date_of_birth: date | None = None

    @field_validator("email")
    @classmethod
    def lowercase_email(cls, value: str) -> str:
        return value.lower()

    @field_validator("date_of_birth")
    @classmethod
    def birth_date_in_past(cls, value: date | None) -> date | None:
        return check_birth_date(value)


class StudentCreate(StudentFields):
    """Registering a student always assigns a course. The email and
    password become the student's login."""

    course_id: int = Field(gt=0)
    password: Password

    @field_validator("password")
    @classmethod
    def password_fits_bcrypt(cls, value: str) -> str:
        return check_password_bytes(value)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "first_name": "Riya",
                "last_name": "Kulkarni",
                "email": "riya.kulkarni@example.com",
                "phone": "+91 98200 12345",
                "date_of_birth": "2003-04-18",
                "course_id": 1,
                "password": "Riya@2025",
            }
        }
    )


class StudentUpdate(BaseModel):
    """Every field optional. Send "course_id": 3 to move the student to
    course 3, or "course_id": null to remove their course assignment."""

    first_name: Name | None = None
    last_name: Name | None = None
    email: EmailStr | None = None
    phone: Phone | None = None
    date_of_birth: date | None = None
    course_id: int | None = Field(default=None, gt=0)

    @field_validator("email")
    @classmethod
    def lowercase_email(cls, value: str | None) -> str | None:
        return value.lower() if value else value

    @field_validator("date_of_birth")
    @classmethod
    def birth_date_in_past(cls, value: date | None) -> date | None:
        return check_birth_date(value)

    @model_validator(mode="after")
    def required_fields_not_null(self):
        check_not_null(self, ("first_name", "last_name", "email"))
        return self

    model_config = ConfigDict(
        json_schema_extra={"example": {"phone": "+91 99300 55555", "course_id": 2}}
    )


class StudentOut(ORMModel):
    """A student with full course details (course is null if unassigned)."""

    student_id: int
    first_name: str
    last_name: str
    email: str
    phone: str | None
    date_of_birth: date | None
    created_at: datetime
    course: CourseOut | None


class StudentBrief(ORMModel):
    """A student without course details: used when listing a course's students."""

    student_id: int
    first_name: str
    last_name: str
    email: str
    phone: str | None


class CourseWithStudents(BaseModel):
    course: CourseOut
    student_count: int
    students: list[StudentBrief]


class DeleteMode(str, Enum):
    """How DELETE /students/{id} treats a student who has a course."""

    restrict = "restrict"  # refuse while the student is assigned to a course
    cascade = "cascade"    # delete anyway, together with the course assignment and login


# ---------------------------------------------------------------------------
# Authentication
# ---------------------------------------------------------------------------
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(ORMModel):
    user_id: int
    username: str
    role: str
    student_id: int | None
