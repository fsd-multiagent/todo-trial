---
title: 'Story 1.1: Scaffold the web app and its tooling'
type: 'chore'
created: '2026-12-16'
status: 'done'
baseline_revision: 'f17bbda79c0537e1630c7ca84da77055edff3a3e'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-todo-trial-2026-12-16/ARCHITECTURE-SPINE.md'
  - '{project-root}/docs/adr/0028-web-tooling-and-tests.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-todo-trial-2026-12-16/DESIGN.md'
warnings: []
deferred:
  - summary: >-
      Web build, lint, typecheck, format and test commands are not yet in the sdlc-commands tests block or CI.
    evidence: |-
      AGENTS.md sdlc-commands lists only the orchestrator pytest; ci.yml has no web job. Owner PR per ADR 0021 once web/ is on main.
    severity: medium
  - summary: >-
      main.tsx mount is checked only by source regex; nothing executes it.
    evidence: |-
      Story 1-3 adds the Playwright e2e that loads the real page.
    location: >-
      web/src/main.tsx
    severity: low
  - summary: >-
      Test files share the production lint bans; later stories may need a test-file override for localStorage setup.
    evidence: |-
      Unverified until story 3-1 writes storage tests outside src/storage/.
    severity: medium (unverified)
---

<intent-contract>

## Intent

**Problem:** There is no `web/` app yet; later stories need a React + TypeScript + Vite app whose build, lint, format, typecheck and test commands work, and whose lint already enforces the architecture bans (AD-1, AD-7, AD-8).

**Approach:** Hand-scaffold `web/` to the architecture's Structural Seed with exact-pinned dependencies (ADR 0028), an ESLint flat config carrying the bans and layer rules, a Vitest setup with jest-dom, a minimal `App` (main → card → h1 "Todo Trial"), and `app.css` with every DESIGN.md token. Tests cover the package.json rules (AC-1), the lint bans (AC-4) and the App heading (AC-7).

## Boundaries & Constraints

**Always:** Exact versions only; `dependencies` = `react`, `react-dom` (19.x); devDependencies = the ADR 0028 list exactly; Node 24 in `engines` and `.nvmrc`; scripts `dev`, `build`, `typecheck`, `lint`, `format:check`, `test` (`vitest run`), `test:e2e` (`playwright test`); Vite server `127.0.0.1:5173` strict; Vitest `jsdom`, include `src/**/*.test.{ts,tsx}` + `e2e/readme.test.ts`; Prettier defaults; TS `strict`; tests named with AC ids.

**Never:** No `domain/`, `state/`, `storage/` code, no form or list UI (stories 1-2, 3-1); no `playwright.config.ts`, `e2e/` or README changes (story 1-3); no CSS framework, web fonts or CDN; no edits to the `sdlc-commands` block or CI (owner PR, ADR 0021).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Lint ban | file in `src/` using `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`, `dangerouslySetInnerHTML`, `.innerHTML`, `.outerHTML`, `.insertAdjacentHTML`, `document.write`, `eval`, `console.*`, `document.cookie`, or `localStorage` outside `src/storage/` | ESLint reports an error | lint exits non-zero |
| Layer break | `domain/` imports `react` or `../ui/…`; `ui/` imports `../storage/…`; `storage/` imports `state/`/`ui/` | ESLint error | lint exits non-zero |
| Allowed | `storage/` names `localStorage` | no error | — |
| Pin check | a `^`/`~`/range version, or an extra runtime dependency | package test fails | — |

</intent-contract>

## Code Map

- `web/` -- does not exist yet; everything below is new.
- `ARCHITECTURE-SPINE.md` AD-1, AD-7..AD-12, Structural Seed -- the binding rules.
- `docs/adr/0028-web-tooling-and-tests.md` Decision -- exact devDependency list: vite, @vitejs/plugin-react, typescript, @types/react, @types/react-dom, @types/node, vitest, jsdom, @testing-library/{react,user-event,jest-dom}, @playwright/test, @axe-core/playwright, eslint, @eslint/js, typescript-eslint, eslint-plugin-react-hooks, prettier.
- `DESIGN.md` frontmatter -- colors, typography, rounded, spacing, components page-container/card/focus-indicator.
- Root `.gitignore` -- has no node entries; `web/.gitignore` adds `node_modules/`, `dist/`, Playwright outputs.

