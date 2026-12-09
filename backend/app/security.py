"""
Password hashing (bcrypt) and login tokens (JWT).

- bcrypt is deliberately slow and adds a random *salt* to every hash, so
  two users with the same password get different hashes, and stolen hashes
  are expensive to crack.
- A JWT is a signed string the client sends with each request
  ("Authorization: Bearer <token>"). We can verify the signature with
  SECRET_KEY, so nobody can forge or edit a token.
"""

from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.config import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    BCRYPT_ROUNDS,
    JWT_ALGORITHM,
    SECRET_KEY,
)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=BCRYPT_ROUNDS)).decode("utf-8")


def verify_password(password: str, hashed_password: str) -> bool:
    password_bytes = password.encode("utf-8")
    if len(password_bytes) > 72:  # bcrypt's limit; such a password was never stored
        return False
    return bcrypt.checkpw(password_bytes, hashed_password.encode("utf-8"))


def create_access_token(user_id: int, role: str) -> str:
    """The token says who the user is ("sub") and when it expires ("exp").
    The role is included for clients to read, but the API always re-checks
    the role from the database (see dependencies.py)."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user_id),
        "role": role,
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> dict:
    """Raises jwt.PyJWTError if the token is forged, malformed or expired."""
    return jwt.decode(token, SECRET_KEY, algorithms=[JWT_ALGORITHM])
