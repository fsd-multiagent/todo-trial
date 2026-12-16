---
title: "PRD: Todo Trial"
status: final
created: 2026-12-16
updated: 2026-12-16
author: Onofrei (PM)
sources:
  - docs/initial-spec.md (v1, 2026-12-16)
  - _bmad-output/planning-artifacts/briefs/brief-todo-trial-2026-12-16/brief.md
  - _bmad-output/planning-artifacts/briefs/brief-todo-trial-2026-12-16/addendum.md
---

# PRD: Todo Trial

## 0. Document Purpose

This PRD turns the Todo Trial spec and product brief into testable requirements for Safta (UX
Designer), Loredan (Architect), Veronel (Security & Compliance) and the epics and stories. Every
functional requirement (FR) and non-functional requirement (NFR) has acceptance criteria with stable
IDs (`FR-<n>.AC-<m>`, `NFR-<n>.AC-<m>`). Technology choices are fixed by the spec (section 10) and
recorded in `addendum.md`, not here. When a product question is ambiguous, this PRD picks the
simplest option that meets the spec and tags it `[ASSUMPTION]` (listed in section 9).

## 1. Vision

A one-page to-do list in the browser: type a task, tick it off, delete it, and find the list
unchanged after a reload. No account, no server, no network traffic. The product stops at v1. Its
real purpose is to trial the agent team end to end, so every requirement must be checkable by a
test or in a browser.

## 2. Target User

One person, on their own computer and browser, who wants a quick list without setting anything up.
The second stakeholder is the owner running the trial, who must be able to start the app from the
README and see it work.

### 2.1 Non-Users (v1)

People who want to share lists, sync between devices, or plan with dates and priorities.

### 2.2 Key User Journeys

| ID | Journey | Covered by |
| --- | --- | --- |
| UJ-1 Add | The user types a task and presses Enter or the Add button; it appears at the bottom of the list. | FR-1, FR-2, FR-5 |
| UJ-2 Complete | The user ticks a task; it shows as done (struck through). Unticking makes it open again. | FR-3, FR-5 |
| UJ-3 Delete | The user deletes a task; it disappears. | FR-4, FR-5 |
| UJ-4 Keep | The user reloads the page; the list is unchanged. | FR-6 |

## 3. Glossary

- **Task:** an item in the list, with a title and a state (open or done).
- **Title:** the text the user typed, after trimming leading and trailing whitespace.
- **Open / done:** the two states of a task. A new task is open.
- **Stored list:** the copy of the list kept in the browser's `localStorage`.

## 4. Features

### 4.1 Add tasks

#### FR-1: Add a task (spec F-1, UJ-1)

The user adds a task by typing a title and pressing Enter or the Add button. The title is trimmed
and must be 1 to 200 characters; otherwise an error message is shown and nothing is added.

- **FR-1.AC-1** Given the input holds "Buy milk", when the user presses Enter in the input, then a
  task titled "Buy milk" appears as the last item of the list, open.
- **FR-1.AC-2** Given the input holds "Buy milk", when the user activates the Add button (click, or
  Enter/Space with keyboard focus on it), then a task titled "Buy milk" appears as the last item of
  the list, open.
- **FR-1.AC-3** Given the input holds "  Buy milk  ", when the user adds it, then the task's title
  is "Buy milk" (leading and trailing whitespace removed).
- **FR-1.AC-4** Given the input holds a title that is exactly 200 characters after trimming, when
  the user adds it, then the task is added with the full 200-character title.
- **FR-1.AC-5** Given the input holds a title that is 201 characters after trimming, when the user
  adds it, then no task is added and an error message says the title is too long (at most 200
  characters).
- **FR-1.AC-6** Given the input is empty or holds only whitespace, when the user adds it, then no
  task is added and an error message says the title cannot be empty.
- **FR-1.AC-7** Given a task was added successfully, then the input is cleared and keeps keyboard
  focus, so the user can type the next task at once. [ASSUMPTION]
- **FR-1.AC-8** Given an add is rejected, then the input keeps the text the user typed, so it can be
  corrected. [ASSUMPTION]
- **FR-1.AC-9** Given an error message is shown, when the user changes the input text or a task is
  added successfully, then the error message disappears. [ASSUMPTION]
