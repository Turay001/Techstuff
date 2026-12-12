-- TechStuff platform schema for Neon/PostgreSQL.
-- Source of truth for shared platform + AI Agent Factory.
-- Keep SQLite migrations as rollback source until cutover is verified.

BEGIN;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Shared admin/staff users (legacy platform admin)
CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_admin_users_email_lower ON admin_users ((lower(email)));

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL,
  ip TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_user ON admin_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expiry ON admin_sessions(expires_at);

-- Product requests
CREATE TABLE IF NOT EXISTS product_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reference_number TEXT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  organization TEXT,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT,
  location TEXT NOT NULL,
  product_categories TEXT NOT NULL,
  product_name TEXT,
  product_description TEXT NOT NULL,
  brand_preference TEXT,
  preferred_brand TEXT,
  specifications TEXT,
  product_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  quantity INTEGER NOT NULL DEFAULT 1,
  product_condition TEXT NOT NULL,
  estimated_budget NUMERIC(12,2),
  currency TEXT NOT NULL DEFAULT 'NLE',
  delivery_timeline TEXT,
  additional_requirements TEXT,
  contact_preference TEXT NOT NULL,
  sourcing_details TEXT,
  quotation_amount NUMERIC(12,2),
  quotation_currency TEXT,
  quotation_notes TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  consent_at TIMESTAMPTZ NOT NULL,
  submission_key TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'website',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_product_requests_status ON product_requests(status);
CREATE INDEX IF NOT EXISTS idx_product_requests_created ON product_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_requests_email ON product_requests(email);

