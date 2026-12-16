# Initial spec: Todo Trial

- **Owner:** the repository owner
- **Version:** v1, 2026-12-16

## 1. Context

A trial of an automated agent team. The product is deliberately tiny: a one-page to-do list that runs in the browser. It is a demo: when a product question is ambiguous, choose the simplest option that keeps the demo working.

## 2. Problem and value

One person wants a quick list of things to do on one computer, without an account or a server.

## 3. Users

One user at a time, on their own browser. No accounts, no sign-in.

## 4. External systems

None. The app contacts no external service, API or site at runtime.

## 5. User journeys

- **UJ-1 Add:** the user types a task and presses Enter or the Add button; it appears at the bottom of the list.
- **UJ-2 Complete:** the user ticks a task; it shows as done (struck through). Unticking makes it open again.
- **UJ-3 Delete:** the user deletes a task; it disappears.
- **UJ-4 Keep:** the user reloads the page; the list is unchanged.

## 6. Functional requirements

- **F-1** Add a task with a non-empty title of at most 200 characters, after trimming spaces. An empty or too long title shows an error message and adds nothing.
- **F-2** Show all tasks in the order they were added, each with its title, a done checkbox and a delete button.
- **F-3** Toggle a task between open and done.
- **F-4** Delete a task.
- **F-5** Show how many tasks are still open, for example "2 tasks left".
- **F-6** Keep the list in the browser's `localStorage`, so it survives a reload. If stored data cannot be read, start with an empty list instead of failing.

## 7. Non-functional requirements

- Works in the current Chrome, Firefox and Safari.
- Accessibility: WCAG 2.2 AA basics: labelled input, full keyboard use, visible focus, the error message announced to screen readers.
- Loads in under 1 second on a laptop.

## 8. Constraints and limits

- No server, no database, no network calls at runtime.
- No personal data beyond the task titles the user types, and those stay in the browser.
- Keep dependencies few and pinned.

## 9. Out of scope

Accounts, sync between devices, due dates, priorities, editing a task's title, filters, drag-and-drop reordering, dark mode, deployment to a public host.

## 10. Technical decisions already made

- A single-page web app: React with TypeScript, built with Vite, in the folder `web/`.
- Tests: Vitest with Testing Library for unit and component tests; one Playwright end-to-end test for UJ-1 to UJ-4.
- Node 24, npm.
- No infrastructure stage: the app runs locally only (`npm run dev`).

## 11. Open questions

None.

## 12. Success criteria

The four user journeys work in the browser, and the test commands pass.

Keep this requirement, so the agents tell you how to see the app:

- **F-RUN:** The README has a "Run it on your computer" section with the exact commands to start the app locally, the URL to open, and example input. It is kept up to date with every change, and a test checks that its commands still work.
