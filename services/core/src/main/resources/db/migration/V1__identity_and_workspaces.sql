-- Writer: core / auth

CREATE TABLE system_roles (
  code text PRIMARY KEY
);
INSERT INTO system_roles VALUES ('LEARNER'), ('PLATFORM_ADMIN');

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'LEARNER',
  status text NOT NULL DEFAULT 'PENDING',
  password_hash text,
  google_subject text,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email),
  UNIQUE (google_subject),
  CHECK (email = lower(btrim(email)) AND email <> ''),
  CHECK (status <> 'ACTIVE' OR password_hash IS NOT NULL OR google_subject IS NOT NULL),
  FOREIGN KEY (role) REFERENCES system_roles (code),
  CHECK (status IN ('PENDING', 'ACTIVE', 'SUSPENDED', 'DELETED'))
);

CREATE TABLE email_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  purpose text NOT NULL,
  code_digest text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (attempts >= 0),
  CHECK (expires_at > created_at),
  CHECK (purpose <> 'RESET' OR expires_at <= created_at + interval '15 minutes'),
  CHECK (purpose IN ('VERIFY', 'RESET')),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ON email_challenges (user_id, purpose, created_at);

CREATE TABLE user_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  refresh_digest text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (refresh_digest),
  CHECK (expires_at > created_at),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ON user_sessions (user_id, expires_at);

CREATE TABLE learner_preferences (
  user_id uuid PRIMARY KEY,
  goal text,
  target_date date,
  review_time time,
  time_zone text NOT NULL DEFAULT 'UTC',
  FOREIGN KEY (user_id) REFERENCES users (id)
);

-- Writer: core / workspace

CREATE TABLE workspace_roles (
  code text PRIMARY KEY
);
INSERT INTO workspace_roles VALUES ('OWNER'), ('ADMIN'), ('EDITOR'), ('VIEWER');

CREATE TABLE workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz,
  CHECK (btrim(name) <> ''),
  FOREIGN KEY (owner_id) REFERENCES users (id)
);
CREATE INDEX ON workspaces (owner_id);

CREATE TABLE workspace_members (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id),
  FOREIGN KEY (role) REFERENCES workspace_roles (code),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ON workspace_members (user_id, workspace_id);

CREATE UNIQUE INDEX one_owner_per_workspace ON workspace_members (workspace_id)
  WHERE role = 'OWNER';

CREATE TABLE workspace_invitations (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  invited_by uuid NOT NULL,
  email text NOT NULL,
  role text NOT NULL,
  token_digest text NOT NULL,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (token_digest),
  CHECK (expires_at > created_at),
  CHECK (accepted_at IS NULL OR revoked_at IS NULL),
  CHECK (email = lower(btrim(email))),
  CHECK (role <> 'OWNER'),
  FOREIGN KEY (role) REFERENCES workspace_roles (code),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (invited_by) REFERENCES users (id)
);

CREATE UNIQUE INDEX one_pending_invitation ON workspace_invitations (workspace_id, email)
  WHERE accepted_at IS NULL AND revoked_at IS NULL;

-- Writer: core / mcp

CREATE TABLE mcp_tokens (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  token_digest text NOT NULL,
  name text NOT NULL,
  token_prefix text NOT NULL,
  last_used_at timestamptz,
  scope text NOT NULL,
  CHECK (btrim(name) <> ''),
  CHECK (char_length(token_prefix) BETWEEN 8 AND 12),
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (token_digest),
  CHECK (expires_at IS NULL OR expires_at > created_at),
  CHECK (scope IN ('READ', 'READ_WRITE')),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
