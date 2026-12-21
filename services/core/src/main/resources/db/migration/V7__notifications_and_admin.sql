-- Writer: core / notification

CREATE TABLE notification_channels (
  user_id uuid NOT NULL,
  channel text NOT NULL,
  destination text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  PRIMARY KEY (user_id, channel),
  CHECK (channel IN ('EMAIL', 'TELEGRAM', 'DISCORD')),
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  workspace_id uuid,
  kind text NOT NULL,
  CHECK (kind IN ('INVITATION', 'JOB_SUCCEEDED', 'JOB_FAILED', 'REVIEW_DUE', 'MODERATION', 'QUOTA')),
  body text NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id)
);
CREATE INDEX ON notifications (user_id, read_at, created_at);

-- Writer: core / admin

CREATE TABLE providers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  endpoint text,
  enabled boolean NOT NULL DEFAULT true,
  UNIQUE (name)
);

CREATE TABLE provider_models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL,
  model_key text NOT NULL,
  purpose text NOT NULL,
  priority integer NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  UNIQUE (provider_id, model_key, purpose),
  UNIQUE (purpose, priority),
  CHECK (priority >= 0),
  FOREIGN KEY (provider_id) REFERENCES providers (id)
);

CREATE TABLE provider_credentials (
  user_id uuid NOT NULL,
  provider_id uuid NOT NULL,
  encrypted_key bytea NOT NULL,
  key_version text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, provider_id),
  CHECK (octet_length(encrypted_key) > 0),
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (provider_id) REFERENCES providers (id)
);

CREATE TABLE usage_quotas (
  user_id uuid NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  token_limit bigint NOT NULL,
  used_tokens bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, period_start),
  CHECK (period_end > period_start),
  CHECK (token_limit >= 0 AND used_tokens >= 0),
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  workspace_id uuid,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  request_id text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}',
  CHECK (jsonb_typeof(details) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (actor_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id)
);
CREATE INDEX ON audit_events (actor_id, created_at);
CREATE INDEX ON audit_events (workspace_id, created_at);
CREATE INDEX ON audit_events (request_id);
