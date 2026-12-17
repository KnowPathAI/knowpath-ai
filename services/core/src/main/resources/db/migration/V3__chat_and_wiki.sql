-- Writer: core / chat

CREATE TABLE chat_threads (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ON chat_threads (workspace_id, user_id, created_at);

CREATE TABLE chat_messages (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL,
  role text NOT NULL,
  body text NOT NULL,
  mode text NOT NULL DEFAULT 'QA',
  folder_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  CHECK (btrim(body) <> ''),
  CHECK (role IN ('USER', 'ASSISTANT')),
  CHECK (mode IN ('QA', 'AGENT')),
  FOREIGN KEY (workspace_id, thread_id) REFERENCES chat_threads (workspace_id, id),
  FOREIGN KEY (workspace_id, folder_id) REFERENCES folders (workspace_id, id)
);
CREATE INDEX ON chat_messages (workspace_id, thread_id, created_at);

CREATE TABLE message_sources (
  workspace_id uuid NOT NULL,
  message_id uuid NOT NULL,
  source_id uuid NOT NULL,
  PRIMARY KEY (workspace_id, message_id, source_id),
  FOREIGN KEY (workspace_id, message_id) REFERENCES chat_messages (workspace_id, id),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id)
);

CREATE TABLE citations (
  workspace_id uuid NOT NULL,
  message_id uuid NOT NULL,
  position integer NOT NULL,
  source_id uuid NOT NULL,
  chunk_key text NOT NULL,
  excerpt text NOT NULL,
  page_number integer,
  start_ms bigint,
  end_ms bigint,
  PRIMARY KEY (workspace_id, message_id, position),
  CHECK (position > 0),
  CHECK (page_number > 0),
  CHECK ((start_ms IS NULL AND end_ms IS NULL) OR (start_ms IS NOT NULL AND end_ms IS NOT NULL AND start_ms >= 0 AND end_ms > start_ms)),
  FOREIGN KEY (workspace_id, message_id) REFERENCES chat_messages (workspace_id, id),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id)
);

CREATE TABLE answer_reports (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL,
  citation_position integer,
  reported_by uuid NOT NULL,
  status text NOT NULL DEFAULT 'OPEN',
  resolved_by uuid,
  resolved_at timestamptz,
  CHECK ((status = 'OPEN' AND resolved_by IS NULL AND resolved_at IS NULL) OR (status = 'RESOLVED' AND resolved_by IS NOT NULL AND resolved_at IS NOT NULL)),
  FOREIGN KEY (resolved_by) REFERENCES users (id),
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, message_id) REFERENCES chat_messages (workspace_id, id),
  FOREIGN KEY (reported_by) REFERENCES users (id),
  FOREIGN KEY (workspace_id, message_id, citation_position) REFERENCES citations (workspace_id, message_id, position)
);

-- Writer: core / wiki

CREATE TABLE page_kinds (
  code text PRIMARY KEY
);
INSERT INTO page_kinds VALUES ('overview'), ('concept'), ('entity'), ('source'), ('query');

CREATE TABLE wiki_pages (
  slug text NOT NULL,
  kind text NOT NULL,
  CHECK (slug = lower(btrim(slug)) AND slug <> ''),
  FOREIGN KEY (kind) REFERENCES page_kinds (code),
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  folder_id uuid,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (workspace_id, folder_id) REFERENCES folders (workspace_id, id)
);
CREATE INDEX ON wiki_pages (workspace_id, folder_id);

CREATE UNIQUE INDEX active_page_slug ON wiki_pages (workspace_id, slug)
  WHERE archived_at IS NULL;

CREATE TABLE wiki_revisions (
  workspace_id uuid NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  title text NOT NULL,
  markdown text NOT NULL,
  origin text NOT NULL,
  author_id uuid NOT NULL,
  mcp_token_id uuid,
  source_message_id uuid,
  restored_version integer,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, page_id, version),
  CHECK (version >= 1),
  CHECK (btrim(title) <> ''),
  CHECK ((origin = 'MCP') = (mcp_token_id IS NOT NULL)),
  CHECK ((origin = 'ROLLBACK') = (restored_version IS NOT NULL)),
  CHECK (restored_version < version),
  CHECK (origin IN ('USER', 'AI', 'MCP', 'ROLLBACK')),
  FOREIGN KEY (workspace_id, page_id) REFERENCES wiki_pages (workspace_id, id),
  FOREIGN KEY (author_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id, mcp_token_id) REFERENCES mcp_tokens (workspace_id, id),
  FOREIGN KEY (workspace_id, source_message_id) REFERENCES chat_messages (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id, restored_version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);

CREATE TABLE wiki_links (
  workspace_id uuid NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  target_page_id uuid NOT NULL,
  PRIMARY KEY (workspace_id, page_id, version, target_page_id),
  CHECK (page_id <> target_page_id),
  FOREIGN KEY (workspace_id, target_page_id) REFERENCES wiki_pages (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);
CREATE INDEX ON wiki_links (workspace_id, target_page_id);

CREATE TABLE wiki_citations (
  workspace_id uuid NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  source_id uuid NOT NULL,
  chunk_key text NOT NULL,
  PRIMARY KEY (workspace_id, page_id, version, source_id, chunk_key),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);
CREATE INDEX ON wiki_citations (workspace_id, source_id);

CREATE TABLE wiki_tags (
  workspace_id uuid NOT NULL,
  page_id uuid NOT NULL,
  tag_id uuid NOT NULL,
  PRIMARY KEY (workspace_id, page_id, tag_id),
  FOREIGN KEY (workspace_id, page_id) REFERENCES wiki_pages (workspace_id, id),
  FOREIGN KEY (workspace_id, tag_id) REFERENCES tags (workspace_id, id)
);
CREATE INDEX ON wiki_tags (workspace_id, tag_id);

CREATE TABLE wiki_lint_findings (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  page_id uuid NOT NULL,
  version integer NOT NULL,
  kind text NOT NULL,
  detail text NOT NULL,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  CHECK (kind IN ('CONTRADICTION', 'OUTDATED', 'ORPHAN', 'MISSING_PAGE')),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);
CREATE INDEX ON wiki_lint_findings (workspace_id, page_id, version);

CREATE VIEW wiki_pages_current AS
SELECT DISTINCT ON (p.workspace_id, p.id)
  p.workspace_id, p.id AS page_id, p.slug, p.kind, p.folder_id,
  r.version, r.title, r.markdown, r.created_at AS updated_at
FROM wiki_pages p
JOIN wiki_revisions r ON (r.workspace_id, r.page_id) = (p.workspace_id, p.id)
WHERE p.archived_at IS NULL
ORDER BY p.workspace_id, p.id, r.version DESC;
