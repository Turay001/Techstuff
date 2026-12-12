-- TechStuff AI Agent Factory / marketplace foundation.
-- SQLite adaptation of the requested agent-build model.

CREATE TABLE IF NOT EXISTS ai_workspaces (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  owner_email TEXT NOT NULL UNIQUE,
  owner_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_workspace_sessions (
  token_hash TEXT PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES ai_workspaces(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  ip TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_ai_workspace_sessions_workspace ON ai_workspace_sessions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ai_workspace_sessions_expires ON ai_workspace_sessions(expires_at);

CREATE TABLE IF NOT EXISTS ai_agents (
  id TEXT PRIMARY KEY,
  workspace_id INTEGER REFERENCES ai_workspaces(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'paused', 'archived')),
  visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'marketplace')),
  is_template INTEGER NOT NULL DEFAULT 0 CHECK (is_template IN (0, 1)),
  pricing_json TEXT NOT NULL DEFAULT '{}',
  capabilities_json TEXT NOT NULL DEFAULT '[]',
  tools_json TEXT NOT NULL DEFAULT '[]',
  integrations_json TEXT NOT NULL DEFAULT '[]',
  specification_json TEXT NOT NULL DEFAULT '{}',
  guardrails_json TEXT NOT NULL DEFAULT '{}',
  current_version_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_agents_workspace ON ai_agents(workspace_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_agents_visibility ON ai_agents(visibility, status, category);

CREATE TABLE IF NOT EXISTS ai_agent_versions (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES ai_agents(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  specification_json TEXT NOT NULL DEFAULT '{}',
  evaluation_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'validated', 'published', 'failed')),
  source_build_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_agent_versions_agent ON ai_agent_versions(agent_id, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_agent_build_requests (
  id TEXT PRIMARY KEY,
  workspace_id INTEGER NOT NULL REFERENCES ai_workspaces(id) ON DELETE CASCADE,
  requested_by INTEGER REFERENCES ai_workspaces(id) ON DELETE SET NULL,
  request_payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'submitted', 'processing', 'completed', 'failed', 'cancelled')),
  current_stage TEXT NOT NULL DEFAULT 'receiving_requirements',
  progress_message TEXT,
  n8n_execution_id TEXT,
  idempotency_key TEXT NOT NULL UNIQUE,
  result_agent_id TEXT REFERENCES ai_agents(id) ON DELETE SET NULL,
  result_version_id TEXT REFERENCES ai_agent_versions(id) ON DELETE SET NULL,
  error_code TEXT,
  error_message TEXT,
  retryable INTEGER NOT NULL DEFAULT 0 CHECK (retryable IN (0, 1)),
  callback_last_event_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_ai_build_requests_workspace ON ai_agent_build_requests(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_build_requests_status ON ai_agent_build_requests(status, updated_at DESC);

CREATE TABLE IF NOT EXISTS ai_agent_build_steps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  build_request_id TEXT NOT NULL REFERENCES ai_agent_build_requests(id) ON DELETE CASCADE,
  stage TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'skipped')),
  message TEXT,
  output_json TEXT NOT NULL DEFAULT '{}',
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(build_request_id, stage)
);
CREATE INDEX IF NOT EXISTS idx_ai_build_steps_build ON ai_agent_build_steps(build_request_id, id);

CREATE TABLE IF NOT EXISTS ai_webhook_events (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  event_type TEXT NOT NULL,
  build_request_id TEXT,
  dedupe_key TEXT NOT NULL UNIQUE,
  payload_json TEXT NOT NULL,
  received_at TEXT NOT NULL,
  processed_at TEXT,
  process_status TEXT NOT NULL DEFAULT 'received'
);
CREATE INDEX IF NOT EXISTS idx_ai_webhook_events_build ON ai_webhook_events(build_request_id, received_at DESC);