## Tasks & Acceptance

**Execution:**
- `web/package.json`, `web/package-lock.json`, `web/.nvmrc` -- pinned deps, engines, scripts; lockfile from `npm install` -- AC-1, AC-2.
- `web/tsconfig.json` -- strict, bundler resolution, `jsx: react-jsx`, `noEmit`, includes `src`, `e2e`, configs -- AC-2.
- `web/vite.config.ts` -- react plugin, server and Vitest settings, `setupFiles: ['src/test/setup.ts']` -- AC-3.
- `web/eslint.config.js` -- flat config: @eslint/js + typescript-eslint + react-hooks; `no-restricted-globals`, `no-restricted-properties`, `no-restricted-syntax`, `no-console`, `no-eval`; per-layer `no-restricted-imports` -- AC-4.
- `web/.prettierrc` (`{}`), `web/.gitignore` -- AC-2.
- `web/index.html`, `web/src/main.tsx` -- AC-5.
- `web/src/ui/App.tsx`, `web/src/ui/app.css` -- AC-6.
- `web/src/test/setup.ts` -- jest-dom matchers once -- AC-7.
- `web/src/ui/App.test.tsx` -- StrictMode render, heading by role -- AC-7.
- `web/src/test/packageJson.test.ts` -- exact pins, runtime deps, dev-dep set, engines, .nvmrc, scripts -- AC-1, AC-2.
- `web/src/test/lintRules.test.ts` -- runs ESLint API over in-memory snippets (virtual paths under `src/`) asserting each ban and layer rule fails, and an allowed case passes -- AC-4.
- `web/src/test/config.test.ts` -- vite config values, index.html attributes/local refs -- AC-3, AC-5.

**Acceptance Criteria:**
- Given a fresh clone with Node 24, when `npm --prefix web ci` then `build`, `typecheck`, `lint`, `format:check`, `test` run, then each exits 0.
- Given the AC-1..AC-7 of story 1.1 in `epics.md`, when `npm --prefix web run test` runs, then a test named with each testable AC id passes.

## Spec Change Log

## Review Triage Log

## Design Notes

Lint-rule tests use `new ESLint({ cwd: webDir })` and `lintText(code, { filePath: 'src/domain/x.ts' })` so rules are proven without committing violating files. These tests run in the node environment (`// @vitest-environment node`). `@testing-library/dom` is a required peer of `@testing-library/react`; npm installs it into the lockfile without a package.json entry, so the dev-dep set stays exactly ADR 0028's. TypeScript is pinned to 6.0.x because typescript-eslint 8.76 supports `<6.1`.

## Verification

**Commands:**
- `npm --prefix web ci` -- exit 0
- `npm --prefix web run build` / `typecheck` / `lint` / `format:check` / `test` -- each exit 0

### 2026-12-16 — Review pass (appended at end; section above is the Review Triage Log)
- verdicts: 30 findings — high 0, medium 4, low 8, false 10, maybe-false 8
- findings (blind-hunter):
  - `medium` `patch` computed-key access (window['fetch'], el['innerHTML'], window['localStorage']) bypasses bans — added computed MemberExpression selectors and tests.
  - `low` `reject` more network channels (WebTransport, RTCPeerConnection, remote import) — beyond AD-8's named list; adding rules adds complexity for unlikely use.
  - `low` `reject` more domain impurity sources (performance, crypto, timers) — beyond AD-1's named list; reviewer catches.
  - `medium` `patch` domain purity and main.tsx import rules untested — added tests.
  - `medium` `patch` ban tests passed on any error — now assert a ban rule id fired.
  - `maybe-false` `defer` test files share production bans — settles when story 3-1 writes storage tests.
  - `low` `reject` tsconfig loads node/jest-dom types into src — needs split tsconfigs; lint bans cover the real risk.
  - `low` `patch` token test values unescaped in RegExp — escaped.
  - `false` `reject` no CSP — architecture Deferred section explicitly defers CSP.
  - `low` `patch` ESLint ignores missing blob-report/ and playwright/.cache/ — added.
  - `false` `defer` CI wiring missing — spec/architecture assign it to an owner PR (ADR 0021); recorded in deferred.
