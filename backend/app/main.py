"""
The FastAPI application.

Run it with:   uvicorn app.main:app --reload
Swagger UI:    http://127.0.0.1:8000/docs
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError

from app import models  # noqa: F401  (registers the tables on Base.metadata)
from app.config import CORS_ORIGINS
from app.database import Base, engine
from app.routers import auth, courses, students


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Create any missing tables when the server starts. Existing tables
    # and data are left untouched.
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Student and Course Management API",
    description=(
        "Backend for the Sciqus backend task: manage courses and students, "
        "with JWT login and role-based access.\n\n"
        "**How to try it here:** click **Authorize**, log in with a demo "
        "account (see the README), then use any endpoint.\n\n"
        "- **Admin**: every operation.\n"
        "- **Student**: only their own student record and course."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Lets a browser app on another origin (e.g. the React dev server) call the API.
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(students.router)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(_request: Request, exc: RequestValidationError):
    """FastAPI's usual 422 format (type, loc, msg for each problem), minus
    the "input" field: the API never echoes submitted values back, because
    one of them could be a password."""
    errors = [
        {"type": error["type"], "loc": error["loc"], "msg": error["msg"]}
        for error in exc.errors()
    ]
    return JSONResponse(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, content={"detail": errors})


@app.exception_handler(IntegrityError)
async def integrity_error_handler(_request: Request, _exc: IntegrityError):
    """Safety net: if a database constraint (UNIQUE, FOREIGN KEY, CHECK)
    rejects a change that the route did not already catch, answer 409
    instead of a 500 error. The routes roll back first (see transaction())."""
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={"detail": "The change conflicts with existing data"},
    )


@app.get("/", tags=["Health"], summary="Is the API running?")
def health():
    return {"status": "ok", "docs": "/docs"}
