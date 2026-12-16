-- Writer: core / workspace

CREATE TABLE folders (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  parent_id uuid,
  name text NOT NULL,
  PRIMARY KEY (workspace_id, id),
  CHECK (btrim(name) <> ''),
  CHECK (parent_id <> id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (workspace_id, parent_id) REFERENCES folders (workspace_id, id)
);
CREATE INDEX ON folders (workspace_id, parent_id);
-- A root has no parent. The empty string cannot match a UUID, even the nil UUID.
CREATE UNIQUE INDEX ON folders (workspace_id, name, (coalesce(parent_id::text, '')));

CREATE TABLE tags (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, name),
  CHECK (btrim(name) <> ''),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id)
);

-- Writer: core / source

CREATE TABLE sources (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  added_by uuid NOT NULL,
  folder_id uuid,
  title text NOT NULL,
  kind text NOT NULL,
  url text,
  original_key text,
  parsed_key text,
  media_type text,
  size_bytes bigint,
  status text NOT NULL DEFAULT 'PENDING',
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  CHECK ((kind = 'WEB' AND url IS NOT NULL AND original_key IS NULL) OR (kind <> 'WEB' AND original_key IS NOT NULL AND url IS NULL)),
  CHECK (size_bytes BETWEEN 1 AND 52428800),
  CHECK (btrim(title) <> ''),
  CHECK (kind IN ('DOCUMENT', 'WEB', 'AUDIO', 'VIDEO')),
  CHECK (status IN ('PENDING', 'PARSING', 'INDEXED', 'FAILED')),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (added_by) REFERENCES users (id),
  FOREIGN KEY (workspace_id, folder_id) REFERENCES folders (workspace_id, id)
);
CREATE INDEX ON sources (workspace_id, folder_id, created_at);

CREATE TABLE source_tags (
  workspace_id uuid NOT NULL,
  source_id uuid NOT NULL,
  tag_id uuid NOT NULL,
  PRIMARY KEY (workspace_id, source_id, tag_id),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id),
  FOREIGN KEY (workspace_id, tag_id) REFERENCES tags (workspace_id, id)
);
CREATE INDEX ON source_tags (workspace_id, tag_id);

CREATE TABLE suggested_questions (
  workspace_id uuid NOT NULL,
  source_id uuid NOT NULL,
  position integer NOT NULL,
  question text NOT NULL,
  PRIMARY KEY (workspace_id, source_id, position),
  CHECK (position > 0),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id)
);

-- Writer: core / job

CREATE TABLE jobs (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  requested_by uuid NOT NULL,
  source_id uuid,
  kind text NOT NULL,
  attempt integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'PENDING',
  failure_code text,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  CHECK (attempt >= 1),
  CHECK ((kind <> 'INGEST' OR source_id IS NOT NULL)),
  CHECK ((status = 'FAILED') = (failure_code IS NOT NULL)),
  CHECK ((status IN ('SUCCEEDED', 'FAILED')) = (finished_at IS NOT NULL)),
  CHECK (kind IN ('INGEST', 'WIKI_UPDATE', 'WIKI_INDEX', 'LINT', 'QUIZ', 'SLIDES', 'VIDEO', 'MODERATION')),
  CHECK (status IN ('PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED')),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (requested_by) REFERENCES users (id),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id)
);
CREATE INDEX ON jobs (workspace_id, status, created_at);
CREATE INDEX ON jobs (workspace_id, source_id);
