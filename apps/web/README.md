# apps/web

Shared frontend foundation for SCRUM-299: React, TypeScript strict, Vite, Tailwind v4, shadcn/ui, TanStack Query and session-only demo fixtures.

## Run locally

Use Node.js ^20.19.0 or >=22.12.0 and npm. Vite/Oxlint require a supported Node version.

```sh
npm ci
npm run dev
```

The mock UI runs without backend credentials or `.env`. Real integrations use `VITE_API_URL` from `.env.example` and the existing Axios client when those features are connected.

## Shared UI entry points

| Route                          | Purpose                                                       |
| ------------------------------ | ------------------------------------------------------------- |
| `/design`                      | Shared component, form, token, typography and motion showcase |
| `/design-system`               | Compatibility redirect to `/design`                           |
| `/`                            | Guest landing with demo entry                                 |
| `/app/w/ml/overview`           | Machine Learning demo workspace                               |
| `/app/w/ds/overview`           | Data Structures demo workspace                                |
| `/admin/monitoring`            | Admin shell; select the Admin demo role first                 |
| `/403`, `/404`, `/500`, `/410` | Shared error surfaces                                         |

Select **Explore the demo** to enter as Learner. Demo roles and workspace permissions live in memory and are separate from the repository's AuthProvider. Refresh resets the role to Guest and discards business changes. Only theme, locale and sidebar preferences persist.

## Structure

| Folder                     | Contents                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------ |
| `src/app/`                 | Router, guards, provider composition and root layout entry                                 |
| `src/components/ui/`       | shadcn/Radix primitives; keep the library's compound component organization                |
| `src/components/shared/`   | One reusable composite per kebab-case file, with compatibility export barrels              |
| `src/components/motion/`   | Scroll scenes, lazy local animation player and static SVG fallback                         |
| `src/styles/`              | Semantic theme tokens mapped to Tailwind v4                                                |
| `src/features/<domain>/`   | Feature pages and domain-specific components in PascalCase files                           |
| `src/i18n/`, `src/stores/` | Typed EN/VI dictionary and UI/session demo state                                           |
| `src/mocks/`               | Immutable fixtures, workspace-keyed Query adapters and mock upload timers                  |
| `src/lib/`, `src/context/` | Existing HTTP/auth helpers, shared form schemas, query client and navigation configuration |

Use the existing shell rather than adding a layout to each feature. Prefer direct imports such as `@/components/shared/page-header`. Forms use React Hook Form + Zod, with inferred schema types and the shared FormField. Add primitives through the existing `components.json` shadcn configuration.

The team's Vietnamese usage guide is [docs/design/ui.md](../../docs/design/ui.md); asset provenance is [docs/design/assets.md](../../docs/design/assets.md). Follow [coding rules](../../docs/rules/coding-rules.md), including the existing 120-column Prettier configuration.

## Available checks

```sh
npm run format
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Build, type checking, unit tests and browser smoke were intentionally not run during this migration, as requested. Commit hooks retain the repository's format/lint and commit-message checks. Previous validation in the standalone mock repository is not evidence for this refactored checkout.

## Scope

Sources/upload, scoped canned Q&A/citations, simple wiki CRUD, SVG graph and fixed quizzes demonstrate reuse of the shared UI. Other business surfaces remain explicitly labeled scaffolds. Mock business state exists only in TanStack Query memory. No real backend, authentication, RAG/LLM, OCR, FSRS, MCP, email, SSE, network upload or media generation/export is implemented.

The original HTTP client, token store and AuthProvider remain in place for later integration. Replace mock adapters with core API methods when the contract is ready; demo guards are not a security boundary. Production hosting must serve `index.html` for nested SPA routes.
