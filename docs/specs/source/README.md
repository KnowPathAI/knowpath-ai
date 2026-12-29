# Source library

| Information | Value |
|---|---|
| Module owner | [Module owners](../../rules/module-owners.md) |
| Code scope | Web in `apps/web/src/features/sources/`, planned Core source and job modules, AI ingestion and retrieval |
| Status | Design agreements for [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315). No new runtime behavior or migrations in this task. |

## 1. Purpose and boundaries

Core controls access and source metadata. Workers parse and index the authorized object version. Retrieval searches within the granted source versions. Chat, Wiki and Generation own their output. Notification owns delivery. See the [source analysis](../../research/sprint-1/01-minh.md#phần-a--phân-tích-module) for examples.

## 2. Important decisions

| Decision | Reason | Alternative | Evidence |
|---|---|---|---|
| M1. VIEWER reads. EDITOR, ADMIN and OWNER may upload and edit. Only ADMIN and OWNER archive. | Archiving removes a shared result for everyone | Allow editors to archive uploads | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10211) |
| M2. Share jobs across INGEST, SLIDES and VIDEO. Allow null progress_percent, progress_stage, dispatched_at and heartbeat_at. | Unknown progress differs from zero. Track delivery and worker activity separately. | Separate progress tables per job type | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10214) |
| M3. Keep existing slides, videos and references when a source is archived. Mark the source unavailable and block opening it. Recheck output access for each new download link. | Preserve history without granting new access | Delete derived files on archive | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10221) |
| K3. Notify the requester at most once per terminal attempt, subject to current membership and access. | Duplicate deliveries must not notify twice. A new attempt can have a different result. | Notify once per job regardless of attempts | [SCRUM-321](https://bro73.atlassian.net/browse/SCRUM-321?focusedCommentId=10213) |
| N1–N3. Core accepts only the current attempt, checks access before streaming and saving, and selects each source's active index version. | Late events and stale permissions must not expand scope | Select current versions via an index alias | [SCRUM-315](https://bro73.atlassian.net/browse/SCRUM-315?focusedCommentId=10227) |

## 3. Invariants

- An editor cannot archive even their own upload. An archived source must stay excluded after delayed indexing succeeds.
- If an explicit selection loses all sources, ask for a new selection. Never fall back to the entire workspace.
- Check exact workspace and source/version pairs before lexical and dense ranking. Reject missing scope. Never put user keys or short-lived chat tokens into jobs.
- Do not expose excerpts from hidden sources. Only completed, authorized answers have active citations.
- Two terminal deliveries for one attempt produce at most one notification. A late attempt cannot overwrite the current result.

## 4. Interfaces

| Owner | Interface |
|---|---|
| Core source and job | `sources`, `source_tags`, `jobs`, `job_sources` in V2. Progress fields and active index version need new migrations. |
| AI | Receives scoped jobs or signed chat scope. Returns progress and outcomes by job and attempt. Passages carry source ID, chunk key, excerpt, score and page or time range. |
| Web | Requests scope and access from Core, uploads through a short-lived object URL, opens citations via Core. |
| Notification | Checks current access before delivery. Proposed event fields include workspace, requester, job, attempt, status and kind. V7 has no job deduplication key yet. |

## 5. Proposals and open questions

Minh, 2026-12-29. Validate the notification key with Khoa, file size and cross-workspace classification with Tuấn, historical locations with Hải Đăng, and streaming delay and token size with Nguyên. Track alternatives and deadlines in the [dependency table](../../research/sprint-1/01-minh.md#bất-đồng-cần-xử-lý).

## 6. Change log

| Date | Task | Change |
|---|---|---|
| 2026-12-29 | SCRUM-315 | Record role boundaries, progress, archived references, notifications and retrieval scope. |
