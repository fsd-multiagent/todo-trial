---
status: final
stepsCompleted: [1, 2, 3, 4]
author: Onofrei (PM)
created: 2026-12-16
updated: 2026-12-16
run: 20261216-200653-full
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-todo-trial-2026-12-16/prd.md
  - _bmad-output/planning-artifacts/prds/prd-todo-trial-2026-12-16/addendum.md
  - _bmad-output/planning-artifacts/ux-designs/ux-todo-trial-2026-12-16/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-todo-trial-2026-12-16/EXPERIENCE.md
  - _bmad-output/planning-artifacts/architecture/architecture-todo-trial-2026-12-16/ARCHITECTURE-SPINE.md
---

# Todo Trial - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for Todo Trial, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

The orchestrator-only architecture (`architecture-orchestrator-2026-11-16`) is not an input: it describes the factory, not the product. Requirement IDs (`FR-n.AC-m`, `NFR-n.AC-m`, `AD-n`, `UX-DRn`) are cited exactly as in the source documents, so each story's tests can name the IDs they cover (AD-10).

## Requirements Inventory

### Functional Requirements

FR1 (PRD FR-1): The user adds a task by typing a title and pressing Enter or activating Add; the title is trimmed and must be 1 to 200 characters, otherwise an error message is shown, announced, linked to the input, and nothing is added (FR-1.AC-1..AC-11).
FR2 (PRD FR-2): The list shows tasks in insertion order; each row shows title, done checkbox and delete button with accessible names containing the title; titles are plain text, long titles wrap; an empty list shows input, Add and "0 tasks left" only (FR-2.AC-1..AC-6).
FR3 (PRD FR-3): The user ticks or unticks a task (mouse or Space); done tasks are checked and struck through; position does not change; done state is exposed by the checked state (FR-3.AC-1..AC-5).
FR4 (PRD FR-4): The user deletes a task at once (no confirmation), by mouse or keyboard; focus moves to the input; deleting the last task leaves the empty state (FR-4.AC-1..AC-4).
FR5 (PRD FR-5): A visible counter reads "N tasks left" / "1 task left" / "0 tasks left" and updates on every change without reload (FR-5.AC-1..AC-5).
FR6 (PRD FR-6): The list persists in `localStorage` and survives reload; invalid, wrong-shape, missing or unavailable storage starts an empty list silently; failed writes are silent and the app keeps working in memory; tabs do not sync (FR-6.AC-1..AC-8).
FR7 (PRD FR-7): The README has a "Run it on your computer" section with exact commands, prerequisite, URL and example input; an automated test keeps it equal to what the e2e test uses, and the e2e test completes UJ-1..UJ-4 against it (FR-7.AC-1..AC-4).

### NonFunctional Requirements

NFR1 (PRD NFR-1): The UJ-1..UJ-4 e2e test passes in Chromium, Firefox and WebKit.
NFR2 (PRD NFR-2): WCAG 2.2 AA basics: labelled input, keyboard-only operation in visual order, visible focus ≥3:1, announced error, axe clean in empty / with-tasks / error states, AA contrast.
NFR3 (PRD NFR-3): The page is usable (input visible and focusable) within 1 second of navigation; the e2e test asserts it.
NFR4 (PRD NFR-4): No network calls at runtime: only the app's own origin; no external fonts, CDNs, analytics; no `fetch`/XHR/WebSocket/beacon in app code.
NFR5 (PRD NFR-5): Only the task list is stored, in `localStorage`; titles are never logged or sent; no cookies.
NFR6 (PRD NFR-6): Exact-pinned dependencies with a committed lockfile; runtime deps only React and React DOM; no HIGH/CRITICAL vulnerability findings in `web/`.
NFR7 (PRD NFR-7): Vitest + Testing Library cover every FR AC that does not need a real browser; one Playwright e2e covers UJ-1..UJ-4; build, lint and test commands run without a shell from the worktree root.

### Additional Requirements

From `ARCHITECTURE-SPINE.md` (Todo Trial) and ADRs 0026–0030:

