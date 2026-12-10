# Setup decisions (S01)

Why the repo and the three codebases are structured this way. Each entry: the decision, the
alternative(s) considered, and why we picked this one. Update this file whenever a decision here
is revisited — don't just silently diverge from it.

## Repo layout

**Decision**: one monorepo (`apps/web`, `services/core`, `services/ai`, `infra`, `evals`,
`prompts`, `docs`), living at `Capstone/knowpath-ai`, not split into separate repos per service.

**Why**: the two backends are built and deployed independently (see CI below), but the team is
5 people working across all of them in the same sprint — one repo means one PR history, one
issue tracker correlation (Jira `SCRUM-xxx` references resolve against one `git log`), and no
need to coordinate versions across repos for a capstone-scale project.

## apps/web: one SPA, not multiple apps

**Decision**: a single React app with role-gated routes (Guest/Learner/Admin), not separate apps
per role.

**Why**: the feature set (Q&A, wiki, graph, study, admin) shares the same design system, auth
state, and API client. Splitting into multiple apps would duplicate all of that for no benefit at
this scale — Admin is just more routes behind a role check, not a different product.

## Two independently-built backends, CI must tell them apart

**Decision**: `services/core` (Spring Boot) and `services/ai` (FastAPI) each build and test on
their own; CI (S06) uses path-filtered jobs so a PR touching only one service doesn't run the
other's build.

**Why**: different language toolchains (Maven vs. pip) have nothing to share in a build pipeline,
and running both on every PR wastes CI time once the team is pushing multiple PRs a day.

## Package structure: `common/` + `modules/`, not pure layer-first

**Decision**: both backends use `common/` (cross-cutting only: security config, global error
handling, shared DTOs/schema) plus `modules/<domain>` (one package per business domain — `auth`,
`wiki`, `learning`, … in core; `retrieval`, `qa`, `wiki_agent`, … in ai), each domain package
self-contained (controller/service/repository or router/service inside it).

**Why**: a pure layer-first split (one big `controller/`, `service/`, `repository/` package for
the whole app) means everyone edits the same folders regardless of which feature they own —
constant merge conflicts, and no single place to look for "everything about wiki". Pure
feature-first with no `common/` has the opposite problem: cross-cutting code (security config,
error handling) has no home and gets duplicated or scattered across domains. `common/` +
`modules/` gets cohesion per domain without losing a single home for shared code. Applied
identically (same name `common`) in both `services/core` and `services/ai` so `coding-rules.md`
(S07) states the rule once for both languages. `apps/web` mirrors this with `lib/` + `context/`
(cross-cutting) and `features/<name>` (domain), for the same reason.

## Conventions borrowed from the team's prior project (fcourt, SBA301-SU26-BRO73)

**Decision**: reused real conventions from the team's own prior Spring Boot (`fcourt-backend`)
and React (`fcourt-web`) projects rather than inventing new ones from scratch:

- Error responses as RFC 7807 `ProblemDetail` (`GlobalExceptionHandler` in core,
  `problem+json` handlers in ai) — same shape in both backends, one error-handling path in
  `apps/web`.
- `PageResponse` record for pagination (core).
- JWT auth via Spring Security's OAuth2 Resource Server + Nimbus (JWKS-based), not a hand-rolled
  `JwtUtil`/`OncePerRequestFilter`.
- `apps/web`: Vite, React, TanStack Query setup (`query-client.ts` + `AppProviders`), axios client
  with a request/response interceptor pair for auth + refresh-token single-flight, oxlint.

**Where we deviated, and why**:

| Decision | fcourt-backend does | Why we didn't copy it |
|---|---|---|
| Spring Boot 4.2.0 | Mostly 3.5.16 (one service, `gateway-service`, already on Boot 4) | Explicit call to start on the current stable major (confirmed on Maven Central) instead of one we'd migrate off later |
| Spring Data JPA | `spring-boot-starter-jdbc` everywhere | Our data (wiki + revisions, graph-like links, learner memory) is more relational; JPA's mapping is safer for 5 people than hand-written SQL |
| JWKS with no network hop | Separate `auth-service`; `gateway-service` fetches its JWKS over HTTP | `services/core` issues and validates its own user JWTs — no separate auth service to call. It signs/verifies with a local key pair, but still publishes `/.well-known/jwks.json`, because `services/ai` verifying core's internal token *is* a real two-service relationship, same as fcourt's gateway/auth split |
| One error shape, both backends | Each of the 13 services names/implements its exception handler differently — checked, they don't agree | `apps/web` needs one error-handling path regardless of which backend answered; fcourt's inconsistency was a gap to not repeat across two languages, not a convention to copy |

## Error codes: `ErrorCode` enum, not just a ProblemDetail message string

**Decision**: `common/error/ErrorCode` is one central enum (httpStatus, machine-readable `code`,
message template), thrown via `DomainException`. The handler puts `code` on the ProblemDetail as
an extension property (`problem.setProperty("code", ...)`) — the RFC 7807 shape itself doesn't
change, it just gains a field the frontend can switch on instead of parsing `detail` text.

