# Encoding invariants

Based on the invariant-encoding pattern of the open-source repository-harness (MIT license), shortened and adapted for KPA.

## Boundary table (fill it before choosing a tool)

| Field | Content |
|---|---|
| Authority | Accepted source and the exact rule |
| Scope | Files, modules, config or runtime objects covered |
| Allowed | At least one conforming example |
| Forbidden | The precise structure or behavior to reject |
| Exceptions | Only those stated by the same source |
| Message | Violating item, broken rule, source pointer, next action |

Keep neighbouring preferences out of the check: if the rule forbids one dependency direction, do not also enforce naming or style.

## KPA candidates already written in `docs/rules/coding-rules.md`

| Rule | Possible check |
|---|---|
| `services/ai` does not connect to PostgreSQL | Scan `services/ai` for PostgreSQL drivers and DB URLs |
| Migrations exist only in `services/core` | Fail on `V<n>__*.sql` outside `services/core` |
| A module does not call another module's repository | Architecture test in `services/core` |
| Do not edit a merged migration | Compare changed migration files with `dev` |

## Message example

```
services/ai/app/modules/qa/service.py imports psycopg: services/ai must not use PostgreSQL
(docs/rules/coding-rules.md section 4.2). Ask core through its API instead.
```

Avoid bare messages such as "validation failed".
