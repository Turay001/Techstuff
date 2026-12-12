-- Additive platform identity mapping for Neon Auth (Better Auth) bridge.
-- Does NOT remove legacy password auth/sessions; preserves existing accounts.

CREATE TABLE IF NOT EXISTS platform_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  neon_auth_user_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'staff', 'admin')),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_platform_users_email ON platform_users(email);

-- Link existing AI workspaces to shared platform identity (nullable for legacy rows).
ALTER TABLE ai_workspaces ADD COLUMN owner_user_id INTEGER REFERENCES platform_users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_ai_workspaces_owner_user ON ai_workspaces(owner_user_id);

-- Track which auth provider last verified the session (audit/migration aid).
ALTER TABLE ai_workspace_sessions ADD COLUMN auth_provider TEXT NOT NULL DEFAULT 'legacy';