- No starter template; Epic 1 Story 1 scaffolds `web/` by hand to the Structural Seed (Vite + React 19 + TypeScript strict, Node 24 in `engines` and `.nvmrc`).
- AD-1: layer directions `ui → state → domain`, `state → storage → domain`; `domain/` pure; only `storage/` names `localStorage`; enforced by ESLint import rules.
- AD-2: `useTasks()` called once in `App` owns `Task[]`; derived values (open count) computed on render.
- AD-3: every change goes through `applyAction(tasks, action)`; `useState(loadTasks)` lazy init; handler computes `next` from a ref, calls `saveTasks(next)`, then `setTasks(next)`; never save inside a state updater; hook API `{ tasks, add(raw): TitleResult, toggle(id), remove(id) }`.
- AD-4: storage key `todo-trial.tasks.v1`, value `JSON.stringify(Task[])`, `Task = { id: number; title: string; done: boolean }` exactly; `loadTasks()` returns `[]` on any defect and never throws; `saveTasks()` swallows every error.
- AD-5: new id = max id + 1 (or 1); toggle/remove by id; React key = id.
- AD-6: `validateTitle(raw)` returns `{ ok: true; title } | { ok: false; error: 'empty' | 'too-long' }`; length is `string.length`; all user-visible strings live in `domain/messages.ts` (`counterText`, `checkboxLabel`, `deleteLabel`, error messages).
- AD-7: titles only as React text or attribute values; ESLint bans `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`.
- AD-8: ESLint bans `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon` in `web/src/`; local files only in `index.html`/CSS; e2e fails on any foreign-origin request.
- AD-9: `dependencies` = `react`, `react-dom` only; exact versions; lockfile committed; installs with `npm ci`.
- AD-10: unit/component tests beside source as `*.test.ts(x)` in Vitest + jsdom, rendered in `<StrictMode>`; single e2e spec `web/e2e/journeys.spec.ts` in projects chromium, firefox, webkit; `web/e2e/run-config.ts` exports `readmeCommands`, `devCommand`, `appUrl`; `web/e2e/readme.test.ts` (node env) checks the README; axe tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`; test names contain AC ids.
- AD-11: Vite dev server on `127.0.0.1:5173`, `strictPort: true`; app URL `http://127.0.0.1:5173/` everywhere.
- AD-12: npm scripts `dev`, `build`, `typecheck`, `lint`, `format:check`, `test`, `test:e2e`; runnable from the repo root as `npm --prefix web run <script>`.
- AD-13: `App` owns the only `inputRef`; input `autoFocus`; focus stays in input after add/reject; `App` focuses the input after `remove`; toggle moves no focus; no other `.focus()` calls.
- Conventions: one component per file, PascalCase components; no global store/context/router; `console.*` banned in `src/`; one CSS file `web/src/ui/app.css` with DESIGN.md tokens as custom properties; Prettier defaults; ESLint flat config with typescript-eslint and react-hooks.
- Deferred (no story): deployment/infrastructure (ADR 0030); adding `npm --prefix web ci` and the AD-12 scripts to the `sdlc-commands` block and product jobs to `ci.needs` is an owner PR once `web/` is on `main` (T-8, ADR 0021).

### UX Design Requirements

UX-DR1: Design tokens from DESIGN.md (colors, typography, radii, spacing, focus indicator) as CSS custom properties in `web/src/ui/app.css`; system font stack only; light theme only.
UX-DR2: Page structure in DOM order: `main` landmark wrapping a card; `h1` "Todo Trial"; add form; always-present `role="alert"` error region; `ul` named "Tasks"; counter `p`. `index.html` has `lang="en"` and `<title>Todo Trial</title>`.
UX-DR3: Add form: real `<form>`, visible `<label for>` "New task" above a row with the input (grows) and the "Add" button (`button-primary`); submit handled in script without page reload; validation on submit only; Add never disabled; input has `autoFocus`, no `maxlength`.
UX-DR4: Error message: exact wording "Task title cannot be empty." / "Task title is too long (at most 200 characters)."; one message at a time; `error-message` styling directly below the form row; input border `{colors.error}`, `aria-invalid="true"`, `aria-describedby` while shown; cleared (and `aria-invalid` removed) on any input change or successful add; typed text kept on reject.
UX-DR5: Task row: native checkbox, then title as the checkbox's `<label>` (clicking the title toggles), then a `<button type="button">` showing "×" with `aria-hidden="true"` on the glyph and `aria-label` "Delete {title}"; checkbox name "Mark {title} as done" in both states; rows divided by 1 px `{colors.divider}`; title wraps with `overflow-wrap: anywhere`; done title `{colors.text-muted}` with line-through.
UX-DR6: Counter: plain `p` in `counter` style with the exact wording `0 tasks left` · `1 task left` · `N tasks left`; not a live region.
UX-DR7: Focus: visible `{components.focus-indicator}` (2 px solid focus ring, 2 px offset) on `:focus-visible` for every control; focus rules per EXPERIENCE.md Interaction Primitives (on load in input; stays after add, reject and toggle; moves to input after delete; never on `body`).
UX-DR8: Targets ≥ 44 px (`{spacing.target-min}`) for input, Add, checkbox hit area and delete button.
UX-DR9: Responsive: one fluid column max `{spacing.content-max}` (40rem) with `{spacing.4}` side padding; no horizontal scroll at 320 CSS px; works at 200% zoom at 1280 px; input shrinks before Add wraps.
UX-DR10: No motion, no hover-only controls, no icons beyond tick and "×", no shadows, no external assets.
UX-DR11: Key Flow 1 (first list) and Key Flow 2 (rejected add) behave exactly as written in EXPERIENCE.md Key Flows.

### FR Coverage Map

