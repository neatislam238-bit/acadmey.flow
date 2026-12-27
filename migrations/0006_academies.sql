-- AcademyFlow — Cloudflare D1 schema (migration 0006)
-- Multi-academy Phase 1: academies table, default academy seed, nullable
-- academy_id columns with backfills and indexes on the 11 approved tables.
-- Apply with: wrangler d1 execute academyflow --remote --file=./migrations/0006_academies.sql
--
-- Notes:
--   * academy_id is nullable everywhere: historical rows keep working and the
--     Worker scoping (Phase 2) is enabled gradually.
--   * The default academy id is a fixed constant shared with
--     worker/scripts/bootstrap-admin.ts so seeds and bootstraps agree.
--   * Not re-runnable: ALTER TABLE ADD COLUMN fails on a second application,
--     which D1 reports rather than silently skipping — forward-only by design.
--   * The settings and login_throttle tables are intentionally NOT stamped:
--     settings is single-row application configuration and login_throttle is
--     keyed by staff_id (already academy-scoped through its staff row).

-- The fixed id of the default academy is also hard-coded in
-- worker/scripts/bootstrap-admin.ts; keep the two in sync.
CREATE TABLE IF NOT EXISTS academies (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO academies (id, name)
VALUES ('00000000-0000-4000-8000-000000000001', 'Default Academy');

-- 1. staff
ALTER TABLE staff ADD COLUMN academy_id REFERENCES academies(id);
UPDATE staff SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_staff_academy ON staff(academy_id);

-- 2. classes
ALTER TABLE classes ADD COLUMN academy_id REFERENCES academies(id);
UPDATE classes SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_classes_academy ON classes(academy_id);

-- 3. class_sections
ALTER TABLE class_sections ADD COLUMN academy_id REFERENCES academies(id);
UPDATE class_sections SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_class_sections_academy ON class_sections(academy_id);

-- 4. students
ALTER TABLE students ADD COLUMN academy_id REFERENCES academies(id);
UPDATE students SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_students_academy ON students(academy_id);

-- 5. attendance_sessions
ALTER TABLE attendance_sessions ADD COLUMN academy_id REFERENCES academies(id);
UPDATE attendance_sessions SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_attendance_sessions_academy ON attendance_sessions(academy_id);

-- 6. attendance_records
ALTER TABLE attendance_records ADD COLUMN academy_id REFERENCES academies(id);
UPDATE attendance_records SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_attendance_records_academy ON attendance_records(academy_id);

-- 7. verifications
ALTER TABLE verifications ADD COLUMN academy_id REFERENCES academies(id);
UPDATE verifications SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_verifications_academy ON verifications(academy_id);

-- 8. call_jobs
ALTER TABLE call_jobs ADD COLUMN academy_id REFERENCES academies(id);
UPDATE call_jobs SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_call_jobs_academy ON call_jobs(academy_id);

-- 9. call_notes
ALTER TABLE call_notes ADD COLUMN academy_id REFERENCES academies(id);
UPDATE call_notes SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_call_notes_academy ON call_notes(academy_id);

-- 10. monthly_fees
ALTER TABLE monthly_fees ADD COLUMN academy_id REFERENCES academies(id);
UPDATE monthly_fees SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_monthly_fees_academy ON monthly_fees(academy_id);

-- 11. audit_events (stamped going forward; historical rows keep NULL)
ALTER TABLE audit_events ADD COLUMN academy_id REFERENCES academies(id);
UPDATE audit_events SET academy_id = '00000000-0000-4000-8000-000000000001' WHERE academy_id IS NULL;
CREATE INDEX idx_audit_events_academy ON audit_events(academy_id);
