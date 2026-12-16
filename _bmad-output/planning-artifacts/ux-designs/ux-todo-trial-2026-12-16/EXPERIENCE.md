---
name: Todo Trial
status: final
created: 2026-12-16
updated: 2026-12-16
author: Safta (UX Designer)
sources:
  - _bmad-output/planning-artifacts/prds/prd-todo-trial-2026-12-16/prd.md
  - docs/initial-spec.md
---

# Todo Trial — Experience Spine

How the app behaves. The visual identity is [DESIGN.md](DESIGN.md); tokens are cited as `{path.to.token}`.
Requirements are cited by PRD ID (`FR-n.AC-m`, `NFR-n.AC-m`); this file adds only UX decisions on top of
them and does not restate the PRD. On conflict, the PRD acceptance criteria win over this file, and this
file wins over any mock.

## Foundation

- **Form factor:** one page in a desktop or laptop browser (current Chromium, Firefox, WebKit/Safari, PRD
  NFR-1). It must still work in a narrow window or on a phone browser (single column, no horizontal
  scroll at 320 CSS px), but no mobile-specific behaviour is designed.
- **UI system:** none. Native HTML elements (`form`, `label`, `input`, `button`, `ul`/`li`, checkbox)
  styled by local CSS per DESIGN.md. Native elements are chosen so keyboard and screen-reader behaviour
  comes from the browser, not from custom code.
- **Stakes:** hobby / internal trial. No accounts, no network, no server (PRD §1, NFR-4).

## Information Architecture

One surface. No routing, no navigation, no dialogs.

| Surface | Reached from | Purpose | Delivers |
| --- | --- | --- | --- |
| List page | Opening the URL from the README (PRD FR-7) | Add, see, complete, delete tasks; see how many are left | UJ-1 to UJ-4 |

Regions of the page, in DOM order (which is also Tab and visual order, PRD NFR-2.AC-2):

| Region | Element | Content |
| --- | --- | --- |
| Heading | `h1` | "Todo Trial" |
| Add form | `form` | Label "New task", text input, "Add" button |
| Error | element with `role="alert"` | Validation message, empty when there is none |
| List | `ul` with an accessible name "Tasks" | One `li` per task, oldest at top |
| Counter | `p` | "N tasks left" |

Closure check: every PRD journey (UJ-1 Add, UJ-2 Complete, UJ-3 Delete, UJ-4 Keep) ends on the list page,
and the list page serves all of them.

## Voice and Tone

Short, plain, literal. No exclamation marks, no emoji, no praise. The brand posture is in DESIGN.md
Brand & Style.

| Text | Exact wording |
| --- | --- |
| Page heading | Todo Trial |
| Input label | New task |
| Add button | Add |
| Empty-title error | Task title cannot be empty. |
| Too-long error | Task title is too long (at most 200 characters). |
| Counter | `0 tasks left` · `1 task left` · `N tasks left` (PRD FR-5) |
| Checkbox accessible name (open task) | Mark {title} as done |
| Checkbox accessible name (done task) | Mark {title} as done (checked state conveys done; the name does not change) |
| Delete button accessible name | Delete {title} |
| Delete button visible text | × (hidden from AT; the accessible name above is used) |

| Do | Don't |
| --- | --- |
| "Task title cannot be empty." | "Oops! Please enter something 🙂" |
| "2 tasks left" | "You have 2 remaining items to complete!" |

## Component Patterns

Behavioural rules. Visual specs are in DESIGN.md Components.