| Requirement | Epic | Stories |
| --- | --- | --- |
| FR-1 Add (happy path AC-1..AC-4, AC-7, AC-11) | Epic 1 | 1-2 |
| FR-1 Add (rejects AC-5, AC-6, AC-8..AC-10) | Epic 2 | 2-1 |
| FR-2 Show list (AC-1, AC-4..AC-6) | Epic 1 | 1-2 |
| FR-2 Show list (AC-2, AC-3 controls and names) | Epic 2 | 2-2, 2-3 |
| FR-2.AC-1 order after reload | Epic 3 | 3-2 |
| FR-3 Complete / reopen | Epic 2 | 2-2 |
| FR-4 Delete | Epic 2 | 2-3 |
| FR-5 Counter (AC-1..AC-3, AC-5 and AC-4 on add) | Epic 1 | 1-2 |
| FR-5.AC-4 on toggle / delete | Epic 2 | 2-2, 2-3 |
| FR-6 Persist | Epic 3 | 3-1, 3-2 |
| FR-7 README run section | Epic 1, Epic 4 | 1-3, 4-1 |
| NFR-1 Browsers | Epic 1, Epic 4 | 1-3, 4-1 |
| NFR-2 Accessibility | Epics 1, 2, 4 | 1-2, 2-1, 2-2, 2-3, 4-1 |
| NFR-3 Load time | Epic 4 | 4-1 |
| NFR-4 No network | Epic 1, Epic 4 | 1-1, 1-3, 4-1 |
| NFR-5 Data and privacy | Epic 1, Epic 3 | 1-1, 3-1 |
| NFR-6 Pinned dependencies | Epic 1 | 1-1 |
| NFR-7 Automated tests | all | every story; 4-1 for NFR-7.AC-2 |
| UX-DR1, UX-DR9, UX-DR10 | Epic 1 | 1-1, 1-2 |
| UX-DR2, UX-DR3, UX-DR6 | Epic 1 | 1-2 |
| UX-DR4 | Epic 2 | 2-1 |
| UX-DR5 | Epic 1, Epic 2 | 1-2, 2-2, 2-3 |
| UX-DR7, UX-DR8 | Epics 1, 2 | 1-1, 1-2, 2-2, 2-3 |
| UX-DR11 | Epic 4 | 4-1 |

## Epic List

1. **Epic 1: Walking skeleton — start the app and add a task.** The owner starts the app from the README and the user can add tasks and see them listed with a counter. FRs: FR-1 (happy path), FR-2, FR-5, FR-7 (README contract); NFR-4, NFR-6, NFR-7 groundwork.
2. **Epic 2: Manage the list.** The user gets clear feedback on bad titles, can tick tasks off and delete them, all by keyboard too. FRs: FR-1 (rejects), FR-2 (row controls), FR-3, FR-4, FR-5 (updates).
3. **Epic 3: Keep the list.** The list survives a reload and never breaks on bad or missing storage. FRs: FR-6, FR-2.AC-1 after reload.
4. **Epic 4: Prove it works everywhere.** One end-to-end journey proves UJ-1..UJ-4 in three browsers, with accessibility, load-time and no-network checks, against the README's commands. FR-7, NFR-1..NFR-4, NFR-7.AC-2.

Parallelism notes for Zamolxe (Orchestrator): after 1-1, stories 1-2 and 1-3 touch disjoint paths and can run in parallel. After 1-2, 2-1 and 3-1 can run in parallel with 2-2. Stories 2-1, 2-2 and 2-3 share `web/src/ui/` and `web/src/domain/` files, so their `touches` overlap and they serialize.

## Epic 1: Walking skeleton — start the app and add a task

Goal: a fresh clone can be started with the README commands, the page loads with no outbound requests, and the user can add tasks, see them in order and see how many are left. Everything later builds on this skeleton, its tooling and its test harness.

### Story 1.1: Scaffold the web app and its tooling

As the owner running the trial,
I want a `web/` React + TypeScript + Vite app with pinned dependencies, lint rules and test runners in place,
So that every later story builds, lints and tests the same way, and the architecture's bans are enforced from the first commit.

```yaml
key: 1-1-scaffold-web-app
title: Scaffold the web app and its tooling
depends_on: []
touches:
  - web/package.json
  - web/package-lock.json
  - web/.nvmrc
  - web/index.html
  - web/vite.config.ts
  - web/tsconfig.json
  - web/eslint.config.js
  - web/.prettierrc
  - web/.gitignore
  - web/src/main.tsx
  - web/src/ui/App.tsx
  - web/src/ui/App.test.tsx
  - web/src/ui/app.css
  - web/src/test/
sources: []
```

**Acceptance Criteria:**

**AC-1 (AD-9, NFR-6.AC-1, NFR-6.AC-2)**
**Given** `web/package.json`
**When** it is read
**Then** `dependencies` holds exactly `react` and `react-dom` (19.x), every version in `dependencies` and `devDependencies` is exact (no `^`, `~` or ranges), `engines.node` is 24, `web/.nvmrc` holds `24`, and `web/package-lock.json` is committed
**And** the dev dependencies are those in the architecture Stack table (TypeScript, Vite, @vitejs/plugin-react, Vitest, jsdom, Testing Library react/user-event/jest-dom, @playwright/test, @axe-core/playwright, ESLint, typescript-eslint, eslint-plugin-react-hooks, Prettier) and nothing else, each justified by that table; a Vitest test fails if any version is not exact or a runtime dependency other than React and React DOM is added.

