"""Login and "who am I"."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select

from app.dependencies import CurrentUser, DbSession
from app.models import User
from app.schemas import Token, UserOut
from app.security import create_access_token, verify_password

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=Token, summary="Log in and get an access token")
def login(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: DbSession):
    """
    Send `username` and `password` as form fields (this is the OAuth2
    standard, which is also what Swagger's **Authorize** button uses).

    - Admin: username `admin`
    - Student: username is the student's email
    """
    username = form.username.strip().lower()
    user = db.scalar(select(User).where(User.username == username))

    # Same message whether the username or the password is wrong, so the
    # API does not reveal which usernames exist.
    if user is None or not verify_password(form.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return Token(access_token=create_access_token(user.user_id, user.role))


@router.get("/me", response_model=UserOut, summary="The logged-in account")
def read_me(user: CurrentUser):
    return user
