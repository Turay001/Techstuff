-- Staff workflow for service, Academy and partnership enquiries.
-- The public submission data stays in contact_requests; these tables only
-- hold the internal review trail.

CREATE TABLE IF NOT EXISTS contact_request_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  author_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_notes_request
  ON contact_request_notes(request_id, created_at);

CREATE TABLE IF NOT EXISTS contact_request_status_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  changed_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  changed_by_name TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_status_events_request
  ON contact_request_status_events(request_id, created_at);
