-- Writer: core / learning

CREATE TABLE feynman_sessions (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  explanation text NOT NULL,
  feedback jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);
CREATE INDEX ON feynman_sessions (workspace_id, user_id, created_at);

CREATE TABLE page_mastery (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  page_id uuid NOT NULL,
  mastery numeric(5,2) NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id, page_id),
  CHECK (mastery BETWEEN 0 AND 100),
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id, page_id) REFERENCES wiki_pages (workspace_id, id)
);

CREATE TABLE study_paths (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  goal text NOT NULL,
  target_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ON study_paths (workspace_id, user_id);

CREATE TABLE study_steps (
  workspace_id uuid NOT NULL,
  path_id uuid NOT NULL,
  position integer NOT NULL,
  page_id uuid NOT NULL,
  kind text NOT NULL,
  mastery_threshold numeric(5,2) NOT NULL,
  status text NOT NULL DEFAULT 'LOCKED',
  PRIMARY KEY (workspace_id, path_id, position),
  CHECK (position > 0),
  CHECK (mastery_threshold BETWEEN 0 AND 100),
  CHECK (kind IN ('STUDY', 'REVIEW')),
  CHECK (status IN ('LOCKED', 'AVAILABLE', 'COMPLETED')),
  FOREIGN KEY (workspace_id, path_id) REFERENCES study_paths (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id) REFERENCES wiki_pages (workspace_id, id)
);

CREATE TABLE learning_events (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  page_id uuid,
  kind text NOT NULL,
  details jsonb NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id, id),
  CHECK (kind IN ('QUIZ', 'CARD', 'FEYNMAN', 'STUDY')),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id, page_id) REFERENCES wiki_pages (workspace_id, id)
);
CREATE INDEX ON learning_events (workspace_id, user_id, occurred_at);

CREATE TABLE learner_facts (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  evidence_id uuid NOT NULL,
  statement text NOT NULL,
  confidence numeric(4,3) NOT NULL,
  corrected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id, id),
  CHECK (confidence BETWEEN 0 AND 1),
  FOREIGN KEY (workspace_id, user_id, evidence_id) REFERENCES learning_events (workspace_id, user_id, id)
);
CREATE INDEX ON learner_facts (workspace_id, user_id, evidence_id);

CREATE TABLE learner_profiles (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  summary text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
