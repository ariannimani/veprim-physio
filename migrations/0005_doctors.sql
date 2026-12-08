-- Doctors. Staff book patients with any active doctor; online bookings always
-- go to the main doctor, and the public site never names a doctor.
CREATE TABLE doctors (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT NOT NULL,
  active  INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  main    INTEGER NOT NULL DEFAULT 0 CHECK (main IN (0, 1)),
  -- Marks the doctor's appointments in the staff calendar (palette in lib/booking/doctors.ts).
  color   TEXT NOT NULL DEFAULT 'teal' CHECK (color IN ('teal', 'blue', 'violet', 'rose', 'orange', 'green', 'slate', 'gold'))
);
-- At most one main doctor. The application keeps exactly one, and keeps it active.
CREATE UNIQUE INDEX doctors_one_main ON doctors (main) WHERE main = 1;

-- Every appointment so far was with the clinic's own doctor. Staff can rename them.
INSERT INTO doctors (id, name, active, main) VALUES (1, 'Veprim Tigani', 1, 1);

-- SQLite cannot add a column with a foreign key and a non-null default while
-- foreign keys are enforced; the Worker checks the doctor exists instead.
ALTER TABLE appointments ADD COLUMN doctor_id INTEGER NOT NULL DEFAULT 1;
CREATE INDEX appointments_by_doctor ON appointments (doctor_id, date);

-- The double-booking guard becomes per doctor: two doctors may hold the same
-- 15-minute block, one doctor may not hold it twice. Nothing points at this
-- table, so it is rebuilt with the doctor in its primary key.
CREATE TABLE appointment_blocks_new (
  doctor_id       INTEGER NOT NULL,
  date            TEXT NOT NULL,
  block           INTEGER NOT NULL,
  appointment_id  INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, date, block)
);
INSERT INTO appointment_blocks_new (doctor_id, date, block, appointment_id) SELECT 1, date, block, appointment_id FROM appointment_blocks;
DROP TABLE appointment_blocks;
ALTER TABLE appointment_blocks_new RENAME TO appointment_blocks;
CREATE INDEX appointment_blocks_by_appointment ON appointment_blocks (appointment_id);
