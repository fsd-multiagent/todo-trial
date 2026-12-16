---
title: "Addendum: Todo Trial PRD"
created: 2026-12-16
updated: 2026-12-16
---

# Addendum: Todo Trial PRD

Detail for Loredan (Architect), Pacala (DevOps) and Eufrosina (QA) that does not belong in the PRD.

## Fixed technical decisions (spec section 10)

- Single-page app: React with TypeScript, built with Vite, in `web/`. Node 24 and npm.
- Tests: Vitest with Testing Library (unit, component); one Playwright end-to-end test for UJ-1 to
  UJ-4, run in Chromium, Firefox and WebKit (NFR-1).
- No infrastructure stage; local only. The `terraform_plan` gate in `AGENTS.md` does not apply to the
  product; the architecture records this in an ADR (D-2).

## Notes for the architecture

- **Storage format:** the key name, the JSON shape and the task id scheme are architecture
  decisions. The validation that FR-6.AC-4 needs (array of tasks, each with a string title of 1 to
  200 characters and a boolean or enum state) should live in one load function with unit tests.
- **F-RUN test (FR-7):** one workable approach: Playwright's `webServer` starts the app with the
  same command and URL the README gives, and a small test parses the README's "Run it on your
  computer" section and compares its commands and URL to the Playwright config. The architecture
  picks the mechanism.
- **No network (NFR-4):** in the end-to-end test, a request listener (or `page.route` on all
  non-local origins) fails the test on any request to another origin.
- **Accessibility check (NFR-2.AC-5):** `@axe-core/playwright` is a likely dev dependency; it falls
  under NFR-6 and needs a justification.
- **Gate commands:** once `web/` is on `main`, the owner adds the product's build, lint and test
  commands to the `sdlc-commands` block in `AGENTS.md` through an owner PR (T-8), and the product's
  CI jobs to `ci.needs` in `.github/workflows/ci.yml`. Commands must work without a shell
  (for example `npm --prefix web test`), see NFR-7.AC-3.