- **FR-1.AC-10** Given an add is rejected, then the error message is in a live region
  (`role="alert"` or `aria-live`) and a screen reader announces it, and the input is linked to the
  message (for example `aria-describedby`, `aria-invalid="true"`). (See NFR-2.)
- **FR-1.AC-11** Given two tasks are added with the same title, then both are kept as separate
  tasks. [ASSUMPTION]

### 4.2 See and manage the list

#### FR-2: Show the list (spec F-2)

- **FR-2.AC-1** Given tasks A, B and C were added in that order, then the list shows A, B, C from
  top to bottom, also after a reload.
- **FR-2.AC-2** Given a task is in the list, then its row shows its title, a done checkbox and a
  delete button.
- **FR-2.AC-3** Given a task titled "Buy milk", then the checkbox's accessible name and the delete
  button's accessible name include "Buy milk" (for example "Mark Buy milk as done", "Delete Buy
  milk").
- **FR-2.AC-4** Given a title contains markup such as `<b>x</b>` or `<img src=x onerror=alert(1)>`,
  then it is shown as plain text exactly as typed and no markup is interpreted or script run.
- **FR-2.AC-5** Given a 200-character title with no spaces, then the row stays inside the page width
  (the title wraps) and the checkbox and delete button stay visible.
- **FR-2.AC-6** Given the list is empty, then the page shows the input, the Add button and the
  counter ("0 tasks left"), and no task rows. [ASSUMPTION: no separate empty-state message]

#### FR-3: Complete and reopen a task (spec F-3, UJ-2)

- **FR-3.AC-1** Given an open task, when the user ticks its checkbox, then the task is done: the
  checkbox is checked and the title is shown struck through.
- **FR-3.AC-2** Given a done task, when the user unticks its checkbox, then the task is open again:
  the checkbox is unchecked and the title is not struck through.
- **FR-3.AC-3** Given keyboard focus is on a task's checkbox, when the user presses Space, then the
  task toggles as in FR-3.AC-1 and FR-3.AC-2.
- **FR-3.AC-4** Given a task is toggled, then its position in the list does not change.
- **FR-3.AC-5** Given a task is done, then the done state is exposed to assistive technology by the
  checkbox's checked state, not only by the strike-through.

#### FR-4: Delete a task (spec F-4, UJ-3)

- **FR-4.AC-1** Given tasks A, B and C, when the user activates B's delete button, then B is removed
  at once (no confirmation) and the list shows A, C in that order. [ASSUMPTION: no confirmation or
  undo]
- **FR-4.AC-2** Given keyboard focus is on a task's delete button, when the user presses Enter or
  Space, then the task is deleted.
- **FR-4.AC-3** Given a task is deleted with the keyboard, then focus moves to the input, so focus
  is never lost to the page body. [ASSUMPTION]
- **FR-4.AC-4** Given the last task is deleted, then the list is empty as in FR-2.AC-6.

#### FR-5: Count open tasks (spec F-5)

- **FR-5.AC-1** Given 2 open tasks and 1 done task, then the counter reads "2 tasks left".
- **FR-5.AC-2** Given exactly 1 open task, then the counter reads "1 task left" (singular).
- **FR-5.AC-3** Given no open tasks (empty list or all done), then the counter reads "0 tasks left".
- **FR-5.AC-4** Given the user adds, toggles or deletes a task, then the counter shows the new
  number without a reload.
- **FR-5.AC-5** Given the counter changes, then screen readers can read it (it is visible text;
  announcing every change is not required). [ASSUMPTION]

### 4.3 Keep the list

#### FR-6: Persist in `localStorage` (spec F-6, UJ-4)

- **FR-6.AC-1** Given the user has added, ticked and deleted tasks, when the page is reloaded, then
  the list shows the same tasks with the same titles, states and order.
- **FR-6.AC-2** Given any change (add, toggle, delete), then the stored list is updated before the
  next user action, so closing the tab right after a change loses nothing.
- **FR-6.AC-3** Given the stored value is not valid JSON, when the page loads, then the app shows an
  empty list, works normally, and shows no error to the user.
- **FR-6.AC-4** Given the stored value is valid JSON of the wrong shape (for example not an array, a
  task without a string title, or a state that is not open/done), when the page loads, then the app
  starts with an empty list and works normally. [ASSUMPTION: the whole stored list is discarded, not
  repaired item by item]
