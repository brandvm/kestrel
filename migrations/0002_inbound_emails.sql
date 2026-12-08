-- Email sent to any @kestrelrisklabs.com address (Cloudflare Email Routing → Worker).
CREATE TABLE IF NOT EXISTS inbound_emails (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  received_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  to_address   TEXT NOT NULL,
  from_address TEXT NOT NULL,
  from_name    TEXT,
  reply_to     TEXT,
  subject      TEXT,
  sent_at      TEXT,
  body_text    TEXT,
  attachments  TEXT,   -- JSON list: [{ "filename", "mimeType", "size" }]; files themselves are not kept
  size_bytes   INTEGER,
  forwarded_to TEXT
);
CREATE INDEX IF NOT EXISTS inbound_emails_received_at ON inbound_emails (received_at);