**AC-2 (AD-12, NFR-7.AC-3)**
**Given** a fresh clone with Node 24
**When** `npm --prefix web ci` and then `npm --prefix web run build`, `typecheck`, `lint`, `format:check` and `test` run from the repository root without a shell
**Then** each exits 0
**And** the scripts `dev`, `build`, `typecheck`, `lint`, `format:check`, `test` (Vitest, run once) and `test:e2e` (Playwright) exist in `web/package.json`.

**AC-3 (AD-11, S-13)**
**Given** `web/vite.config.ts`
**Then** it sets `server.host: '127.0.0.1'`, `server.port: 5173`, `server.strictPort: true`, and configures Vitest with `environment: 'jsdom'` and `include` = `src/**/*.test.{ts,tsx}` plus `e2e/readme.test.ts`, never loading `*.spec.ts`.

**AC-4 (AD-1, AD-7, AD-8, conventions; NFR-4.AC-3, NFR-5.AC-2)**
**Given** `web/eslint.config.js` (flat config with typescript-eslint and react-hooks)
**When** a file in `web/src/` uses `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`, `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `console.*`, `document.cookie`, or names `localStorage` outside `web/src/storage/`
**Then** `npm --prefix web run lint` fails
**And** an import that breaks the AD-1 layer directions (for example `domain/` importing React or `ui/`, `ui/` importing `storage/`) fails lint.

**AC-5 (UX-DR2, NFR-4.AC-2)**
**Given** `web/index.html`
**Then** it has `lang="en"`, `<title>Todo Trial</title>`, and references only local files (no CDN scripts, styles or web fonts)
**And** `main.tsx` mounts `<App />` inside `<StrictMode>`.

**AC-6 (UX-DR1, UX-DR7, UX-DR10)**
**Given** the app is opened
**Then** `App` renders a `main` landmark containing a card with the `h1` "Todo Trial"
**And** `web/src/ui/app.css` defines every DESIGN.md color, typography, radius and spacing token as a CSS custom property, uses the system font stack, styles page and card per `{components.page-container}` and `{components.card}`, and gives every focusable control the `{components.focus-indicator}` outline on `:focus-visible`.

**AC-7 (AD-10, T-1)**
**Given** `web/src/ui/App.test.tsx`
**When** `npm --prefix web run test` runs
**Then** a test rendering `<App />` inside `<StrictMode>` finds the heading "Todo Trial" by role and passes
**And** Testing Library's jest-dom matchers are set up once for all tests (setup file under `web/src/test/`).

### Story 1.2: Add a task and see it in the list with a counter

As a user,
I want to type a task and press Enter or Add and see it at the bottom of the list, with a count of open tasks,
So that I can start a list straight away.

```yaml
key: 1-2-add-and-list-tasks
title: Add a task and see it in the list with a counter
depends_on:
  - 1-1-scaffold-web-app
touches:
  - web/src/domain/
  - web/src/state/
  - web/src/ui/App.tsx
  - web/src/ui/App.test.tsx
  - web/src/ui/AddForm.tsx
  - web/src/ui/AddForm.test.tsx
  - web/src/ui/TaskList.tsx
  - web/src/ui/TaskList.test.tsx
  - web/src/ui/TaskRow.tsx
  - web/src/ui/TaskRow.test.tsx
  - web/src/ui/Counter.tsx
  - web/src/ui/Counter.test.tsx
  - web/src/ui/app.css