- **FR-6.AC-5** Given `localStorage` is unavailable (access throws, for example storage disabled),
  when the page loads, then the app starts with an empty list and add, toggle, delete and the
  counter work in memory for the session.
- **FR-6.AC-6** Given a write to `localStorage` fails (for example quota exceeded or storage
  disabled), when the user changes the list, then the change is shown, the app does not crash and
  keeps working in memory for the session. [ASSUMPTION: no message to the user]
- **FR-6.AC-7** Given nothing is stored yet (first visit), when the page loads, then the list is
  empty.
- **FR-6.AC-8** Given the app is open in two tabs, then each tab works on its own copy and the last
  write wins; there is no sync between tabs. [ASSUMPTION]

### 4.4 Run it locally

#### FR-7: "Run it on your computer" in the README (spec F-RUN)

- **FR-7.AC-1** Given the repository README, then it has a section titled "Run it on your computer"
  that lists the exact commands to install and start the app from a fresh clone (for example
  `cd web`, `npm ci`, `npm run dev`), the prerequisite (Node 24 and npm), the URL to open, and
  example input (for example "Add 'Buy milk', tick it, reload").
- **FR-7.AC-2** Given the README section, then an automated test extracts its commands and URL and
  fails if they differ from the commands and URL the end-to-end test uses to start and open the app.
- **FR-7.AC-3** Given the end-to-end test starts the app with those commands, then it opens the
  README's URL and completes UJ-1 to UJ-4 against it; a failure to start or load fails the test.
- **FR-7.AC-4** Given a change alters how the app is installed, started or reached, then the same
  change updates the README section, or the test in FR-7.AC-2 fails.

## 5. Non-Functional Requirements

Each item in spec sections 7 (quality) and 8 (constraints) is one requirement below.

#### NFR-1: Browsers (spec 7)

- **NFR-1.AC-1** The end-to-end test for UJ-1 to UJ-4 passes in current Chromium, Firefox and
  WebKit (the Safari engine). [ASSUMPTION: WebKit in Playwright stands in for Safari in automated
  tests]

#### NFR-2: Accessibility, WCAG 2.2 AA basics (spec 7)