| Component | Behavioural rules |
| --- | --- |
| Add form | A real `<form>`; Enter in the input and activating Add both submit it (PRD FR-1.AC-1, AC-2). Submit is handled in script and never reloads the page. Validation happens on submit only, not while typing. The Add button is never disabled, so the user always gets feedback. |
| Text input | Has `autofocus` on load so the user can type at once. No `maxlength` attribute: a 201-character title must reach validation and show the too-long error (PRD FR-1.AC-5). On reject: `aria-invalid="true"` and `aria-describedby` pointing at the error (PRD FR-1.AC-10). |
| Error message | One message at a time; the newest rejection replaces it. Cleared on any input change or a successful add (PRD FR-1.AC-9); when cleared, `aria-invalid` is removed. The live region element exists in the DOM from page load (empty), so screen readers announce text inserted into it. |
| Task row | Checkbox, then title, then delete button. The title is rendered as text, never HTML (PRD FR-2.AC-4). Clicking the title text toggles the checkbox (title is the checkbox's `<label>`). No inline editing (out of scope). |
| Checkbox | Native checkbox; Space toggles (PRD FR-3.AC-3). Toggling never moves the row (PRD FR-3.AC-4) and keeps focus on the same checkbox. |
| Delete button | Native `<button type="button">`. Deletes at once, no confirmation, no undo (PRD FR-4.AC-1). After a delete by keyboard or mouse, focus moves to the input (PRD FR-4.AC-3; applying it to mouse too keeps one rule). |
| Counter | Plain visible text, updated on every change (PRD FR-5.AC-4). Not a live region (PRD FR-5.AC-5). |

## State Patterns

| State | Treatment |
| --- | --- |
| First visit / nothing stored | Heading, form, empty list, "0 tasks left". No empty-state message (PRD FR-2.AC-6). The empty `ul` is still rendered so its position does not jump. |
| Tasks present | Rows in insertion order; open and done mixed, never regrouped. |
| All done | All rows struck through, "0 tasks left". |
| Add rejected (empty or too long) | Error text below the form, input border `{colors.error}`, typed text kept (PRD FR-1.AC-8), focus stays in the input. |
| Long title (200 chars, no spaces) | Title wraps inside the row; checkbox and delete stay visible (PRD FR-2.AC-5). |
| Stored data corrupt or wrong shape | Starts as first visit; no message (PRD FR-6.AC-3, AC-4). |
| Storage unavailable or write fails | Works in memory for the session; no message (PRD FR-6.AC-5, AC-6). |
| Two tabs open | Each works on its own copy; last write wins; no sync and no message (PRD FR-6.AC-8). |
| Loading | None visible: the list is read synchronously from `localStorage` before first paint, so no spinner or skeleton exists. |

## Interaction Primitives

- **Keyboard:** Tab / Shift+Tab move through input → Add → each row's checkbox → that row's delete → next
  row. Enter submits the form from the input; Enter or Space activates Add and Delete; Space toggles a
  checkbox. No custom shortcuts, no Escape behaviour.
- **Pointer:** click or tap only. No hover-only controls (delete is always visible), no drag, no
  swipe, no double-click.
- **Focus rules:** on load focus is in the input; after a successful add it stays there (PRD FR-1.AC-7);
  after a reject it stays there; after a toggle it stays on the checkbox; after a delete it moves to the
  input. Focus is never left on `body`.
- **Motion:** none. Changes appear instantly.

## Accessibility Floor

WCAG 2.2 AA basics (PRD NFR-2). Visual contrast is specified in DESIGN.md Colors.

- Visible label "New task" bound to the input with `<label for>` (NFR-2.AC-1).
- All actions by keyboard in visual order (NFR-2.AC-2); visible focus `{components.focus-indicator}` on
  every control (NFR-2.AC-3).
- Error announced through the always-present `role="alert"` region and linked by `aria-describedby`
  (NFR-2.AC-4, FR-1.AC-10).
- Done state exposed by the checkbox's checked state (FR-3.AC-5); per-row control names include the
  title (FR-2.AC-3).
- Page has `lang="en"`, a `<title>` of "Todo Trial", one `h1`, and a `main` landmark around the card.
- The "×" glyph is `aria-hidden="true"`; the button's name comes from `aria-label`.
- Targets are at least `{spacing.target-min}` (DESIGN.md Layout).
- Works at 200% browser zoom without loss of content or horizontal scroll at 1280 px window width.
- axe reports no WCAG 2.2 A/AA violations in the empty, with-tasks and error states (NFR-2.AC-5).

## Key Flows

The PRD names no persona, so the flows use its journey IDs and "the user".

**Flow 1 — First list (UJ-1, UJ-2, UJ-3, UJ-4), the end-to-end test path**

1. The user opens the README URL. The page shows "Todo Trial", the "New task" input with focus in it, and
   "0 tasks left".
2. The user types "Buy milk" and presses Enter. "Buy milk" appears at the bottom of the list, the input
   empties and keeps focus, the counter reads "1 task left".
3. The user adds "Call Ana" with the Add button. It appears below "Buy milk"; "2 tasks left".
4. The user ticks "Buy milk". It is struck through and muted; "1 task left".
5. The user deletes "Call Ana". It disappears; focus returns to the input; "1 task left".
6. **Climax:** the user reloads the page. "Buy milk" is still there, still ticked, and the counter still
   reads "1 task left" — the list was kept with no account and no server.

**Flow 2 — Rejected add (FR-1.AC-5, AC-6, AC-9)**

1. The user presses Enter with an empty input. "Task title cannot be empty." appears below the form and
   is announced; the input is marked invalid; nothing is added.
2. The user starts typing. The error disappears at the first keystroke.
3. The user pastes a 201-character title and presses Enter. "Task title is too long (at most 200
   characters)." appears; the pasted text stays in the input.
4. **Climax:** the user deletes one character and presses Enter. The task is added, the error is gone,
   the input is empty and ready for the next task.

## Responsive & Platform

One layout for all widths. Below about 360 px the form row keeps input and Add side by side; the input
shrinks first. No breakpoints are needed beyond the fluid `{spacing.content-max}` column.