CREATE TABLE IF NOT EXISTS request_attachments (
  id TEXT PRIMARY KEY,
  request_id BIGINT REFERENCES product_requests(id) ON DELETE CASCADE,
  draft_token TEXT NOT NULL,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  checksum_sha256 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attachments_request ON request_attachments(request_id);
CREATE INDEX IF NOT EXISTS idx_attachments_draft ON request_attachments(draft_token);

CREATE TABLE IF NOT EXISTS request_notes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES product_requests(id) ON DELETE CASCADE,
  author_id BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_request_notes_request ON request_notes(request_id, created_at);

CREATE TABLE IF NOT EXISTS status_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES product_requests(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  changed_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  changed_by_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_status_events_request ON status_events(request_id, created_at);

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES product_requests(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  recipient TEXT,
  template TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_notifications_request ON notifications(request_id, created_at);

-- Contact/journey requests
CREATE TABLE IF NOT EXISTS contact_requests (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  journey TEXT NOT NULL CHECK (journey IN ('service', 'academy', 'partnership')),
  reference_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  organization TEXT,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  contact_preference TEXT NOT NULL DEFAULT 'email',
  location TEXT,
  subject TEXT NOT NULL,
  values_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  estimated_budget NUMERIC(12,2),
  currency TEXT,
  timeline TEXT,
  priority TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  consent_at TIMESTAMPTZ NOT NULL,
  submission_key TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'website',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_requests_journey ON contact_requests(journey);
CREATE INDEX IF NOT EXISTS idx_contact_requests_status ON contact_requests(status);
CREATE INDEX IF NOT EXISTS idx_contact_requests_created ON contact_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_requests_email ON contact_requests(email);

CREATE TABLE IF NOT EXISTS contact_request_attachments (
  id TEXT PRIMARY KEY,
  request_id BIGINT REFERENCES contact_requests(id) ON DELETE CASCADE,
  draft_token TEXT NOT NULL,
  journey TEXT NOT NULL CHECK (journey IN ('service', 'academy', 'partnership')),
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  checksum_sha256 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_attachments_request ON contact_request_attachments(request_id);
CREATE INDEX IF NOT EXISTS idx_contact_attachments_draft ON contact_request_attachments(draft_token);

CREATE TABLE IF NOT EXISTS contact_request_notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  recipient TEXT,
  template TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_contact_notifications_request ON contact_request_notifications(request_id, created_at);

CREATE TABLE IF NOT EXISTS contact_request_notes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  author_id BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_notes_request ON contact_request_notes(request_id, created_at);

CREATE TABLE IF NOT EXISTS contact_request_status_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES contact_requests(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  note TEXT,
  changed_by BIGINT REFERENCES admin_users(id) ON DELETE SET NULL,
  changed_by_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_status_events_request ON contact_request_status_events(request_id, created_at);

-- Shared platform identity mapping for Neon Auth (Better Auth).
-- Neon Auth owns credentials/sessions in neon_auth schema; this table maps
-- authenticated Neon Auth users to TechStuff platform accounts/workspaces.
CREATE TABLE IF NOT EXISTS platform_users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  neon_auth_user_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_platform_users_email_lower ON platform_users ((lower(email)));

-- AI Agent Factory (shared platform ownership)
CREATE TABLE IF NOT EXISTS ai_workspaces (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_user_id BIGINT REFERENCES platform_users(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  owner_email TEXT NOT NULL UNIQUE,
  owner_name TEXT NOT NULL,
  -- Legacy password hash retained only for rollback/migration; Neon Auth is target auth.
  password_hash TEXT,
  plan TEXT NOT NULL DEFAULT 'free',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_workspaces_owner_user ON ai_workspaces(owner_user_id);

-- Legacy AI session table retained for rollback compatibility during cutover.
CREATE TABLE IF NOT EXISTS ai_workspace_sessions (
  token_hash TEXT PRIMARY KEY,
  workspace_id BIGINT NOT NULL REFERENCES ai_workspaces(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  last_seen_at TIMESTAMPTZ NOT NULL,
  ip TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_ai_workspace_sessions_workspace ON ai_workspace_sessions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ai_workspace_sessions_expires ON ai_workspace_sessions(expires_at);

CREATE TABLE IF NOT EXISTS ai_agents (
  id TEXT PRIMARY KEY,
  workspace_id BIGINT REFERENCES ai_workspaces(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'paused', 'archived')),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'marketplace')),
  is_template BOOLEAN NOT NULL DEFAULT FALSE,
  pricing_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  capabilities_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  tools_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  integrations_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  specification_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  guardrails_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  current_version_id TEXT,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_agents_workspace ON ai_agents(workspace_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_agents_visibility ON ai_agents(visibility, status, category);

CREATE TABLE IF NOT EXISTS ai_agent_versions (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  specification_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  evaluation_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'validated', 'published', 'failed')),
  source_build_id TEXT,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_agent_versions_agent ON ai_agent_versions(agent_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_agent_build_requests (
  id TEXT PRIMARY KEY,
  workspace_id BIGINT NOT NULL REFERENCES ai_workspaces(id) ON DELETE CASCADE,
  requested_by BIGINT REFERENCES ai_workspaces(id) ON DELETE SET NULL,
  request_payload_json JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'submitted', 'processing', 'completed', 'failed', 'cancelled')),
  current_stage TEXT NOT NULL DEFAULT 'receiving_requirements',
  progress_message TEXT,
  n8n_execution_id TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  result_agent_id TEXT REFERENCES ai_agents(id) ON DELETE SET NULL,
  result_version_id TEXT REFERENCES ai_agent_versions(id) ON DELETE SET NULL,
  error_code TEXT,
  error_message TEXT,
  retryable BOOLEAN NOT NULL DEFAULT FALSE,
  callback_last_event_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_ai_build_requests_workspace ON ai_agent_build_requests(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_build_requests_status ON ai_agent_build_requests(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS ai_agent_build_steps (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  build_request_id TEXT NOT NULL REFERENCES ai_agent_build_requests(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'skipped')),
  message TEXT,
  output_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  UNIQUE(build_request_id, stage)
);
CREATE INDEX IF NOT EXISTS idx_ai_build_steps_build ON ai_agent_build_steps(build_request_id, id);

CREATE TABLE IF NOT EXISTS ai_webhook_events (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  event_type TEXT NOT NULL,
  build_request_id TEXT,
  dedupe_key TEXT NOT NULL UNIQUE,
  payload_json JSONB NOT NULL,
  received_at TIMESTAMPTZ NOT NULL,
  processed_at TIMESTAMPTZ,
  process_status TEXT NOT NULL DEFAULT 'received'
);
CREATE INDEX IF NOT EXISTS idx_ai_webhook_events_build ON ai_webhook_events(build_request_id, received_at DESC);

-- Object storage metadata (private files owned by workspace/platform user)
CREATE TABLE IF NOT EXISTS storage_objects (
  id TEXT PRIMARY KEY,
  workspace_id BIGINT REFERENCES ai_workspaces(id) ON DELETE CASCADE,
  owner_user_id BIGINT REFERENCES platform_users(id) ON DELETE SET NULL,
  bucket TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL,
  checksum_sha256 TEXT,
  purpose TEXT NOT NULL DEFAULT 'knowledge',
  status TEXT NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded','deleted','failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_storage_objects_workspace ON storage_objects(workspace_id, created_at DESC);

COMMIT;
