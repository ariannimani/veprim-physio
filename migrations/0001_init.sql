-- Veprim Tigani Physiotherapy: booking database (Cloudflare D1 / SQLite).
-- This database is the single source of truth for services, hours and appointments.
-- No diagnoses or medical history are stored: only contact details and bookings.

CREATE TABLE services (
  id          TEXT PRIMARY KEY,
  name_sq     TEXT NOT NULL,
  name_en     TEXT NOT NULL,
  summary_sq  TEXT NOT NULL,
  summary_en  TEXT NOT NULL,
  minutes     INTEGER NOT NULL CHECK (minutes BETWEEN 15 AND 240 AND minutes % 15 = 0),
  price_eur   INTEGER NOT NULL CHECK (price_eur BETWEEN 0 AND 1000),
  active      INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  sort        INTEGER NOT NULL DEFAULT 0
);

-- weekday: 1 = Monday … 7 = Sunday
CREATE TABLE hours (
  weekday    INTEGER PRIMARY KEY CHECK (weekday BETWEEN 1 AND 7),
  open       INTEGER NOT NULL CHECK (open IN (0, 1)),
  from_time  TEXT NOT NULL,
  to_time    TEXT NOT NULL
);

CREATE TABLE blocked_dates (
  date    TEXT PRIMARY KEY,
  reason  TEXT NOT NULL DEFAULT ''
);

CREATE TABLE appointments (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,   -- shown as "VT-<id>"
  uid              TEXT NOT NULL UNIQUE,                -- set by the server when the row is created
  service_id       TEXT NOT NULL REFERENCES services(id),
  date             TEXT NOT NULL,                       -- YYYY-MM-DD, clinic local time
  time             TEXT NOT NULL,                       -- HH:MM, clinic local time
  minutes          INTEGER NOT NULL,
  price_eur        INTEGER NOT NULL,
  name             TEXT NOT NULL,
  phone            TEXT NOT NULL,
  email            TEXT NOT NULL DEFAULT '',
  status           TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  payment          TEXT NOT NULL CHECK (payment IN ('pending', 'paid', 'clinic', 'refund_due', 'refunded', 'none')),
  source           TEXT NOT NULL CHECK (source IN ('online', 'staff')),
  lang             TEXT NOT NULL DEFAULT 'sq',
  token_hash       TEXT,                                -- SHA-256 of the patient's booking token
  hold_expires_at  INTEGER,                             -- ms since epoch; only while pending
  created_at       INTEGER NOT NULL,
  updated_at       INTEGER NOT NULL
);
CREATE INDEX appointments_by_date ON appointments (date, time);
CREATE INDEX appointments_pending ON appointments (status, hold_expires_at);

-- The double-booking guard. Every live appointment owns one row per 15-minute
-- block it covers. The primary key makes it impossible for two appointments
-- to hold the same block, whatever the application code does.
CREATE TABLE appointment_blocks (
  date            TEXT NOT NULL,
  block           INTEGER NOT NULL,                     -- minutes since midnight / 15
  appointment_id  INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  PRIMARY KEY (date, block)
);
CREATE INDEX appointment_blocks_by_appointment ON appointment_blocks (appointment_id);

-- One row per payment attempt reported by a provider. The unique provider
-- reference makes webhook handling idempotent: a repeated notification
-- cannot confirm or charge anything twice.
CREATE TABLE payments (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  appointment_id  INTEGER NOT NULL REFERENCES appointments(id),
  provider        TEXT NOT NULL,
  provider_ref    TEXT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('succeeded', 'declined')),
  amount_eur      INTEGER NOT NULL,
  created_at      INTEGER NOT NULL,
  UNIQUE (provider, provider_ref)
);

CREATE TABLE staff (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,     -- PBKDF2-SHA256, base64
  salt           TEXT NOT NULL,     -- base64
  iterations     INTEGER NOT NULL
);

CREATE TABLE sessions (
  token_hash  TEXT PRIMARY KEY,     -- SHA-256 of the session cookie
  staff_id    INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  expires_at  INTEGER NOT NULL
);

CREATE TABLE audit_log (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  at       INTEGER NOT NULL,
  actor    TEXT NOT NULL,           -- staff email, 'patient' or 'system'
  text_sq  TEXT NOT NULL,
  text_en  TEXT NOT NULL
);
CREATE INDEX audit_log_by_time ON audit_log (at DESC);

-- Fixed-window request counters for rate limiting.
CREATE TABLE rate_limits (
  key     TEXT NOT NULL,
  bucket  INTEGER NOT NULL,
  count   INTEGER NOT NULL,
  PRIMARY KEY (key, bucket)
);