sources: []
```

**Acceptance Criteria:**

**AC-1 (AD-4, AD-5, AD-6; domain)**
**Given** `web/src/domain/`
**Then** it exports `Task = { id: number; title: string; done: boolean }`, `validateTitle(raw)` returning `{ ok: true; title } | { ok: false; error: 'empty' | 'too-long' }` (trim, then length 0 → `empty`, `string.length` > 200 → `too-long`), `applyAction(tasks, action)` handling `{ type: 'add', title }` (appends an open task with id = max id + 1, or 1 for an empty list), and `messages.ts` with `counterText(openCount)` and both error messages in EXPERIENCE.md wording
**And** unit tests cover trim, exactly 200 and 201 characters, empty and whitespace-only input, the id rule, and that `domain/` imports nothing outside itself.

**AC-2 (AD-2, AD-3)**
**Given** `useTasks()` in `web/src/state/useTasks.ts`, called once in `App`
**Then** it owns `Task[]` (initially `[]` in this story), mirrors it in a ref, and exposes `add(raw): TitleResult` that calls `validateTitle` and applies the `add` action only when `ok: true`, never inside a state-updater function.

**AC-3 (FR-1.AC-1, FR-1.AC-2, UX-DR3)**
**Given** the input holds "Buy milk"
**When** the user presses Enter in the input, or clicks Add, or presses Enter/Space with focus on Add
**Then** a task titled "Buy milk" appears as the last item of the list, open, and the page does not reload.

**AC-4 (FR-1.AC-3, FR-1.AC-4, FR-1.AC-11)**
**Given** the input holds "  Buy milk  ", or a title of exactly 200 characters after trimming, or a title already in the list
**When** the user adds it
**Then** the task is added with the trimmed title, the full 200-character title, or as a second separate task respectively.

**AC-5 (FR-1.AC-7, AD-13, UX-DR7)**
**Given** the page has just loaded
**Then** focus is in the "New task" input (React `autoFocus`, `inputRef` created in `App` and passed to `AddForm`)
**And** after a successful add the input is cleared and keeps focus.

**AC-6 (FR-2.AC-1, FR-2.AC-4, AD-7)**
**Given** tasks A, B and C are added in that order
**Then** the list (`ul` with accessible name "Tasks") shows A, B, C top to bottom, each `li` keyed by task id
**And** a title such as `<img src=x onerror=alert(1)>` or `<b>x</b>` is shown as plain text exactly as typed.

**AC-7 (FR-2.AC-5, FR-2.AC-6, UX-DR5, UX-DR9)**
**Given** the list is empty
**Then** the page shows the heading, the label "New task", the input, the Add button, an empty `ul`, and "0 tasks left", with no empty-state message
**And** a 200-character title with no spaces wraps inside the row (`overflow-wrap: anywhere`), and at 320 CSS px width the page has no horizontal scroll (rows styled per `{components.task-row}`).

**AC-8 (FR-5.AC-1..AC-3, FR-5.AC-5, UX-DR6)**
**Given** `counterText`
**Then** it returns "0 tasks left", "1 task left" and "N tasks left" for 0, 1 and N (N ≥ 2)
**And** the `Counter` component shows it as plain text in a `p` that is not a live region, computed from the list on render (AD-2), and it updates on every add without a reload (FR-5.AC-4).

**AC-9 (NFR-2.AC-1, UX-DR3, UX-DR8)**
**Given** the add form
**Then** it is a real `<form>` with a visible `<label for>` "New task" bound to the input, the input has no `maxlength`, Add is a `button-primary` that is never disabled, and input and Add are at least 44 px high
**And** component tests find the input by label "New task" and the button by role and name "Add", and name the AC ids they cover.

### Story 1.3: "Run it on your computer" README section and end-to-end harness

As the owner running the trial,
I want the README to tell me exactly how to start the app, with a test that proves those commands are the ones the end-to-end test uses,
So that I can start the app from a fresh clone and trust the instructions.

```yaml
key: 1-3-readme-run-section-and-e2e-harness
title: README run section and end-to-end harness
depends_on:
  - 1-1-scaffold-web-app
touches:
  - README.md
  - web/playwright.config.ts
  - web/e2e/run-config.ts
  - web/e2e/readme.test.ts
  - web/e2e/journeys.spec.ts
sources: []
```

**Acceptance Criteria:**

**AC-1 (FR-7.AC-1)**
**Given** the repository `README.md`
**Then** it has a section titled "Run it on your computer" listing the prerequisite (Node 24 and npm), one shell code block with exactly the lines `cd web`, `npm ci`, `npm run dev` in that order, the URL `http://127.0.0.1:5173/`, and example input ("Add 'Buy milk', tick it, reload").

**AC-2 (AD-10, AD-11)**
**Given** `web/e2e/run-config.ts`
**Then** it exports `readmeCommands` (`['cd web', 'npm ci', 'npm run dev']`), `devCommand` (`npm run dev`) and `appUrl` (`http://127.0.0.1:5173/`)
**And** `web/playwright.config.ts` uses `testDir: './e2e'`, `testMatch: '**/*.spec.ts'`, projects `chromium`, `firefox` and `webkit`, `webServer.command` = `devCommand` with `cwd` = `web/`, `webServer.url` and `use.baseURL` = `appUrl`, and `reuseExistingServer: false`.

**AC-3 (FR-7.AC-2, FR-7.AC-4)**
**Given** `web/e2e/readme.test.ts` (with the `// @vitest-environment node` comment), run by `npm --prefix web run test`
**When** the README section's code-block lines differ from `readmeCommands`, or the section does not contain `appUrl`, or the section is missing
**Then** the test fails, and it passes against the README written in AC-1
**And** its test names contain `FR-7.AC-2`.

**AC-4 (FR-7.AC-3, NFR-1.AC-1, NFR-4.AC-1)**
**Given** `web/e2e/journeys.spec.ts`, run by `npm --prefix web run test:e2e`
**When** Playwright starts the app with `devCommand` and opens `appUrl` in chromium, firefox and webkit
**Then** the heading "Todo Trial" is visible, and a failure to start or load fails the test
**And** a request guard registered before navigation fails the test on any request whose origin is not `appUrl`'s (the Vite HMR WebSocket on the same host and port is allowed).

