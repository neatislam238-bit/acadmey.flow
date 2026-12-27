-- AcademyFlow — Cloudflare D1 schema (migration 0007)
-- Multi-branch Phase 1: branches table (each belongs to an academy), a default
-- "Main Branch" seeded per academy, and nullable branch_id columns with
-- backfills and indexes on the operational tables. Forward-only, like 0001-0006.
-- Apply with: wrangler d1 execute academyflow --remote --file=./migrations/0007_branches.sql
--
-- Notes:
--   * branch_id is nullable everywhere: rows written before branches existed
--     are backfilled to their academy's default branch, and the Worker can
--     adopt branch scoping gradually (Phase 2 of branches).
--   * audit_events is intentionally NOT stamped: it is an append-only log
--     keyed to actors and entities, not an operational record.
--   * settings and login_throttle remain unstamped (single-row config and
--     staff-keyed, mirroring migration 0006).
--   * Not re-runnable: ALTER TABLE ADD COLUMN fails on a second application.

-- Every branch belongs to exactly one academy. Names are unique per academy
-- (case-insensitive uniqueness is enforced in Worker application logic, as
-- with classes).
CREATE TABLE IF NOT EXISTS branches (
  id         TEXT PRIMARY KEY,
  academy_id TEXT NOT NULL REFERENCES academies(id),
  name       TEXT NOT NULL,
  address    TEXT,
  phone      TEXT,
  archived   INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (academy_id, name)
);

CREATE INDEX idx_branches_academy ON branches(academy_id);

-- One default branch per academy. Deterministic id ('br-' || academy id) so
-- the backfills below and future tooling can reference it predictably.
INSERT INTO branches (id, academy_id, name)
SELECT 'br-' || a.id, a.id, 'Main Branch'
FROM academies a
WHERE NOT EXISTS (
  SELECT 1 FROM branches b WHERE b.academy_id = a.id AND b.name = 'Main Branch'
);

-- 1. staff
ALTER TABLE staff ADD COLUMN branch_id REFERENCES branches(id);
UPDATE staff SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = staff.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_staff_branch ON staff(branch_id);

-- 2. classes
ALTER TABLE classes ADD COLUMN branch_id REFERENCES branches(id);
UPDATE classes SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = classes.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_classes_branch ON classes(branch_id);

-- 3. class_sections
ALTER TABLE class_sections ADD COLUMN branch_id REFERENCES branches(id);
UPDATE class_sections SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = class_sections.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_class_sections_branch ON class_sections(branch_id);

-- 4. students
ALTER TABLE students ADD COLUMN branch_id REFERENCES branches(id);
UPDATE students SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = students.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_students_branch ON students(branch_id);

-- 5. attendance_sessions
ALTER TABLE attendance_sessions ADD COLUMN branch_id REFERENCES branches(id);
UPDATE attendance_sessions SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = attendance_sessions.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_attendance_sessions_branch ON attendance_sessions(branch_id);

-- 6. attendance_records
ALTER TABLE attendance_records ADD COLUMN branch_id REFERENCES branches(id);
UPDATE attendance_records SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = attendance_records.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_attendance_records_branch ON attendance_records(branch_id);

-- 7. verifications
ALTER TABLE verifications ADD COLUMN branch_id REFERENCES branches(id);
UPDATE verifications SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = verifications.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_verifications_branch ON verifications(branch_id);

-- 8. call_jobs
ALTER TABLE call_jobs ADD COLUMN branch_id REFERENCES branches(id);
UPDATE call_jobs SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = call_jobs.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_call_jobs_branch ON call_jobs(branch_id);

-- 9. call_notes
ALTER TABLE call_notes ADD COLUMN branch_id REFERENCES branches(id);
UPDATE call_notes SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = call_notes.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_call_notes_branch ON call_notes(branch_id);

-- 10. monthly_fees
ALTER TABLE monthly_fees ADD COLUMN branch_id REFERENCES branches(id);
UPDATE monthly_fees SET branch_id = (SELECT b.id FROM branches b WHERE b.academy_id = monthly_fees.academy_id AND b.name = 'Main Branch') WHERE branch_id IS NULL;
CREATE INDEX idx_monthly_fees_branch ON monthly_fees(branch_id);
