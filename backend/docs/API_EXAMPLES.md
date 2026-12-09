# Sample API requests and responses

Every response below was captured from the running API (`uvicorn app.main:app`) against a freshly seeded database (`python -m app.seed`). Tokens are truncated. `created_at` values reflect when the capture was run.

The commands use bash syntax. In PowerShell, use `curl.exe` and replace the `\` line breaks with `` ` ``. Or try everything interactively at http://127.0.0.1:8000/docs.

## 1. Authentication

### Health check

No login needed.

```bash
curl -X GET "http://127.0.0.1:8000/"
```

**Response: `200`**

```json
{
  "status": "ok",
  "docs": "/docs"
}
```

### Log in as admin

Form fields, not JSON (the OAuth2 standard). Save the token as `ADMIN_TOKEN`.

```bash
curl -X POST "http://127.0.0.1:8000/auth/login" \
  -d "username=admin"   -d "password=Admin@12345"
```

**Response: `200`**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5…(truncated)",
  "token_type": "bearer"
}
```

### Wrong password

The same message is returned for an unknown username.

```bash
curl -X POST "http://127.0.0.1:8000/auth/login" \
  -d "username=admin"   -d "password=wrong-password"
```

**Response: `401`**

```json
{
  "detail": "Incorrect username or password"
}
```

### No token

Every endpoint except `/` and `/auth/login` needs a token.

```bash
curl -X GET "http://127.0.0.1:8000/students"
```

**Response: `401`**

```json
{
  "detail": "Not authenticated"
}
```

## 2. Courses (admin)

### List courses

The five sample courses from the seed data.

```bash
curl -X GET "http://127.0.0.1:8000/courses" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Response: `200`**

```json
[
  {
    "course_id": 1,
    "course_name": "Full Stack Web Development",
    "course_code": "FSWD-101",
    "course_duration": 24
  },
  {
    "course_id": 2,
    "course_name": "Data Science with Python",
    "course_code": "DSP-201",
    "course_duration": 20
  },
  {
    "course_id": 3,
    "course_name": "Database Management Systems",
    "course_code": "DBMS-210",
    "course_duration": 16
  },
  {
    "course_id": 4,
    "course_name": "Cloud Computing Fundamentals",
    "course_code": "CCF-301",
    "course_duration": 12
  },
  {
    "course_id": 5,
    "course_name": "UI/UX Design Essentials",
    "course_code": "UXD-110",
    "course_duration": 8
  }
]
```

### Create a course

The code is stored in capitals.

```bash
curl -X POST "http://127.0.0.1:8000/courses" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"course_name": "Machine Learning Basics", "course_code": "mlb-220", "course_duration": 14}'
```

**Response: `201`**

```json
{
  "course_id": 6,
  "course_name": "Machine Learning Basics",
  "course_code": "MLB-220",
  "course_duration": 14
}
```

### Duplicate course code

Codes are unique (case-insensitive here because they are stored in capitals).

```bash
curl -X POST "http://127.0.0.1:8000/courses" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"course_name": "Another Web Course", "course_code": "FSWD-101", "course_duration": 10}'
```

**Response: `409`**

```json
{
  "detail": "Course code 'FSWD-101' already exists"
}
```

## 3. Students (admin)

### Register a student with a course

Also creates their login: username = email.

```bash
curl -X POST "http://127.0.0.1:8000/students" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"first_name": "Riya", "last_name": "Kulkarni", "email": "riya.kulkarni@example.com", "phone": "+91 98200 12345", "date_of_birth": "2003-04-18", "course_id": 2, "password": "Riya@2025"}'
```

**Response: `201`**

```json
{
  "student_id": 4,
  "first_name": "Riya",
  "last_name": "Kulkarni",
  "email": "riya.kulkarni@example.com",
  "phone": "+91 98200 12345",
  "date_of_birth": "2003-04-18",
  "created_at": "2026-12-09T11:32:18",
  "course": {
    "course_id": 2,
    "course_name": "Data Science with Python",
    "course_code": "DSP-201",
    "course_duration": 20
  }
}
```

