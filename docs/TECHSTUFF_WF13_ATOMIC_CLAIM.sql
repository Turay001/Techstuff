-- WF13 atomic callback outbox claim (Postgres/Neon)
-- Purpose: replace staticData overlap guard with DB-backed atomic claim.
-- Use inside a transaction. Requires columns like claim_id/claimed_at/claimed_by on ts_callback_outbox.

-- 1) Schema support (apply on n8n data-table backing DB or equivalent Postgres table)
ALTER TABLE ts_callback_outbox
  ADD COLUMN IF NOT EXISTS claim_id TEXT,
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS claimed_by TEXT;

CREATE INDEX IF NOT EXISTS idx_ts_callback_outbox_claimable
  ON ts_callback_outbox (status, next_attempt_at, created_at);

-- 2) Atomic claim (one worker call claims up to N rows)
WITH claimable AS (
  SELECT id
  FROM ts_callback_outbox
  WHERE status IN ('pending', 'failed')
    AND (next_attempt_at IS NULL OR next_attempt_at <= NOW())
    AND (claimed_at IS NULL OR claimed_at < NOW() - INTERVAL '10 minutes')
  ORDER BY created_at ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 25
)
UPDATE ts_callback_outbox o
SET status = 'processing',
    claim_id = $1,            -- uuid
    claimed_by = $2,          -- worker id
    claimed_at = NOW(),
    updated_at = NOW()
FROM claimable c
WHERE o.id = c.id
RETURNING o.*;

-- 3) Mark delivered
UPDATE ts_callback_outbox
SET status = 'delivered', delivered_at = NOW(), updated_at = NOW(), claim_id = NULL, claimed_at = NULL, claimed_by = NULL
WHERE id = $1 AND claim_id = $2;

-- 4) Mark retry/dead-letter (application sets next_attempt_at/backoff)
UPDATE ts_callback_outbox
SET status = $3, attempt_count = $4, next_attempt_at = $5, last_error = $6,
    updated_at = NOW(), claim_id = NULL, claimed_at = NULL, claimed_by = NULL
WHERE id = $1 AND claim_id = $2;
