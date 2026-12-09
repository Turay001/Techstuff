-- Service, Academy and Partnership enquiry storage.
-- Journey definitions live in shared/contact-requests.json; the free-form
-- answers are kept as JSON so new questions do not require a schema change.

CREATE TABLE IF NOT EXISTS contact_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  journey TEXT NOT NULL CHECK (journey IN ('service', 'academy', 'partnership')),
  reference_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  organization TEXT,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  contact_preference TEXT NOT NULL DEFAULT 'email',
  location TEXT,
  subject TEXT NOT NULL,
  values_json TEXT NOT NULL DEFAULT '{}',
  estimated_budget REAL,
  currency TEXT,
  timeline TEXT,
  priority TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  consent_at TEXT NOT NULL,
  submission_key TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'website',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_requests_journey ON contact_requests(journey);
CREATE INDEX IF NOT EXISTS idx_contact_requests_status ON contact_requests(status);
CREATE INDEX IF NOT EXISTS idx_contact_requests_created ON contact_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_requests_email ON contact_requests(email);

CREATE TABLE IF NOT EXISTS contact_request_attachments (
  id TEXT PRIMARY KEY,
  request_id INTEGER REFERENCES contact_requests(id) ON DELETE CASCADE,
  draft_token TEXT NOT NULL,
  journey TEXT NOT NULL CHECK (journey IN ('service', 'academy', 'partnership')),
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  checksum_sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_attachments_request ON contact_request_attachments(request_id);
CREATE INDEX IF NOT EXISTS idx_contact_attachments_draft ON contact_request_attachments(draft_token);

CREATE TABLE IF NOT EXISTS contact_request_notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  recipient TEXT,
  template TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
  detail TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_contact_notifications_request
  ON contact_request_notifications(request_id, created_at);
