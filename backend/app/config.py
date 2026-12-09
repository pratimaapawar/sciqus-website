"""
Settings, read once from environment variables (or a .env file).

Keeping every setting here means the rest of the code never calls
os.getenv directly, and secrets are never written into the source.
"""

import os
import secrets
import warnings
from pathlib import Path

from dotenv import load_dotenv

# The backend/ folder (this file is backend/app/config.py).
BASE_DIR = Path(__file__).resolve().parent.parent

# Load backend/.env if it exists. Real environment variables win over the file.
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'student_course.db'}")

# Secret used to sign JWTs. Without one we generate a random key so the app
# still runs locally, but then every restart logs everyone out.
SECRET_KEY = os.getenv("SECRET_KEY") or ""
if not SECRET_KEY:
    SECRET_KEY = secrets.token_urlsafe(32)
    warnings.warn(
        "SECRET_KEY is not set: using a temporary random key. "
        "Tokens will stop working when the server restarts. See .env.example.",
        stacklevel=1,
    )

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

# bcrypt work factor: each +1 doubles the time to hash (and to crack).
# 12 is a sensible default; the tests lower it so they run quickly.
BCRYPT_ROUNDS = int(os.getenv("BCRYPT_ROUNDS", "12"))

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
    if origin.strip()
]
