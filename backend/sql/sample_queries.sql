-- ===========================================================================
-- The main queries behind the API, written as plain SQL.
-- Try them in the sqlite3 shell after running `python -m app.seed`:
--
--     sqlite3 student_course.db
--     sqlite> .read sql/sample_queries.sql
-- ===========================================================================

PRAGMA foreign_keys = ON;

-- 1. All students with their course details  (GET /students)
--    LEFT JOIN keeps students who currently have no course.
SELECT s.student_id, s.first_name, s.last_name, s.email,
       c.course_id, c.course_code, c.course_name, c.course_duration
FROM students AS s
LEFT JOIN courses AS c ON c.course_id = s.course_id
ORDER BY s.student_id;

-- 2. Students enrolled in one course  (GET /courses/{course_id}/students)
--    Uses the index ix_students_course_id instead of scanning every row.
SELECT s.student_id, s.first_name, s.last_name, s.email
FROM students AS s
WHERE s.course_id = 1
ORDER BY s.student_id;

-- 3. Number of students per course
SELECT c.course_code, c.course_name, COUNT(s.student_id) AS enrolled
FROM courses AS c
LEFT JOIN students AS s ON s.course_id = c.course_id
GROUP BY c.course_id
ORDER BY c.course_code;

-- 4. Add a student with a course, as one transaction  (POST /students)
--    The INSERT fails (FOREIGN KEY constraint) if course 2 does not exist,
--    and nothing is saved. (The account row is left out here: the API
--    creates it with a bcrypt hash of the password.)
BEGIN TRANSACTION;
INSERT INTO students (first_name, last_name, email, course_id)
VALUES ('Sample', 'Learner', 'sample.learner@example.com', 2);
COMMIT;

-- 5. Reassign the student to another course  (PATCH /students/{id})
BEGIN TRANSACTION;
UPDATE students SET course_id = 3
WHERE email = 'sample.learner@example.com';
COMMIT;

-- 6. Deleting a course that still has students is refused
--    (ON DELETE RESTRICT), so this statement fails:
-- DELETE FROM courses WHERE course_id = 3;

-- 7. Delete the student  (DELETE /students/{id}?mode=cascade)
--    Their login account, if any, is removed by ON DELETE CASCADE.
BEGIN TRANSACTION;
DELETE FROM students WHERE email = 'sample.learner@example.com';
COMMIT;
