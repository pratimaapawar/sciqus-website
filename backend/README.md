# Student and Course Management API

Backend for the **Sciqus Backend Task (DEC 2024)**: manage courses and the
students enrolled in them, with JWT login and role-based access.

**Stack:** Python 3.12+ · FastAPI · SQLite · SQLAlchemy 2 · Pydantic 2 · PyJWT · bcrypt · pytest

- **Admin:** can do everything.
- **Student:** can only view their own student record and their own course.
  Changing the id in the URL to another student's returns `403 Forbidden`.

---

## 1. Set up and run

All commands run from this `backend/` folder.

### Windows (PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1          # if blocked: Set-ExecutionPolicy -Scope Process Bypass
pip install -r requirements.txt

copy .env.example .env              # then set SECRET_KEY in .env (see below)
python -m app.seed                  # creates the database + sample data
uvicorn app.main:app --reload
```

### macOS / Linux

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env                # then set SECRET_KEY in .env (see below)
python -m app.seed
uvicorn app.main:app --reload
```

Generate a secret key for `.env`:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

(Without a `SECRET_KEY` the app still runs, using a temporary key, but every
restart logs everyone out. It prints a warning.)

### Open the API

| | |
|---|---|
| Swagger UI (try every endpoint) | http://127.0.0.1:8000/docs |
| ReDoc (read-only docs) | http://127.0.0.1:8000/redoc |
| Health check | http://127.0.0.1:8000/ |

In Swagger, click **Authorize**, enter a demo username and password, and
every request after that is sent with your token.

### Demo accounts (created by `python -m app.seed`)

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `Admin@12345` |
| Student (id 1, FSWD-101) | `aarav.sharma@example.com` | `Student@123` |
| Student (id 2, DSP-201) | `isha.patel@example.com` | `Student@123` |
| Student (id 3, FSWD-101) | `kabir.mehta@example.com` | `Student@123` |

These are for a local demo only. Change them with `SEED_ADMIN_PASSWORD` and
`SEED_STUDENT_PASSWORD` in `.env` before seeding. The seed script is safe to
run again: it skips rows that already exist.

---

## 2. Project structure

```
backend/
├── app/
│   ├── main.py           FastAPI app: routers, Swagger, error handlers
│   ├── config.py         Settings from environment variables / .env
│   ├── database.py       Engine, sessions, SQLite foreign keys, transaction()
│   ├── models.py         Tables: Course, Student, User (SQLAlchemy)
│   ├── schemas.py        Request/response shapes and validation (Pydantic)
│   ├── security.py       bcrypt password hashing, JWT create/verify
│   ├── dependencies.py   Current user, admin-only check, DB session
│   ├── seed.py           Sample courses, admin and students
│   └── routers/
│       ├── auth.py       POST /auth/login, GET /auth/me
│       ├── courses.py    Course endpoints
│       └── students.py   Student endpoints
├── sql/
│   ├── schema.sql        The schema as plain SQL + sample course data
│   └── sample_queries.sql  The API's main queries in SQL
├── tests/                53 automated API tests (pytest)
├── docs/
│   ├── API_EXAMPLES.md   Sample requests and real responses
│   └── screenshots/      Swagger UI screenshot
├── requirements.txt
└── .env.example
```

A request flows like this:

```
HTTP request → router function
             → dependencies: valid token? right role?   (401 / 403)
             → Pydantic: is the body valid?             (422)
             → checks: course exists? email/code free?  (400 / 404 / 409)
             → SQLAlchemy inside one transaction         (commit, or roll back)
             → response schema → JSON
```

---

## 3. Database design

```
courses 1 ──< students 1 ── 0..1 users
```

### `courses`

| Column | Type | Constraints |
|---|---|---|
| course_id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| course_name | VARCHAR(100) | NOT NULL |
| course_code | VARCHAR(20) | NOT NULL, **UNIQUE** (stored in capitals) |
| course_duration | INTEGER | NOT NULL, CHECK > 0 (weeks) |

### `students`

| Column | Type | Constraints |
|---|---|---|
| student_id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| first_name, last_name | VARCHAR(50) | NOT NULL |
| email | VARCHAR(120) | NOT NULL, UNIQUE (also the login username) |
| phone | VARCHAR(20) | optional |
| date_of_birth | DATE | optional, must be in the past |
| course_id | INTEGER | **FOREIGN KEY → courses.course_id ON DELETE RESTRICT**, indexed, nullable |
| created_at | DATETIME | NOT NULL, default now |

### `users`

| Column | Type | Constraints |
|---|---|---|
| user_id | INTEGER | PRIMARY KEY AUTOINCREMENT |
| username | VARCHAR(120) | NOT NULL, UNIQUE |
| hashed_password | VARCHAR(255) | NOT NULL (bcrypt hash, never the password) |
| role | VARCHAR(10) | CHECK IN ('admin', 'student') |
| student_id | INTEGER | UNIQUE, FOREIGN KEY → students ON DELETE CASCADE |

A CHECK constraint ties role and student together: an admin has no
`student_id`, a student account always has one.

### Key decisions

- **`course_id` is nullable.** A student is always registered *with* a
  course (the API requires it), but an admin can later remove the
  assignment. This is what makes the brief's two delete options meaningful.
- **`ON DELETE RESTRICT` on courses.** A course that still has students
  cannot be deleted, so no student is ever left pointing at a missing course.
