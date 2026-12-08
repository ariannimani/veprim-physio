-- A service's duration becomes optional. When staff leave it empty, the
-- service has no duration to show patients, and a booking for it blocks the
-- default length (30 min, DEFAULT_SERVICE_MINUTES).
--
-- `minutes` keeps holding the length a booking blocks, so it stays NOT NULL
-- and every booking path keeps working unchanged. The new flag says whether
-- that length was set by staff (0) or is only the default (1). This avoids
-- rebuilding the services table, which appointments point at.
ALTER TABLE services ADD COLUMN minutes_unset INTEGER NOT NULL DEFAULT 0 CHECK (minutes_unset IN (0, 1));