- findings (edge-case-hunter):
  - `medium` `patch` computed member bypass — same root cause as blind-hunter row 1.
  - `maybe-false` `reject` dynamic import() bypasses layer rules — no dynamic imports exist; low if true.
  - `maybe-false` `reject` subfolder named like a layer gives false positive — no such folders planned; low if true.
  - `low` `reject` domain globalThis/performance/crypto — same as blind-hunter row 3.
  - `low` `patch` ESLint ignores — same as blind-hunter row 10.
  - `medium` `patch` ban tests assert any error — same as blind-hunter row 5.
  - `false` `reject` virtual path could be ignored — allowed cases return [] only after linting; clean ui/ case and storage localStorage case exercise matched configs (bans fire for same paths).
  - `low` `patch` RTL cleanup not registered without Vitest globals — added afterEach(cleanup) in setup.ts.
  - `low` `patch` unescaped RegExp — same as blind-hunter row 8.
  - `maybe-false` `reject` eslint.config.js not typechecked (no allowJs) — lint itself parses it; low.
- findings (verification-gap):
  - `false` `defer` gates/CI don't run web commands — same as blind-hunter row 11.
  - `medium` `patch` domain purity untested — same as blind-hunter row 4.
  - `medium` `patch` main.tsx import rules untested — added three layerBreaks cases.
  - `maybe-false` `defer` main.tsx only regex-checked — story 1-3 e2e loads the page.
  - `false` `reject` e2e/readme.test.ts include points at missing file — required verbatim by AC-3; story 1-3 creates it.
- findings (intent-alignment):
  - `false` `reject` AC-2 exit codes not proven by a test — verified by running every command from the repo root (below).
  - `maybe-false` `reject` AC-4 tested via ESLint API, not CLI — same config and cwd as `eslint .`; `npm run lint` exits 0 on clean tree.
  - `false` `reject` dev deps follow ADR 0028 rather than Stack table — ADR 0028 is the architecture's justification (AD-9) and names the @types and @eslint/js packages.
  - `false` `reject` no commit yet — commit happens at finalize.
  - `maybe-false` `reject` test:e2e unusable without playwright.config.ts — story 1-3 owns that file.

## Auto Run Result

- **Summary:** Hand-scaffolded `web/` (Vite 8 + React 19.3.1 + TypeScript 6.0.3 strict, Node 24) with exact pins, AD-12 scripts, ESLint flat config enforcing AD-1/AD-7/AD-8 and `console`/`document.cookie` bans, Vitest + jsdom + jest-dom, a minimal App (main → card → h1 "Todo Trial"), and DESIGN.md tokens in `app.css`.
- **Files:** `web/package.json`, `package-lock.json`, `.nvmrc` (pins, engines, scripts); `tsconfig.json`; `vite.config.ts` (AD-11 server, Vitest); `eslint.config.js` (bans, layers); `.prettierrc`; `.gitignore`; `index.html`; `src/main.tsx`; `src/ui/App.tsx`, `App.test.tsx`, `app.css`; `src/test/setup.ts`, `packageJson.test.ts`, `config.test.ts`, `lintRules.test.ts`.
- **Review:** 7 patch rows (4 distinct medium, 3 distinct low) applied; 3 deferred; rest rejected with reasons above.
- **Follow-up review recommended:** false (no high; patched mediums are test/rule tightening verified by the suite).
- **Verification:** from repo root `npm --prefix web ci`, then `run build`, `typecheck`, `lint`, `format:check`, `test` — all exit 0; 55 tests pass.
- **Residual risks:** packages fetched from the public npm registry (dev tooling, not a product external system); jsdom pinned to 29.1.1 so all Node 24.x satisfy its engines; web commands not yet in gates/CI (owner PR).

### Round 2 (review fix)

- **CR-1 (AC-4, blocker):** `no-restricted-properties` only matched the bare identifier `document`, so `window.document.write`, `globalThis.document.writeln` and `self['document'].cookie` passed lint. Added two `no-restricted-syntax` selectors in `web/eslint.config.js` that match `.write`/`.writeln`/`.cookie` on any member expression whose property is `document` (dotted or computed string). Added lint-rule test cases for those three aliases in `web/src/test/lintRules.test.ts`.
- **CL-1 (T-8):** the AC-2 toolchain tests in `web/src/test/toolchain.test.ts` now have a 180 s per-test timeout, so a slow build is not reported as a timeout.
- **Verification:** `npm --prefix web run lint`, `typecheck`, `format:check`, `test` all exit 0; 101 tests pass.