- **Index on `students.course_id`.** "Students in course X" becomes an index
  lookup instead of a full table scan.
- **SQLite foreign keys are switched on** for every connection
  (`PRAGMA foreign_keys = ON` in `database.py`). SQLite ignores them otherwise.
- **`AUTOINCREMENT`**: ids of deleted rows are never reused.

The same schema as SQL is in [`sql/schema.sql`](sql/schema.sql). To build
the database by hand instead of with the app:

```bash
sqlite3 student_course.db < sql/schema.sql
```

A test (`test_schema_sql_matches_the_models`) checks that `schema.sql` and
`models.py` define the same tables and columns.

### Stored procedures and transactions

The brief lists stored procedures as optional. **SQLite does not support
stored procedures**, so the API gets the same guarantee with transactions:
`transaction()` in `app/database.py` wraps every change, and commits all of
it or rolls all of it back.

- Registering a student inserts the **student and their login account** in
  one transaction.
- Changing a student's email updates **the student and their login
  username** in one transaction.
- A failed check (for example, "course does not exist") happens *before*
  anything is written, so nothing is half-saved.

[`sql/sample_queries.sql`](sql/sample_queries.sql) shows the equivalent SQL
(JOINs, the enrolment query, and `BEGIN … COMMIT` blocks).

---

## 4. Endpoints

All endpoints except `/` and `/auth/login` need `Authorization: Bearer <token>`.

| Method | Path | Who | What |
|---|---|---|---|
| POST | `/auth/login` | anyone | Log in (form fields `username`, `password`), returns a JWT |
| GET | `/auth/me` | logged in | The current account |
| GET | `/courses` | admin | All courses |
| POST | `/courses` | admin | Create a course (duplicate code → 409) |
| GET | `/courses/{id}` | admin, or a student enrolled in it | One course |
| PATCH | `/courses/{id}` | admin | Update a course |
| DELETE | `/courses/{id}` | admin | Delete a course **with no students** (else 409) |
| GET | `/courses/{id}/students` | admin | Students enrolled in a course |
| POST | `/students` | admin | Register a student with a course (course must exist) |
| GET | `/students` | admin | All students with their course details |
| GET | `/students/me` | student | My own record |
| GET | `/students/{id}` | admin, or that student | One student with course details |
| PATCH | `/students/{id}` | admin | Update details, reassign (`"course_id": 2`) or unassign (`"course_id": null`) the course |
| DELETE | `/students/{id}?mode=restrict` | admin | Default. Refuses (409) if the student has a course |
| DELETE | `/students/{id}?mode=cascade` | admin | Deletes the student with their course assignment and login |

### Status codes

| Code | When |
|---|---|
| 200 / 201 / 204 | OK / created / deleted |
| 400 | The body names a course that does not exist |
| 401 | Missing, invalid or expired token, or wrong username/password |
| 403 | Logged in but not allowed (not an admin, or not your own record) |
| 404 | Not found |
| 409 | Conflicts with existing data: duplicate course code or email, or a refused delete |
| 422 | Validation failed (the response lists each field and why) |

Full sample requests with the real responses:
[`docs/API_EXAMPLES.md`](docs/API_EXAMPLES.md).

Quick example (bash):

```bash
TOKEN=$(curl -s -X POST http://127.0.0.1:8000/auth/login \
  -d "username=admin" -d "password=Admin@12345" | python -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

curl http://127.0.0.1:8000/students -H "Authorization: Bearer $TOKEN"
```

---

## 5. Security

- **Passwords** are hashed with bcrypt (random salt, cost 12). Only the hash
  is stored; responses never include it.
- **JWT** tokens are signed with `SECRET_KEY` (HS256) and expire after
  `ACCESS_TOKEN_EXPIRE_MINUTES` (default 60).
- **Roles are checked against the database on every request**, not trusted
  from the token. A deleted account's token stops working immediately.
- **Students cannot reach other records by changing the URL.** The
  permission check runs *before* the lookup, so every other id returns 403,
  even ids that don't exist.
- **Login errors** use one message for "no such user" and "wrong password",
  so the API doesn't reveal which usernames exist.
- **Validation errors** never echo submitted values back (so a rejected
  password is not repeated in the response).
- **Secrets stay out of git:** `.env` and the database file are in `.gitignore`.

---

## 6. Tests

```bash
python -m pytest -v
```

53 tests run against a temporary database. Each test starts from fresh sample
data. They cover:

- Login, wrong passwords, missing and forged tokens.
- Admin-only routes.
- A student blocked from other students' records.
- Duplicate course codes and emails.
- Every validation rule.
- Course reassignment, and that a failed update changes nothing.
- Both delete modes, and that a deleted student's token stops working.
- Transaction rollback.
- `schema.sql` matching the models, with foreign keys enforced.

---

## 7. Configuration

Set in `.env` (copy from `.env.example`) or as environment variables:

| Variable | Default | Purpose |
|---|---|---|
| `SECRET_KEY` | random per start | Signs JWTs. **Set this.** |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Token lifetime |
| `DATABASE_URL` | `sqlite:///./student_course.db` | Database location |
| `CORS_ORIGINS` | `http://localhost:5173` | Browser origins allowed (e.g. the React dev server) |
| `BCRYPT_ROUNDS` | `12` | Hashing cost |
| `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` / `SEED_STUDENT_PASSWORD` | see table above | Demo accounts |

To start over with an empty database, stop the server, delete
`student_course.db`, and run `python -m app.seed` again.