**AC-5 (NFR-2.AC-5)**
**Given** the page as loaded in AC-4
**When** `@axe-core/playwright` runs with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`
**Then** it reports no violations.

## Epic 2: Manage the list

Goal: the user gets clear, accessible feedback when a title is rejected, can tick tasks off and untick them, and can delete tasks, all with mouse or keyboard alone, with the counter always right.

### Story 2.1: Reject empty and too-long titles with an accessible error

As a user,
I want to be told plainly when a task title is empty or too long, without losing what I typed,
So that I can fix it and add the task.

```yaml
key: 2-1-reject-invalid-titles
title: Reject empty and too-long titles with an accessible error
depends_on:
  - 1-2-add-and-list-tasks
touches:
  - web/src/ui/AddForm.tsx
  - web/src/ui/AddForm.test.tsx
  - web/src/ui/app.css
sources: []
```

**Acceptance Criteria:**

**AC-1 (FR-1.AC-6, UX-DR4)**
**Given** the input is empty or holds only whitespace
**When** the user presses Enter or activates Add
**Then** no task is added and the error region shows "Task title cannot be empty."

**AC-2 (FR-1.AC-5, UX-DR4)**
**Given** the input holds a title of 201 characters after trimming
**When** the user adds it
**Then** no task is added and the error region shows "Task title is too long (at most 200 characters)."

**AC-3 (FR-1.AC-8, AD-13)**
**Given** an add is rejected
**Then** the input keeps the text the user typed and keeps focus.

**AC-4 (FR-1.AC-9, UX-DR4)**
**Given** an error message is shown
**When** the user changes the input text, or a task is added successfully
**Then** the error message disappears and `aria-invalid` is removed from the input
**And** a newer rejection replaces the previous message (one message at a time).

**AC-5 (FR-1.AC-10, NFR-2.AC-4, UX-DR2)**
**Given** the page has loaded
**Then** an element with `role="alert"` exists below the form row from page load, empty
**And** when an add is rejected the message text is inserted into it, the input gets `aria-invalid="true"` and `aria-describedby` pointing at it, and the input border uses `{colors.error}`; the message uses `{components.error-message}` styling.

**AC-6 (AD-6)**
**Given** the `AddForm` component
**Then** the error text comes from `domain/messages.ts` keyed by the `error` of the `TitleResult` that `add` returns, and is held in `AddForm` local state
**And** component tests name the AC ids they cover (FR-1.AC-5, AC-6, AC-8, AC-9, AC-10).

### Story 2.2: Complete and reopen a task

As a user,
I want to tick a task off and untick it again,
So that I can see what is done and what is left.

```yaml
key: 2-2-complete-and-reopen-task
title: Complete and reopen a task
depends_on:
  - 1-2-add-and-list-tasks
touches:
  - web/src/domain/tasks.ts
  - web/src/domain/tasks.test.ts
  - web/src/domain/messages.ts
  - web/src/domain/messages.test.ts
  - web/src/state/useTasks.ts
  - web/src/state/useTasks.test.tsx
  - web/src/ui/App.tsx
  - web/src/ui/TaskList.tsx
  - web/src/ui/TaskRow.tsx
  - web/src/ui/TaskRow.test.tsx
  - web/src/ui/app.css
sources: []
```

**Acceptance Criteria:**

**AC-1 (AD-3, AD-5)**
**Given** `applyAction` and `useTasks`
**Then** `{ type: 'toggle', id }` flips `done` of the task with that id and leaves every other task and the order unchanged, and `useTasks` exposes `toggle(id)` through the same ref-based handler path as `add`.

**AC-2 (FR-3.AC-1, FR-3.AC-2, FR-3.AC-5, UX-DR5)**
**Given** an open task
**When** the user ticks its checkbox (or clicks its title, which is the checkbox's `<label>`)
**Then** the checkbox is checked and the title is struck through in `{colors.text-muted}`
**And** unticking makes it open again (unchecked, not struck through), and the done state is exposed by the checkbox's checked state.

**AC-3 (FR-3.AC-3, NFR-2.AC-2, UX-DR7)**
**Given** keyboard focus is on a task's checkbox
**When** the user presses Space
**Then** the task toggles and focus stays on the same checkbox.

**AC-4 (FR-3.AC-4)**
**Given** tasks A, B, C
**When** B is toggled
**Then** the list still shows A, B, C in that order.

**AC-5 (FR-2.AC-3, AD-6)**
**Given** a task titled "Buy milk"
**Then** its checkbox's accessible name is "Mark Buy milk as done" in both states, from `checkboxLabel(title)` in `domain/messages.ts`.

**AC-6 (FR-5.AC-1, FR-5.AC-4)**
**Given** 3 tasks
**When** the user ticks one
**Then** the counter reads "2 tasks left" without a reload, and unticking it shows "3 tasks left".

**AC-7 (UX-DR8)**
**Given** a task row
**Then** the checkbox's clickable area is at least 44 px, and the checkbox uses `{colors.primary}` when checked.

### Story 2.3: Delete a task

As a user,
I want to delete a task with one click or key press,
So that the list only holds what I still care about.

```yaml
key: 2-3-delete-task
title: Delete a task
depends_on:
  - 1-2-add-and-list-tasks
  - 2-2-complete-and-reopen-task
