-- Local only. The fixture cannot authenticate and no ingestion jobs are enqueued.
INSERT INTO users (id, email, display_name, role, status)
VALUES ('00000000-0000-4000-8000-000000000001', 'admin@knowpath.example', 'Demo Admin', 'ADMIN', 'SUSPENDED')
ON CONFLICT (id) DO NOTHING;

INSERT INTO workspaces (id, owner_id, name)
VALUES (
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000001',
  'Database Fundamentals'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO sources (workspace_id, id, added_by, title, kind, url)
SELECT w.id, sample.id, w.owner_id, sample.title, 'WEB', sample.url
FROM workspaces w
CROSS JOIN (VALUES
  ('00000000-0000-4000-8000-000000000011'::uuid, 'Tables', 'https://www.postgresql.org/docs/16/ddl-basics.html'),
  ('00000000-0000-4000-8000-000000000012'::uuid, 'Constraints', 'https://www.postgresql.org/docs/16/ddl-constraints.html'),
  ('00000000-0000-4000-8000-000000000013'::uuid, 'Indexes', 'https://www.postgresql.org/docs/16/indexes.html')
) AS sample(id, title, url)
WHERE w.id = '00000000-0000-4000-8000-000000000002'
ON CONFLICT (workspace_id, id) DO NOTHING;