- **NFR-2.AC-1** The task input has a visible label and an accessible name (for example "New
  task").
- **NFR-2.AC-2** Every action (add, toggle, delete) can be done with the keyboard alone, using Tab
  order that follows the visual order.
- **NFR-2.AC-3** Every focusable control shows a visible focus indicator with at least 3:1 contrast
  against its background.
- **NFR-2.AC-4** The add error message is announced by screen readers (FR-1.AC-10).
- **NFR-2.AC-5** An automated accessibility check (for example axe) on the page with an empty list,
  with tasks, and with the error shown reports no violations of WCAG 2.2 A or AA rules.
- **NFR-2.AC-6** Text and controls meet AA contrast (4.5:1 for text, 3:1 for control boundaries and
  the strike-through state still readable).

#### NFR-3: Load time (spec 7)

- **NFR-3.AC-1** On a laptop, with the app started as the README says (FR-7), the page is usable,
  with the input visible and focusable, within 1 second of navigation (after the server is ready);
  the end-to-end test asserts this. [ASSUMPTION: measured on the app as the README starts it, so one
  server serves all end-to-end checks]

#### NFR-4: No network calls at runtime (spec 4, 8; S-1)

- **NFR-4.AC-1** During the end-to-end test of UJ-1 to UJ-4, every request the page makes goes to
  the app's own local origin; a request to any other origin fails the test.
- **NFR-4.AC-2** The app loads no external fonts, CDN scripts or styles, analytics or telemetry; the
  built `index.html` and assets reference only local files.
- **NFR-4.AC-3** The app code makes no `fetch`, XHR, WebSocket or beacon calls.

#### NFR-5: Data and privacy (spec 8; S-9)

- **NFR-5.AC-1** The only data the app stores is the list of tasks (title and state, plus any id the
  architecture needs), in `localStorage` of the user's browser.
- **NFR-5.AC-2** The app does not log task titles anywhere outside the browser and sends no data
  anywhere (NFR-4).
- **NFR-5.AC-3** The app sets no cookies.

#### NFR-6: Few, pinned dependencies (spec 8; S-12)

- **NFR-6.AC-1** Every dependency in `web/package.json` has an exact version (no `^`, `~` or
  ranges), and `web/package-lock.json` is committed.
- **NFR-6.AC-2** Runtime dependencies are limited to React and React DOM; anything else is a dev
  dependency for build or tests. Each added dependency is justified in its story or an ADR.
- **NFR-6.AC-3** The CI vulnerability scan reports no HIGH or CRITICAL finding in `web/`.

#### NFR-7: Automated tests (spec 10, 12)

- **NFR-7.AC-1** Unit and component tests (Vitest with Testing Library) cover every FR acceptance
  criterion that does not need a real browser, and pass.
- **NFR-7.AC-2** One Playwright end-to-end test covers UJ-1 to UJ-4 in sequence (add, complete,
  delete, reload) and passes.
- **NFR-7.AC-3** The build, lint and test commands run without a shell from the worktree root, so
  the owner can add them to the `sdlc-commands` block in `AGENTS.md` (T-8) and to CI.

## 6. Scope

### 6.1 In scope

FR-1 to FR-7 (spec F-1 to F-6 and F-RUN), NFR-1 to NFR-7. Local use only, started with
`npm run dev`.

### 6.2 Out of scope (spec section 9)

- Accounts and sign-in
- Sync between devices (and between tabs, FR-6.AC-8)
- Due dates
- Priorities
- Editing a task's title
- Filters
- Drag-and-drop reordering
- Dark mode
- Deployment to a public host (and any infrastructure stage)
- Also not in v1: undo, bulk actions ("clear completed", "mark all"), import or export. [ASSUMPTION]

## 7. Success Metrics

- UJ-1 to UJ-4 work in current Chrome, Firefox and Safari (NFR-1).
- All test commands pass: unit, component and the end-to-end test (NFR-7).
- The README commands work as written, proven by the FR-7 tests.
- Accessibility checks pass (NFR-2); load under 1 second (NFR-3); no runtime network calls (NFR-4).
- **Trial metric:** the pipeline delivers the above with no manual code fixes by the owner.
- **Counter-metric:** scope added beyond this PRD (extra features or runtime dependencies) counts
  against the trial, even when the tests pass.

## 8. Security and Compliance

Mapped to `docs/standards/security-compliance.md`:

- **S-1 to S-8 (external systems):** not applicable; the product contacts no external system
  (NFR-4). `docs/source-register.md` needs no product rows.
- **S-9 (personal data):** NFR-5. Task titles are the only data and stay in the browser.
- **S-10 (secrets):** the product has no secrets; none may be committed.
- **S-11 (input handling):** there is no server; the equivalent control is that titles are rendered
  as text and never as HTML (FR-2.AC-4), and are length-checked (FR-1).
- **S-12 (pinned dependencies, vulnerability scan):** NFR-6.
- **S-13 (TLS, ports):** not applicable; local only, no public host. The dev server listens on
  `localhost` only. [ASSUMPTION]

## 9. Open Questions and Assumptions

### 9.1 Open questions

None blocking. Non-blocking: if the owner wants a manual check in real Safari in addition to WebKit
(NFR-1.AC-1), the owner adds it to the release check.

### 9.2 Assumptions index

| Ref | Assumption |
| --- | --- |
| FR-1.AC-7 | After a successful add the input is cleared and keeps focus. |
| FR-1.AC-8 | After a rejected add the input keeps the typed text. |
| FR-1.AC-9 | The error clears when the input changes or a task is added (from the brief). |
| FR-1.AC-11 | Duplicate titles are allowed. |
| FR-2.AC-6 | No separate empty-state message; the counter shows "0 tasks left". |
| FR-4.AC-1 | Delete has no confirmation and no undo. |
| FR-4.AC-3 | After a keyboard delete, focus moves to the input. |
| FR-5.AC-5 | Counter changes need not be announced by a live region. |
| FR-6.AC-4 | Wrong-shape stored data is discarded whole, not repaired. |
| FR-6.AC-6 | A failed write is silent; the app keeps working in memory (from the brief). |
| FR-6.AC-8 | Two tabs: last write wins, no sync (from the brief). |
| NFR-1.AC-1 | Playwright WebKit stands in for Safari in automated tests. |
| NFR-3.AC-1 | Load time is measured on the app as the README starts it (`npm run dev`). |
| 6.2 | Undo, bulk actions, import and export are out of scope. |
| 8 (S-13) | The dev server listens on `localhost` only. |