touches:
  - web/src/domain/tasks.ts
  - web/src/domain/tasks.test.ts
  - web/src/domain/messages.ts
  - web/src/domain/messages.test.ts
  - web/src/state/useTasks.ts
  - web/src/state/useTasks.test.tsx
  - web/src/ui/App.tsx
  - web/src/ui/App.test.tsx
  - web/src/ui/TaskList.tsx
  - web/src/ui/TaskRow.tsx
  - web/src/ui/TaskRow.test.tsx
  - web/src/ui/app.css
sources: []
```

**Acceptance Criteria:**

**AC-1 (AD-3, AD-5)**
**Given** `applyAction` and `useTasks`
**Then** `{ type: 'remove', id }` removes only the task with that id and keeps the order of the rest, and `useTasks` exposes `remove(id)` through the same ref-based handler path as `add` and `toggle`.

**AC-2 (FR-4.AC-1, FR-2.AC-2)**
**Given** tasks A, B and C
**When** the user clicks B's delete button
**Then** B is removed at once (no confirmation, no undo) and the list shows A, C in that order
**And** every row shows checkbox, title and delete button, in that order.

**AC-3 (FR-4.AC-2, FR-4.AC-3, AD-13, UX-DR7)**
**Given** keyboard focus is on a task's delete button
**When** the user presses Enter or Space
**Then** the task is deleted and focus moves to the "New task" input (`App` calls `inputRef.current?.focus()` in the remove handler; the same applies to a mouse delete), never to `body`.

**AC-4 (FR-4.AC-4, FR-5.AC-3, FR-5.AC-4)**
**Given** one open task
**When** it is deleted
**Then** the list is empty as in FR-2.AC-6 and the counter reads "0 tasks left" without a reload.

**AC-5 (FR-2.AC-3, UX-DR5, AD-6)**
**Given** a task titled "Buy milk"
**Then** its delete button is a `<button type="button">` showing "×" with `aria-hidden="true"` on the glyph and accessible name "Delete Buy milk" from `deleteLabel(title)`.

**AC-6 (UX-DR8, UX-DR10, NFR-2.AC-2)**
**Given** a task row
**Then** the delete button is always visible (not hover-only), is at least 44 × 44 px, uses `{components.button-delete}` styling with the glyph turning `{colors.error}` on hover
**And** Tab order is input → Add → each row's checkbox → that row's delete → next row.

## Epic 3: Keep the list

Goal: the list survives a reload exactly as it was, and the app never breaks or shows an error because of missing, corrupt or unavailable storage.

### Story 3.1: Task storage adapter

As a user,
I want my list to be stored in my browser in a way that never crashes the app,
So that my tasks can be kept safely and bad data never locks me out.

```yaml
key: 3-1-task-storage-adapter
title: Task storage adapter
depends_on:
  - 1-2-add-and-list-tasks
touches:
  - web/src/storage/
sources: []
```

**Acceptance Criteria:**

**AC-1 (AD-4, NFR-5.AC-1)**
**Given** `saveTasks(tasks)` in `web/src/storage/taskStorage.ts`
**When** it is called
**Then** it writes `JSON.stringify(tasks)` under the key `todo-trial.tasks.v1` and nowhere else (no other keys, no cookies).

**AC-2 (FR-6.AC-7, FR-6.AC-3)**
**Given** nothing is stored, or the stored value is not valid JSON
**When** `loadTasks()` is called
**Then** it returns `[]` and does not throw.

**AC-3 (FR-6.AC-4, AD-4, AD-6)**
**Given** the stored value is valid JSON of the wrong shape: not an array; an item that is not an object with exactly `id`, `title` and `done`; an `id` that is not a positive safe integer or is duplicated; a `title` that is not a string, is not equal to its own trim, or fails `validateTitle`; or a `done` that is not a boolean
**When** `loadTasks()` is called
**Then** it returns `[]` (the whole list is discarded, not repaired).

**AC-4 (FR-6.AC-5)**
**Given** accessing `localStorage` throws
**When** `loadTasks()` is called
**Then** it returns `[]` and does not throw.

**AC-5 (FR-6.AC-6)**
**Given** `localStorage.setItem` throws (quota exceeded or storage disabled)
**When** `saveTasks(tasks)` is called
**Then** it returns without throwing and logs nothing.

**AC-6 (AD-1)**
**Given** a valid stored list in display order
**When** `loadTasks()` is called
**Then** it returns the same tasks in the same order
**And** `web/src/storage/` imports only from `domain/`, and unit tests name the AC ids they cover.

### Story 3.2: Persist the list across reloads

As a user,
I want the list to be exactly as I left it when I reload the page,
So that I can come back to my tasks without an account or a server.

```yaml
key: 3-2-persist-list-across-reloads
title: Persist the list across reloads
depends_on:
  - 2-2-complete-and-reopen-task
  - 2-3-delete-task
  - 3-1-task-storage-adapter
