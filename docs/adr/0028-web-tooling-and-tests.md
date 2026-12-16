# 0028. Use exact-pinned npm dev tooling and one npm-script command surface, with one Playwright journey test tied to the README

- **Status:** Accepted
- **Date:** 2026-12-16
- **Deciders:** Loredan (Architect)
- **Stage / story:** stage 4 (architecture), run 20261216-200653-full
- **Rules touched:** C-2, T-1, T-4, T-5, T-7, T-8, S-12; FR-7, NFR-1, NFR-2.AC-5, NFR-3, NFR-4, NFR-6, NFR-7

## Context

The spec fixes Vitest with Testing Library and one Playwright test for UJ-1 to UJ-4, Node 24 and npm (spec §10), and asks for few, pinned dependencies (spec §8). The PRD adds three browsers (NFR-1), an automated accessibility check (NFR-2.AC-5), a no-network check (NFR-4), a load-time check (NFR-3), a README test (FR-7) and commands that run without a shell from the root (NFR-7.AC-3). The linter, formatter and mechanism for the README test are open.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. ESLint (flat config, typescript-eslint, react-hooks) + Prettier + `tsc --noEmit`; axe via `@axe-core/playwright`; README test compares README lines with constants shared with `playwright.config.ts` | Standard, well-known tools; lint enforces the architecture rules (ADR 0026, 0029); README drift fails a fast unit test | Several dev dependencies |
| B. Biome for lint and format | One tool | Cannot express the import-direction and banned-API rules as easily; less common with React |
| C. No linter, only `tsc` | Fewest dependencies | Architecture rules left to review |

## Decision

Option A. Runtime dependencies are `react` and `react-dom` only. Dev dependencies: `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `@types/node`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `prettier`. All are pinned to exact versions with `web/package-lock.json` committed and installed with `npm ci`. The scaffolding story records the versions it pins (this ADR was written without network access, see the source register).

npm scripts in `web/package.json` are the only command surface: `dev`, `build`, `typecheck`, `lint`, `format:check`, `test`, `test:e2e`, run from the root as `npm --prefix web run <script>`.

Tests: unit and component tests next to the source (`*.test.ts(x)`, jsdom, rendered in `StrictMode`); one Playwright spec `web/e2e/journeys.spec.ts` in Chromium, Firefox and WebKit, started by `webServer` (`npm run dev`, `cwd` `web/`, `reuseExistingServer: false`) and covering UJ-1 to UJ-4, the other-origin request guard, the load-time check after a warm-up navigation and axe (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`). `web/e2e/run-config.ts` holds the README command lines, the dev command and the URL; `web/e2e/readme.test.ts` (Vitest, node environment) fails if the README's "Run it on your computer" code block or URL differ. Vitest includes only `src/**/*.test.{ts,tsx}` and `e2e/readme.test.ts`; Playwright matches only `*.spec.ts`. Test names carry the AC ids (T-1). The details are AD-10 and AD-12 in the architecture spine.

## Consequences

- The `tests` gate and CI can run `npm --prefix web ci`, then the `typecheck`, `lint`, `format:check`, `test`, `build` and `test:e2e` scripts. The owner adds them to the `sdlc-commands` block and to `ci.needs` once `web/` is on `main` (T-8, ADR 0021). The e2e job needs `npx --prefix web playwright install --with-deps` in CI.
- Changing how the app starts means changing `run-config.ts` and the README together (FR-7.AC-4).
- Proposes stack rules C-W1 to C-W8 for `docs/standards/coding.md`.

## Compliance

S-12: exact pins, committed lockfile, Trivy scan in CI covers `web/`. No dev dependency ships to the browser. Playwright downloads browsers at install time only, in development and CI, never at product runtime.
