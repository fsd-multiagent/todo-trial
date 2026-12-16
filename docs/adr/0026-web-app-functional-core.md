# 0026. Build the web app as a pure domain core behind one state hook, a storage adapter and React components

- **Status:** Accepted
- **Date:** 2026-12-16
- **Deciders:** Loredan (Architect)
- **Stage / story:** stage 4 (architecture), run 20261216-200653-full
- **Rules touched:** C-1, C-6, C-7, C-10, T-5, S-11; FR-1 to FR-6

## Context

The spec fixes React + TypeScript + Vite in `web/` (spec §10) but not how the code is split. Several stories will build add, toggle, delete, the counter and persistence independently; without a shared rule they could each validate titles, hold their own copy of the list, or write `localStorage` from different places. FR-6.AC-2 requires every change to be stored before the next user action, and T-5 requires deterministic tests.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. Functional core (`domain/`), storage adapter (`storage/`), one `useTasks` hook (`state/`), components (`ui/`) | Rules unit-testable without React or DOM; one owner of state; one writer of storage | Four folders for a tiny app |
| B. Everything in `App.tsx` with `useState` | Fewest files | Rules only testable through the UI; grows tangled as stories add features |
| C. A state library (Redux, Zustand) | Familiar pattern | Extra runtime dependency, against NFR-6.AC-2 |

## Decision

Option A. `domain/` is pure TypeScript (no React, DOM, `localStorage`, clock or randomness) and holds the `Task` type, the title rule, `applyAction` and the messages; `storage/` is the only code touching `localStorage`; `useTasks()` in `state/` is the only owner of the list: it loads with `useState(loadTasks)` before first paint and, in each event handler, computes the next list with `applyAction` from a ref holding the latest list, saves it synchronously, then sets state whether or not the save worked. Components hold no rules; `App` alone moves focus after a delete. Details are AD-1 to AD-3, AD-6 and AD-13 in the architecture spine (`_bmad-output/planning-artifacts/architecture/architecture-todo-trial-2026-12-16/ARCHITECTURE-SPINE.md`).

The product's main domain rule (C-6): a title is valid when, after `trim()`, its length is 1 to 200 (`string.length`); otherwise the result is the error `empty` or `too-long`, never a thrown exception.

## Consequences

- Title validation, list transitions and counter text are tested as plain functions; components are tested with Testing Library by role and name.
- Persistence cannot be forgotten by a new action: every change passes through the one hook that saves.
- ESLint `no-restricted-imports` enforces the folder dependency direction (proposed rule C-W2).
- Resolves C-6 in `docs/standards/coding.md`; the stack rules C-W1 to C-W8 are proposed to the owner.

## Compliance

Titles are rendered only as React text (S-11, FR-2.AC-4); the domain holds no personal data beyond task titles (S-9). No external system is involved, so S-1 to S-8 are unaffected.
