-- ===========================================================================
-- Student and Course Management: database schema (SQLite)
--
-- The API creates these same tables automatically from app/models.py.
-- This file documents the design and lets you build the database by hand:
--
--     sqlite3 student_course.db < sql/schema.sql
--
-- Relationships:
--     courses 1 ──< students 1 ── 0..1 users
-- ===========================================================================

-- SQLite enforces FOREIGN KEY constraints only when this is on
-- (the API switches it on for every connection).
PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------------
-- courses
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    course_id       INTEGER      NOT NULL PRIMARY KEY AUTOINCREMENT,
    course_name     VARCHAR(100) NOT NULL,
    course_code     VARCHAR(20)  NOT NULL,
    course_duration INTEGER      NOT NULL,            -- in weeks
    CONSTRAINT ck_courses_duration_positive CHECK (course_duration > 0),
    UNIQUE (course_code)                              -- no duplicate course codes
);

-- ---------------------------------------------------------------------------
-- students
-- course_id is the foreign key to courses. It may be NULL (student not
-- currently assigned). ON DELETE RESTRICT: a course with students cannot
-- be deleted.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    student_id    INTEGER      NOT NULL PRIMARY KEY AUTOINCREMENT,
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    email         VARCHAR(120) NOT NULL,
    phone         VARCHAR(20),
    date_of_birth DATE,
    course_id     INTEGER,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (email),
    FOREIGN KEY (course_id) REFERENCES courses (course_id) ON DELETE RESTRICT
);

-- Speeds up "all students in course X" and the students-to-courses join.
CREATE INDEX IF NOT EXISTS ix_students_course_id ON students (course_id);

-- ---------------------------------------------------------------------------
-- users (login accounts)
-- An admin has no student record; a student account belongs to exactly one
-- student. Deleting a student deletes their account (ON DELETE CASCADE).
-- Passwords are stored only as bcrypt hashes.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    user_id         INTEGER      NOT NULL PRIMARY KEY AUTOINCREMENT,
    username        VARCHAR(120) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role            VARCHAR(10)  NOT NULL,
    student_id      INTEGER,
    CONSTRAINT ck_users_role CHECK (role IN ('admin', 'student')),
    CONSTRAINT ck_users_role_student_link CHECK (
        (role = 'admin'   AND student_id IS NULL) OR
        (role = 'student' AND student_id IS NOT NULL)
    ),
    UNIQUE (username),
    UNIQUE (student_id),
    FOREIGN KEY (student_id) REFERENCES students (student_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------------------------
-- Sample course data (INSERT OR IGNORE: safe to run more than once,
-- because course_code is UNIQUE).
-- ---------------------------------------------------------------------------
INSERT OR IGNORE INTO courses (course_name, course_code, course_duration) VALUES
    ('Full Stack Web Development',   'FSWD-101', 24),
    ('Data Science with Python',     'DSP-201',  20),
    ('Database Management Systems',  'DBMS-210', 16),
    ('Cloud Computing Fundamentals', 'CCF-301',  12),
    ('UI/UX Design Essentials',      'UXD-110',   8);

-- Stored procedures: SQLite does not support them. The API instead wraps
-- every multi-step change in one transaction (app/database.py, transaction()),
-- which gives the same all-or-nothing guarantee. See sql/sample_queries.sql
-- for the SQL equivalents.