**Why**: found by reading `BRO73/BE`'s `ErrorEnum` (one central enum: httpStatus + code + message
template, thrown via a custom exception) — a plain `detail` string on its own isn't something a
frontend can safely branch on (it can change wording without that being a breaking change; a code
can't). fcourt-backend's `facility-service` does something equivalent
(`problem.setProperty("code", "BOOKING_CONFLICT")`) — confirms this is the pattern to standardize
on rather than inventing a third approach. One shared enum (not one per module) because that's
what both reference projects do, and it gives a single place to scan for every error code that
exists.

## Lombok + MapStruct

**Decision**: added to `services/core` — Lombok (`@Builder`, etc.) for DTOs/value objects,
MapStruct for entity ⇄ DTO mapping. `maven-compiler-plugin` has explicit
`annotationProcessorPaths` (lombok → `lombok-mapstruct-binding` → `mapstruct-processor`, in that
order) so the two annotation processors don't silently fail to see each other's generated code —
a known gotcha when both are added without this. Verified with a real test
(`MapperToolchainTest`) that builds a Lombok `@Builder` object and maps it with a generated
MapStruct mapper, not just that the dependencies resolve.

**Why**: matches `BRO73/BE`'s convention (`@Getter @Setter @Builder` throughout). `services/ai`
has no equivalent addition — Python doesn't need a mapper/builder library for this, Pydantic
models already give constructor validation and `.model_copy(update=...)` for the same ergonomics.

## shadcn/ui install path

**Decision**: real `shadcn/ui` CLI output lives at `apps/web/src/components/ui/`, config in
`components.json`, utils in `src/lib/utils.ts` — the tool's actual default convention.

**Why**: `fcourt-web` has files *named* like shadcn/ui components but was never actually wired up
through the CLI (no `components.json`, Radix not even in its `package.json` — confirmed by
checking) — those files are excluded from its own TypeScript build. We ran the real CLI
(`npx shadcn@latest init`) here instead of repeating that half-finished setup.

## API contract location (for S04, Sprint 1)

**Decision**: `docs/api/{core,ai}.openapi.yaml` (or springdoc-generated, see below) and
`docs/api/events.schema.json`. The generated TypeScript client for `apps/web` lives at
`apps/web/src/lib/api-client/` and is **not committed** (gitignored) — generated at build/dev
time instead.

**Why committing the client was rejected**: a committed generated client can go stale if someone
edits the API and forgets to regenerate — the code compiles against an old contract and fails
silently at runtime instead of at build time. Generating it on every `npm run dev`/build makes
that class of bug impossible.

**Refinement over the original plan**: `services/core` includes springdoc-openapi, which
generates the OpenAPI spec from the actual controller code at `/v3/api-docs` — this is
"code-first", not "contract-first" like originally sketched. That's a deliberate improvement:
a hand-maintained YAML file can drift from the real endpoints; a generated one can't.

## Git conventions

**Decision**: commit messages and PR titles are `type(scope): description`
(`type` ∈ `feat`/`fix`/`docs`/`refactor`/`test`/`chore`, `scope` = the service/area touched,
mandatory, no combined scopes). Branch names are `<name>/<type>-<topic>`. Jira references go in
the commit body (`Refs: SCRUM-XXX`), never in the subject. No AI attribution lines in commits or
PR descriptions. See `CLAUDE.md` (not committed — local only) for the enforced version of this.

**Why**: matches `fcourt-backend`'s own contribution rules (same `type(scope): description`
format, same idea of one commit per service/scope) rather than inventing a different convention
the team would have to relearn.

## Doc file names: lowercase kebab-case

**Decision**: every file under `docs/` is lowercase kebab-case (`decisions.md`,
`coding-rules.md`, `qa-citation.md`), named after what's inside, not after the Jira task code
(`qa-citation.md`, not `s08-flow2.md`). Only files GitHub itself requires an exact case for
(`README.md`, `CLAUDE.md`, `LICENSE`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`) are exempt.
See `CLAUDE.md` for the enforced version of this rule.

**Why**: Jira's own Sprint 0 task text isn't consistent — S07 writes its own output as
`docs/CODING_RULES.md`, while every other task (S02 `hld.md`, S03 `db/`, S08 `lld/`, S13a-e
`ui/*.md`, S11/S12 `research/*.md`) already writes lowercase. Rather than carry that one
inconsistency into the repo, we picked the convention the majority of the tasks already use and
apply it everywhere, including S07's own file once it lands.

## docs/ space: knowledge vs. work

**Decision**: `docs/` splits into two kinds. **Knowledge docs** (`decisions.md`, `hld.md`, `db/`,
`lld/`, `coding-rules.md`, `ui/`, `research/`, `api/`) are durable, topic-named, no Jira code —
the previous section already covers their naming. **Work docs** (`docs/work/`) are one write-up
per Jira task — what was done, task-specific decisions, PR links, open follow-ups — filename
always `<jira-key>-<slug>.md` (e.g. `work/scrum-295-monorepo-and-branch-rules.md`), so anyone can
find a task's story by its Jira key alone. When a task's work changes something durable, that
goes in the matching knowledge doc; the work doc just links to it instead of duplicating it.

**Why**: Jira has the task status and acceptance checklist, but not the long-form account of what
was actually decided and done while doing it — that's currently scattered across PR descriptions
and commit messages, which isn't searchable by topic later. A dedicated, consistently-named work
doc per task gives the team one place to look, without turning `docs/`'s knowledge section into a
dumping ground for things that only matter to one task.

## GitHub repo

**Decision**: public repo under the `KnowPathAI` org, with branch protection on `main` (PR +
1 approval required, no force-push, no deletion, enforced even for admins) and a ruleset
pre-applied to `dev` so it's protected the moment it's created.

**Why public**: GitHub's branch-protection API (require PR review before merge) is a paid-plan
feature on private repos under this org's plan; it's free on public repos. The capstone's own
constraints (no proprietary secrets in the repo — checked before flipping visibility) made public
an acceptable trade for getting real branch protection instead of relying on everyone just
remembering not to push to `main`.
