-- Writer: core / workspace

CREATE TABLE wiki_publications (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  requested_by uuid NOT NULL,
  link_digest text NOT NULL,
  state text NOT NULL DEFAULT 'PENDING',
  include_sources boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (link_digest),
  CHECK (state IN ('PENDING', 'FLAGGED', 'PUBLIC', 'HIDDEN', 'REVOKED')),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (requested_by) REFERENCES users (id)
);

CREATE TABLE publication_pages (
  workspace_id uuid NOT NULL,
  publication_id uuid NOT NULL,
  page_id uuid NOT NULL,
  PRIMARY KEY (workspace_id, publication_id, page_id),
  FOREIGN KEY (workspace_id, publication_id) REFERENCES wiki_publications (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id) REFERENCES wiki_pages (workspace_id, id)
);

CREATE TABLE wiki_guidelines (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  updated_by uuid NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, name),
  CHECK (btrim(name) <> '' AND btrim(content) <> ''),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (updated_by) REFERENCES users (id)
);

CREATE TABLE moderation_events (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  publication_id uuid NOT NULL,
  actor_id uuid,
  action text NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  CHECK (action <> 'HIDE' OR actor_id IS NOT NULL),
  CHECK (action IN ('SCAN_PASS', 'FLAG', 'REPORT', 'HIDE')),
  FOREIGN KEY (workspace_id, publication_id) REFERENCES wiki_publications (workspace_id, id),
  FOREIGN KEY (actor_id) REFERENCES users (id)
);
CREATE INDEX ON moderation_events (workspace_id, publication_id, created_at);

-- Writer: core / generation

CREATE TABLE slide_decks (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  requested_by uuid NOT NULL,
  title text NOT NULL,
  slides jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  CHECK (jsonb_typeof(slides) = 'array'),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (requested_by) REFERENCES users (id)
);

CREATE TABLE slide_references (
  workspace_id uuid NOT NULL,
  deck_id uuid NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  PRIMARY KEY (workspace_id, deck_id, page_id),
  FOREIGN KEY (workspace_id, deck_id) REFERENCES slide_decks (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);

CREATE TABLE generated_files (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  deck_id uuid NOT NULL,
  job_id uuid NOT NULL,
  format text NOT NULL,
  object_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  UNIQUE (workspace_id, job_id, format),
  CHECK (format IN ('PDF', 'PPTX', 'MP4', 'VTT')),
  FOREIGN KEY (workspace_id, deck_id) REFERENCES slide_decks (workspace_id, id),
  FOREIGN KEY (workspace_id, job_id) REFERENCES jobs (workspace_id, id)
);
CREATE INDEX ON generated_files (workspace_id, deck_id);
