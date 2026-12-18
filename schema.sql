CREATE TABLE notes (
  id             bytea       PRIMARY KEY CHECK (octet_length(id) = 16),
  read_hash      bytea       NOT NULL CHECK (octet_length(read_hash) = 32),
  revoke_hash    bytea       NOT NULL CHECK (octet_length(revoke_hash) = 32),
  format_version smallint    NOT NULL CHECK (format_version = 1),
  iv             bytea       NOT NULL CHECK (octet_length(iv) = 12),
  ciphertext     bytea       NOT NULL CHECK (octet_length(ciphertext) BETWEEN 17 AND 40016),
  expires_at     timestamptz NOT NULL
);
CREATE INDEX notes_expires_at ON notes (expires_at);
-- RN-STATS-8A: aggregated counters only. One row per day and key, never per visitor.
CREATE TABLE stats_daily (
  day   date   NOT NULL,
  key   text   NOT NULL CHECK (length(key) BETWEEN 1 AND 80),
  value bigint NOT NULL,
  PRIMARY KEY (day, key)
);