### Course does not exist

Checked before anything is saved.

```bash
curl -X POST "http://127.0.0.1:8000/students" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"first_name": "Test", "last_name": "User", "email": "test.user@example.com", "course_id": 999, "password": "Test@2025"}'
```

**Response: `400`**

```json
{
  "detail": "Course 999 does not exist"
}
```

### Validation error

Pydantic rejects the body before the route runs (422 lists every problem).

```bash
curl -X POST "http://127.0.0.1:8000/students" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"first_name": "", "last_name": "User", "email": "not-an-email", "date_of_birth": "2999-01-01", "course_id": 1, "password": "short"}'
```

**Response: `422`**

```json
{
  "detail": [
    {
      "type": "string_too_short",
      "loc": [
        "body",
        "first_name"
      ],
      "msg": "String should have at least 1 character"
    },
    {
      "type": "value_error",
      "loc": [
        "body",
        "email"
      ],
      "msg": "value is not a valid email address: An email address must have an @-sign."
    },
    {
      "type": "value_error",
      "loc": [
        "body",
        "date_of_birth"
      ],
      "msg": "Value error, date_of_birth must be in the past"
    },
    {
      "type": "string_too_short",
      "loc": [
        "body",
        "password"
      ],
      "msg": "String should have at least 8 characters"
    }
  ]
}
```

### All students with course details

One JOIN query for students and their courses.

```bash
curl -X GET "http://127.0.0.1:8000/students" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Response: `200`**

```json
[
  {
    "student_id": 1,
    "first_name": "Aarav",
    "last_name": "Sharma",
    "email": "aarav.sharma@example.com",
    "phone": "+91 98765 43210",
    "date_of_birth": "2002-05-14",
    "created_at": "2026-12-09T11:32:07",
    "course": {
      "course_id": 1,
      "course_name": "Full Stack Web Development",
      "course_code": "FSWD-101",
      "course_duration": 24
    }
  },
  {
    "student_id": 2,
    "first_name": "Isha",
    "last_name": "Patel",
    "email": "isha.patel@example.com",
    "phone": "+91 91234 56780",
    "date_of_birth": "2003-11-02",
    "created_at": "2026-12-09T11:32:07",
    "course": {
      "course_id": 2,
      "course_name": "Data Science with Python",
      "course_code": "DSP-201",
      "course_duration": 20
    }
  },
  {
    "student_id": 3,
    "first_name": "Kabir",
    "last_name": "Mehta",
    "email": "kabir.mehta@example.com",
    "phone": null,
    "date_of_birth": "2001-08-23",
    "created_at": "2026-12-09T11:32:07",
    "course": {
      "course_id": 1,
      "course_name": "Full Stack Web Development",
      "course_code": "FSWD-101",
      "course_duration": 24
    }
  },
  {
    "student_id": 4,
    "first_name": "Riya",
    "last_name": "Kulkarni",
    "email": "riya.kulkarni@example.com",
    "phone": "+91 98200 12345",
    "date_of_birth": "2003-04-18",
    "created_at": "2026-12-09T11:32:18",
    "course": {
      "course_id": 2,
      "course_name": "Data Science with Python",
      "course_code": "DSP-201",
      "course_duration": 20
    }
  }
]
```

### Students enrolled in a course



```bash
curl -X GET "http://127.0.0.1:8000/courses/1/students" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Response: `200`**

```json
{
  "course": {
    "course_id": 1,
    "course_name": "Full Stack Web Development",
    "course_code": "FSWD-101",
    "course_duration": 24
  },
  "student_count": 2,
  "students": [
    {
      "student_id": 1,
      "first_name": "Aarav",
      "last_name": "Sharma",
      "email": "aarav.sharma@example.com",
      "phone": "+91 98765 43210"
    },
    {
      "student_id": 3,
      "first_name": "Kabir",
      "last_name": "Mehta",
      "email": "kabir.mehta@example.com",
      "phone": null
    }
  ]
}
```