touches:
  - web/src/state/useTasks.ts
  - web/src/state/useTasks.test.tsx
  - web/src/ui/App.test.tsx
sources: []
```

**Acceptance Criteria:**

**AC-1 (AD-3)**
**Given** `useTasks`
**Then** its initial state is `useState(loadTasks)` (lazy, synchronous, before first paint), and no effect reads or writes storage
**And** each handler computes `next = applyAction(ref.current, action)`, sets `ref.current = next`, calls `saveTasks(next)`, then calls `setTasks(next)` unconditionally; `saveTasks` is never called inside a state-updater function.

**AC-2 (FR-6.AC-1, FR-2.AC-1)**
**Given** the user has added, ticked and deleted tasks
**When** the app is unmounted and mounted again (a reload) in a component test
**Then** the list shows the same tasks with the same titles, states and order, and the counter matches.

**AC-3 (FR-6.AC-2)**
**Given** any add, toggle or delete
**Then** the stored value under `todo-trial.tasks.v1` reflects the change synchronously, before the handler returns (verified in a test rendered inside `<StrictMode>`, with exactly one write per change).

**AC-4 (FR-6.AC-5, FR-6.AC-6)**
**Given** `localStorage` access throws on read, or `setItem` throws on write
**When** the user adds, toggles and deletes tasks
**Then** the changes are shown, the counter is right, the app does not crash and shows no message.

**AC-5 (FR-6.AC-3, FR-6.AC-4)**
**Given** the stored value is invalid JSON or of the wrong shape
**When** the app loads
**Then** it shows an empty list with "0 tasks left", no error message, and adding a task works and overwrites the stored value.

**AC-6 (FR-6.AC-8)**
**Given** the app is open in two tabs
**Then** no `storage` event listener exists; each tab works on its own copy and the last write wins (documented in a test comment; no sync code).

## Epic 4: Prove it works everywhere

Goal: one end-to-end journey, started with the README's own commands, proves the whole product in Chromium, Firefox and WebKit, together with the accessibility, load-time and no-network requirements.

### Story 4.1: End-to-end journey UJ-1 to UJ-4 in three browsers

As the owner running the trial,
I want one end-to-end test that adds, completes, deletes and reloads in every target browser, with accessibility, load-time and network checks,
So that I know the product meets the spec without checking by hand.

```yaml
key: 4-1-e2e-user-journeys
title: End-to-end journey UJ-1 to UJ-4 in three browsers
depends_on:
  - 1-3-readme-run-section-and-e2e-harness
  - 2-1-reject-invalid-titles
  - 2-3-delete-task
  - 3-2-persist-list-across-reloads
touches:
  - web/e2e/journeys.spec.ts
sources: []
```

**Acceptance Criteria:**

**AC-1 (NFR-7.AC-2, FR-7.AC-3, UX-DR11 Flow 1)**
**Given** Playwright starts the app with `devCommand` and opens `appUrl`
**When** the test runs Key Flow 1 in sequence: add "Buy milk" with Enter, add "Call Ana" with the Add button, tick "Buy milk", delete "Call Ana", reload
**Then** after each step the list, strike-through, focus and counter ("1 task left", "2 tasks left", "1 task left", "1 task left") are as EXPERIENCE.md Flow 1 states, and after the reload "Buy milk" is still there, still ticked, with "1 task left".

**AC-2 (UX-DR11 Flow 2, FR-1.AC-5, FR-1.AC-6, FR-1.AC-9)**
**Given** the app is open
**When** the test runs Key Flow 2: Enter on an empty input, type a character, fill a 201-character title and press Enter, delete one character and press Enter
**Then** the empty error appears, then disappears, the too-long error appears with the text kept, and finally the task is added, the error is gone and the input is empty.

**AC-3 (NFR-1.AC-1)**
**Given** the Playwright projects `chromium`, `firefox` and `webkit`
**When** `npm --prefix web run test:e2e` runs
**Then** AC-1 and AC-2 pass in all three.

**AC-4 (NFR-2.AC-2, NFR-2.AC-5)**
**Given** the page with an empty list, with tasks (open and done), and with the error shown
**When** `@axe-core/playwright` runs with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` in each state
**Then** it reports no violations
**And** a keyboard-only pass (Tab, Enter, Space) adds, toggles and deletes a task in the visual order of NFR-2.AC-2.

**AC-5 (NFR-3.AC-1)**
**Given** one warm-up navigation has been made
**When** the test navigates to `appUrl` again
**Then** the "New task" input is visible and focused within 1000 ms of `page.goto`.

**AC-6 (NFR-4.AC-1, NFR-5.AC-3)**
**Given** the request guard from story 1-3 is active for the whole journey
**Then** no request goes to any origin other than `appUrl`'s (Vite HMR WebSocket on the same host and port allowed), and `context.cookies()` is empty at the end.

**AC-7 (AD-10, FR-7.AC-4)**
**Given** the e2e spec
**Then** each test name contains the AC ids it covers, the spec uses `appUrl` from `run-config.ts` only (no hard-coded URL), and `readme.test.ts` from story 1-3 still passes.
