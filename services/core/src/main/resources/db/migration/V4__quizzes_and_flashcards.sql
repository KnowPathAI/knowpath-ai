-- Writer: core / learning

CREATE TABLE quizzes (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (created_by) REFERENCES users (id)
);

CREATE TABLE quiz_questions (
  workspace_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  position integer NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  source_id uuid NOT NULL,
  chunk_key text NOT NULL,
  kind text NOT NULL,
  prompt text NOT NULL,
  choices jsonb,
  expected_answer text NOT NULL,
  explanation text,
  PRIMARY KEY (workspace_id, quiz_id, position),
  CHECK (position > 0),
  CHECK ((kind = 'CHOICE' AND choices IS NOT NULL AND jsonb_typeof(choices) = 'array') OR (kind = 'SHORT_ANSWER' AND choices IS NULL)),
  CHECK (kind IN ('CHOICE', 'SHORT_ANSWER')),
  FOREIGN KEY (workspace_id, quiz_id) REFERENCES quizzes (workspace_id, id),
  FOREIGN KEY (workspace_id, source_id) REFERENCES sources (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);

CREATE TABLE quiz_attempts (
  workspace_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  score numeric(5,2),
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, quiz_id, id),
  CHECK (score BETWEEN 0 AND 100),
  CHECK (score IS NULL OR submitted_at IS NOT NULL),
  FOREIGN KEY (workspace_id, quiz_id) REFERENCES quizzes (workspace_id, id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);
CREATE INDEX ON quiz_attempts (workspace_id, user_id, created_at);

CREATE TABLE quiz_answers (
  workspace_id uuid NOT NULL,
  quiz_id uuid NOT NULL,
  attempt_id uuid NOT NULL,
  position integer NOT NULL,
  answer text NOT NULL,
  score numeric(5,2),
  feedback text,
  PRIMARY KEY (workspace_id, quiz_id, attempt_id, position),
  CHECK (score BETWEEN 0 AND 100),
  FOREIGN KEY (workspace_id, quiz_id, attempt_id) REFERENCES quiz_attempts (workspace_id, quiz_id, id),
  FOREIGN KEY (workspace_id, quiz_id, position) REFERENCES quiz_questions (workspace_id, quiz_id, position)
);

CREATE TABLE flashcard_decks (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id) REFERENCES workspaces (id),
  FOREIGN KEY (created_by) REFERENCES users (id)
);

CREATE TABLE flashcards (
  workspace_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  deck_id uuid NOT NULL,
  page_id uuid NOT NULL,
  version integer NOT NULL,
  front text NOT NULL,
  back text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, id),
  FOREIGN KEY (workspace_id, deck_id) REFERENCES flashcard_decks (workspace_id, id),
  FOREIGN KEY (workspace_id, page_id, version) REFERENCES wiki_revisions (workspace_id, page_id, version)
);
CREATE INDEX ON flashcards (workspace_id, deck_id);

CREATE TABLE card_schedules (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  card_id uuid NOT NULL,
  state text NOT NULL DEFAULT 'NEW',
  stability real,
  difficulty real,
  repetitions integer NOT NULL DEFAULT 0,
  lapses integer NOT NULL DEFAULT 0,
  last_review_at timestamptz,
  due_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id, user_id, card_id),
  CHECK (stability > 0),
  CHECK (difficulty BETWEEN 1 AND 10),
  CHECK (repetitions >= 0 AND lapses BETWEEN 0 AND repetitions),
  CHECK (state IN ('NEW', 'LEARNING', 'REVIEW', 'RELEARNING')),
  FOREIGN KEY (user_id) REFERENCES users (id),
  FOREIGN KEY (workspace_id, card_id) REFERENCES flashcards (workspace_id, id)
);
CREATE INDEX ON card_schedules (user_id, due_at);

CREATE TABLE card_reviews (
  workspace_id uuid NOT NULL,
  user_id uuid NOT NULL,
  card_id uuid NOT NULL,
  reviewed_at timestamptz NOT NULL DEFAULT now(),
  rating integer NOT NULL,
  next_due_at timestamptz NOT NULL,
  PRIMARY KEY (workspace_id, user_id, card_id, reviewed_at),
  CHECK (rating BETWEEN 1 AND 4),
  CHECK (next_due_at >= reviewed_at),
  FOREIGN KEY (workspace_id, user_id, card_id) REFERENCES card_schedules (workspace_id, user_id, card_id)
);
