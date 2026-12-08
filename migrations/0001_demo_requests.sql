-- Book a demo submissions from /contact/.
CREATE TABLE IF NOT EXISTS demo_requests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  company     TEXT NOT NULL,
  role        TEXT NOT NULL,
  aum         TEXT NOT NULL,
  country     TEXT,
  user_agent  TEXT
);
CREATE INDEX IF NOT EXISTS demo_requests_created_at ON demo_requests (created_at);