### Update a student and reassign the course

Send only the fields that change.

```bash
curl -X PATCH "http://127.0.0.1:8000/students/4" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phone": "+91 99300 55555", "course_id": 1}'
```

**Response: `200`**

```json
{
  "student_id": 4,
  "first_name": "Riya",
  "last_name": "Kulkarni",
  "email": "riya.kulkarni@example.com",
  "phone": "+91 99300 55555",
  "date_of_birth": "2003-04-18",
  "created_at": "2026-12-09T11:32:18",
  "course": {
    "course_id": 1,
    "course_name": "Full Stack Web Development",
    "course_code": "FSWD-101",
    "course_duration": 24
  }
}
```

## 4. Student role

### Log in as a student

Save the token as `STUDENT_TOKEN`.

```bash
curl -X POST "http://127.0.0.1:8000/auth/login" \
  -d "username=aarav.sharma@example.com"   -d "password=Student@123"
```

**Response: `200`**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5…(truncated)",
  "token_type": "bearer"
}
```

### My own record



```bash
curl -X GET "http://127.0.0.1:8000/students/me" \
  -H "Authorization: Bearer $STUDENT_TOKEN"
```

**Response: `200`**

```json
{
  "student_id": 1,
  "first_name": "Aarav",
  "last_name": "Sharma",
  "email": "aarav.sharma@example.com",
  "phone": "+91 98765 43210",
  "date_of_birth": "2002-05-14",
  "created_at": "2026-12-09T11:32:07",
  "course": {
    "course_id": 1,
    "course_name": "Full Stack Web Development",
    "course_code": "FSWD-101",
    "course_duration": 24
  }
}
```

### My own course



```bash
curl -X GET "http://127.0.0.1:8000/courses/1" \
  -H "Authorization: Bearer $STUDENT_TOKEN"
```

**Response: `200`**

```json
{
  "course_id": 1,
  "course_name": "Full Stack Web Development",
  "course_code": "FSWD-101",
  "course_duration": 24
}
```

### Another student's record (changing the id in the URL)

Refused, for every id that is not theirs.

```bash
curl -X GET "http://127.0.0.1:8000/students/2" \
  -H "Authorization: Bearer $STUDENT_TOKEN"
```

**Response: `403`**

```json
{
  "detail": "You can only view your own student record"
}
```

### Admin-only operation



```bash
curl -X GET "http://127.0.0.1:8000/students" \
  -H "Authorization: Bearer $STUDENT_TOKEN"
```

**Response: `403`**

```json
{
  "detail": "Admin access required"
}
```

## 5. Deleting

### Delete, restrict mode (default)

Refused while the student is assigned to a course.

```bash
curl -X DELETE "http://127.0.0.1:8000/students/4" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Response: `409`**

```json
{
  "detail": "Student 4 is enrolled in course FSWD-101. Remove the course assignment first (PATCH with \"course_id\": null) or delete with ?mode=cascade."
}
```

### Delete, cascade mode

Deletes the student, their course assignment and their login.

```bash
curl -X DELETE "http://127.0.0.1:8000/students/4?mode=cascade" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Response: `204`**

_(no body)_

### Delete a course that still has students

Refused (the database also enforces this with ON DELETE RESTRICT).

```bash
curl -X DELETE "http://127.0.0.1:8000/courses/1" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Response: `409`**

```json
{
  "detail": "Course FSWD-101 still has 2 student(s). Reassign or delete them first."
}
```

## Status codes used

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | Deleted (no body) |
| 400 | The request names a course that does not exist |
| 401 | Missing, invalid or expired token, or wrong login |
| 403 | Logged in, but not allowed (not admin, or not your record) |
| 404 | Not found |
| 409 | Conflicts with existing data (duplicate code or email, delete refused) |
| 422 | The request body or query failed validation |
