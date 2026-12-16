# 0027. Store the task list as one versioned `localStorage` key holding a JSON array, with integer ids and whole-or-nothing loading

- **Status:** Accepted
- **Date:** 2026-12-16
- **Deciders:** Loredan (Architect)
- **Stage / story:** stage 4 (architecture), run 20261216-200653-full
- **Rules touched:** C-7, T-5, T-7, S-9; FR-1.AC-11, FR-2.AC-1, FR-6, NFR-5.AC-1

## Context

F-6 keeps the list in `localStorage`; the PRD addendum leaves the key, JSON shape and id scheme to the architecture. FR-6.AC-3 to AC-7 require starting empty on corrupt, wrong-shape, missing or unavailable storage, and FR-6.AC-6 requires silent failure on write. Tests must be deterministic (T-5).

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. Key `todo-trial.tasks.v1`, value `[{id, title, done}]`, integer id = max + 1 | Smallest shape; deterministic ids; version in the key | Ids may be reused after deleting the highest task (harmless: ids are unique within the list) |
| B. Envelope `{version, tasks}` with `crypto.randomUUID()` ids | Version inside the value; globally unique ids | Random ids need injection in tests; more shape to validate |
| C. One key per task | Small writes | Ordering and validation spread over many keys |

## Decision

Option A. Key `todo-trial.tasks.v1`; value `JSON.stringify(Task[])` in display order, `Task = { id: number; title: string; done: boolean }`. A new id is the largest existing id plus 1 (1 for an empty list). `loadTasks()` returns `[]` and never throws when the key is missing, access throws, the JSON is invalid, or any item is not an object with exactly `id` (positive safe integer, unique), `title` (valid and already trimmed, per ADR 0026) and `done` (boolean). `saveTasks()` catches every error. A future format uses a new key suffix and a new ADR.

## Consequences

- One load function with table-driven unit tests covers FR-6.AC-3 to AC-7 (T-7).
- Bad data is discarded whole, as the PRD assumes for FR-6.AC-4; no partial repair code.
- Two tabs overwrite each other, last write wins (FR-6.AC-8); no `storage` event listener.

## Compliance

Only task titles and their done state are stored, in the user's own browser (S-9, NFR-5.AC-1). No cookies, no other keys, nothing leaves the browser.
