---
title: "Addendum: Todo Trial product brief"
created: 2026-12-16
updated: 2026-12-16
---

# Addendum: Todo Trial

Detail that belongs in the PRD and the architecture rather than in the brief.

## Technical decisions already made (spec section 10)

For Loredan (Architect) and Onofrei (PM). These are fixed inputs, not open options:

- A single-page web app: React with TypeScript, built with Vite, in the folder `web/`.
- Node 24 and npm.
- Tests: Vitest with Testing Library for unit and component tests; one Playwright end-to-end test
  that covers UJ-1 to UJ-4.
- No infrastructure stage: the app runs locally only (`npm run dev`). The `terraform_plan` gate in
  `AGENTS.md` does not apply to the product; the architecture should record that in an ADR (D-2).

## Notes for the PRD

- **Gate commands:** once the `web/` code is on `main`, the owner adds the product's build, test
  and lint commands to the `sdlc-commands` block in `AGENTS.md` through an owner PR (T-8), and the
  product's CI jobs go into `ci.needs` in `.github/workflows/ci.yml`.
- **F-RUN test:** a test must prove that the README's "Run it on your computer" commands work. The
  PRD should say how, for example a test that reads the commands from the README and runs them, or
  the Playwright test starting the app the same way the README does.
- **Edge cases to make explicit as acceptance criteria:** a title that is exactly 200 characters
  after trimming (accepted); 201 characters (rejected); whitespace only (rejected as empty); stored
  JSON that is invalid or the wrong shape (start empty); `localStorage` unavailable or full (keep
  working in memory); the counter's singular form ("1 task left").
- **Accessibility detail:** the error message is in a live region (for example `role="alert"` or
  `aria-live`) so screen readers announce it; the checkbox and delete button carry the task title
  in their accessible names.
- **Privacy:** task titles are the only data, kept in the browser; no telemetry and no external
  fonts, CDNs or analytics (spec section 4 and section 8).
