---
name: 'Todo Trial'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'functional core, imperative shell'
scope: 'The Todo Trial web app in web/: domain, storage, UI, tests, README run section'
status: final
created: '2026-12-16'
updated: '2026-12-16'
author: Loredan (Architect)
binds: [FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, NFR-1, NFR-2, NFR-3, NFR-4, NFR-5, NFR-6, NFR-7]
sources:
  - docs/initial-spec.md
  - _bmad-output/planning-artifacts/prds/prd-todo-trial-2026-12-16/prd.md
  - _bmad-output/planning-artifacts/prds/prd-todo-trial-2026-12-16/addendum.md
  - _bmad-output/planning-artifacts/ux-designs/ux-todo-trial-2026-12-16/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-todo-trial-2026-12-16/EXPERIENCE.md
companions:
  - docs/adr/0026-web-app-functional-core.md
  - docs/adr/0027-task-storage-format.md
  - docs/adr/0028-web-tooling-and-tests.md
  - docs/adr/0029-no-outbound-network-code.md
  - docs/adr/0030-local-only-no-infrastructure.md
---

# Architecture Spine — Todo Trial

## Design Paradigm

**Functional core, imperative shell**, in one Vite + React + TypeScript app under `web/`.

| Layer | Directory | May import | Holds |
| --- | --- | --- | --- |
| Core (pure) | `web/src/domain/` | nothing outside `domain/` | `Task` type, title rule, `applyAction` reducer, next-id rule, counter text |
| Shell: storage | `web/src/storage/` | `domain/` | `loadTasks()`, `saveTasks()`: the only code that touches `localStorage` |
| Shell: state | `web/src/state/` | `domain/`, `storage/` | `useTasks()` hook: the only owner of the task list in memory |
| Shell: UI | `web/src/ui/` | `state/`, `domain/` (types, messages) | React components; no rules, no storage |
| Entry | `web/src/main.tsx` | `ui/` | mounts `<App />` |

```mermaid
flowchart LR
  ui[ui/ components] --> state[state/ useTasks]
  ui --> domain[domain/ pure rules]
  state --> domain
  state --> storage[storage/ localStorage adapter]
  storage --> domain
  storage --> ls[(window.localStorage)]
```

## Invariants & Rules

### AD-1 — Layer dependency direction

- **Binds:** all code in `web/src/`
- **Prevents:** validation or storage logic copied into components; components reading `localStorage`.
- **Rule:** imports follow the diagram above and nothing else. `domain/` is pure: no React, no DOM, no `window`, no `localStorage`, no `Date`, no randomness. Only `storage/` names `localStorage`.

### AD-2 — One owner of the task list

- **Binds:** FR-1..FR-6, `state/`, `ui/`
- **Prevents:** two components holding diverging copies of the list; counter computed from stale state.
- **Rule:** `useTasks()` (in `state/`), called once in `App`, owns `Task[]`. Components get the list and the action callbacks (`add`, `toggle`, `remove`) as props. Derived values (open count) are computed from that list on render, never stored.

### AD-3 — Every change goes through `applyAction`, then is saved synchronously

- **Binds:** FR-1, FR-3, FR-4, FR-6.AC-2
- **Prevents:** a change shown but not stored; storage written from several places; writes lost when the tab closes right after a change.
- **Rule:** `applyAction(tasks, action): Task[]` in `domain/` is the only function that produces a new list (`action` is `{type:'add', title}` with an already-valid title, `{type:'toggle', id}` or `{type:'remove', id}`). Initial state is `useState(loadTasks)` (lazy, synchronous, before first paint); no effect reads or writes storage. `useTasks` mirrors the list in a `useRef`; in each event handler it computes `next = applyAction(ref.current, action)`, sets `ref.current = next`, calls `saveTasks(next)`, then `setTasks(next)` unconditionally (a failed save never blocks the change). `saveTasks` is never called inside a state-updater function (React StrictMode runs those twice). The hook's API is `{ tasks, add(raw: string): TitleResult, toggle(id), remove(id) }`; `add` calls `validateTitle` and applies the action only when it returns `ok: true`.

### AD-4 — Stored format and load rule

- **Binds:** FR-2.AC-1, FR-6, NFR-5.AC-1
- **Prevents:** two stories using different keys or shapes; partial repair of bad data.
- **Rule:** key `todo-trial.tasks.v1`; value is `JSON.stringify(Task[])` in display order, `Task = { id: number; title: string; done: boolean }` and nothing else. `loadTasks()` returns `[]` when the key is missing, access throws, JSON is invalid, or any item fails: object with exactly those three keys, `id` a positive safe integer unique in the list, `title` a string that passes the title rule unchanged, `done` a boolean. It never throws. `saveTasks()` catches every error and returns nothing (FR-6.AC-6). A format change uses a new key suffix (`.v2`) and an ADR.

### AD-5 — Task identity

- **Binds:** FR-1.AC-11, FR-3, FR-4, React keys
- **Prevents:** ids from clocks or random values (non-deterministic tests, T-5); deleting or toggling by title or index.
- **Rule:** new id = (largest id in the list) + 1, or 1 for an empty list, computed in `domain/`. Toggle and remove address a task by `id`. React `key` is the `id`. An id may be reused after the highest task is deleted; this is accepted, because handlers are rebound on every render and ids are unique only within the current list.

### AD-6 — Title rule (C-6)

- **Binds:** FR-1.AC-3..AC-6, AD-4
- **Prevents:** UI and storage disagreeing on what a valid title is; message strings scattered.
- **Rule:** `validateTitle(raw): TitleResult = { ok: true; title } | { ok: false; error: 'empty' | 'too-long' }` in `domain/`: trim leading and trailing whitespace (`String.prototype.trim`), then length 0 → `empty`, length > 200 → `too-long`. Length is `string.length` (UTF-16 code units) in every place that checks it; a title made of astral characters such as emoji may hit the limit earlier (accepted). A stored title is valid only if it equals its own trim and passes this rule. Every user-visible or accessible string from EXPERIENCE.md Voice and Tone lives in `domain/messages.ts`: the two error messages keyed by `error`, `counterText(openCount)`, `checkboxLabel(title)` ("Mark {title} as done", the same when done) and `deleteLabel(title)` ("Delete {title}"). The error text shown is held in `AddForm` local state, set from the `TitleResult` that `add` returns.

### AD-7 — Titles are text, never markup

- **Binds:** FR-2.AC-4, S-11
- **Prevents:** stored XSS from a title.
- **Rule:** titles reach the DOM only as React text children or attribute values. `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` and `eval` are banned by ESLint.

### AD-8 — No outbound network code

- **Binds:** NFR-4, S-1..S-8, C-12
- **Prevents:** a dependency or story adding a runtime call to anything outside the page's own origin.
- **Rule:** product code contains no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `navigator.sendBeacon`; ESLint bans them in `web/src/`. `index.html` and CSS reference only local files (system font stack, no web fonts). The e2e test fails on any request whose origin is not the app's. No shared fetch client exists because nothing calls out; if an external system is ever approved in `docs/source-register.md`, `web/src/net/client.ts` is created first by an ADR and is the only caller (C-12).

### AD-9 — Dependencies

- **Binds:** NFR-6, S-12
- **Prevents:** runtime libraries creeping in; floating versions.
- **Rule:** `dependencies` = `react`, `react-dom` only. Every version in `web/package.json` is exact; `web/package-lock.json` is committed; installs use `npm ci`. A new dependency (any kind) needs an ADR or a justification in its story. Node 24 is set in `web/package.json` `engines` and `web/.nvmrc`.

### AD-10 — Test placement and the README contract

- **Binds:** NFR-7, FR-7, NFR-1..NFR-4, T-1, T-5
- **Prevents:** a second e2e harness; README and e2e drifting apart; tests not traceable to ACs.
- **Rule:** unit and component tests sit next to their source as `*.test.ts(x)` and run in Vitest with jsdom; components are rendered inside `<StrictMode>` in tests as in `main.tsx`. The single e2e spec is `web/e2e/journeys.spec.ts`, run by Playwright (`testDir: './e2e'`, `testMatch: '**/*.spec.ts'`) in projects `chromium`, `firefox`, `webkit`. Vitest `include` is `src/**/*.test.{ts,tsx}` plus `e2e/readme.test.ts`, and it never loads `*.spec.ts`; `readme.test.ts` opts into the node environment with a `// @vitest-environment node` comment. `web/e2e/run-config.ts` exports `readmeCommands` (the exact lines of the README's shell code block, in order: `cd web`, `npm ci`, `npm run dev`), `devCommand` (`npm run dev`, run by Playwright with `cwd` = `web/`) and `appUrl`. `playwright.config.ts` uses `devCommand`, `appUrl` for `webServer.url` and `baseURL`, and `reuseExistingServer: false`. `readme.test.ts` parses the README's "Run it on your computer" section and fails unless its code-block lines equal `readmeCommands` and it contains `appUrl`. The e2e spec fails on any request whose origin is not `appUrl`'s (the Vite HMR WebSocket on the same host and port is allowed), checks load time after one warm-up navigation (input visible and focused within 1000 ms of `page.goto`), and runs `@axe-core/playwright` with tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. Each test name contains the AC ids it covers (for example `FR-1.AC-5`).

### AD-11 — Local dev server

- **Binds:** FR-7, NFR-3, S-13
- **Prevents:** README, Playwright and the Vite config naming different hosts or ports.
- **Rule:** `vite.config.ts` sets `server.host: '127.0.0.1'`, `server.port: 5173`, `server.strictPort: true` (an IPv4 literal, so `localhost` resolving to `::1` cannot split browsers and the server). The app URL is `http://127.0.0.1:5173/` in the README, `run-config.ts` and every test.

### AD-12 — One command surface

- **Binds:** NFR-7.AC-3, T-8, CI
- **Prevents:** gates, CI and README running different commands.
- **Rule:** npm scripts in `web/package.json` are the only entry points: `dev`, `build`, `typecheck`, `lint`, `format:check`, `test` (Vitest, run once), `test:e2e` (Playwright). From the repository root they run as `npm --prefix web run <script>`, with no shell.

### AD-13 — One focus owner

- **Binds:** FR-1.AC-7, FR-4.AC-3, UX Interaction Primitives (focus rules)
- **Prevents:** focus moved by several components, or lost to `body` when a deleted row unmounts.
- **Rule:** `App` creates the only `inputRef` and passes it to `AddForm` as a prop (React 19 `ref` prop). The input uses React `autoFocus`. `AddForm` keeps focus in the input after an add or a reject. After `remove`, `App` calls `inputRef.current?.focus()` in the same handler. Toggling moves no focus. No other code calls `.focus()`.

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming | Components PascalCase in `PascalCase.tsx`; other modules camelCase `.ts`; tests `<name>.test.ts(x)`; one component per file. |
| Data & formats | `Task` as in AD-4; ids are numbers; no dates stored. Validation results are discriminated unions (`ok: true/false`), never thrown errors. |
| State & cross-cutting | No global store, no context, no router. No logging of titles (`console.*` banned in `src/` by ESLint, C-9, NFR-5.AC-2). No cookies, no other storage keys. |
| Accessibility | Native elements and exact names, wording and focus rules from EXPERIENCE.md; components query-able in tests by role and accessible name. |
| Styling | One plain CSS file `web/src/ui/app.css` with DESIGN.md tokens as CSS custom properties; no CSS framework, no CSS-in-JS. |
| Formatting & lint | Prettier defaults; ESLint flat config with typescript-eslint and react-hooks; TypeScript `strict: true`. |

## Stack

Versions not verified on the web in this run (no domain approved in `docs/source-register.md`); the scaffolding story pins the current stable release of each, exactly.

| Name | Version |
| --- | --- |
| Node.js / npm | 24.x (spec §10) |
| TypeScript | current stable, exact pin |
| React, React DOM | 19.x, exact pin |
| Vite, @vitejs/plugin-react | current stable, exact pin |
| Vitest, jsdom, Testing Library (react, user-event, jest-dom) | current stable, exact pin |
| Playwright (@playwright/test), @axe-core/playwright | current stable, exact pin |
| ESLint, typescript-eslint, eslint-plugin-react-hooks, Prettier | current stable, exact pin |

## Structural Seed

```text
web/
  index.html            # lang="en", <title>Todo Trial</title>, no external refs
  package.json          # exact versions, engines.node 24, scripts per AD-12
  package-lock.json
  .nvmrc                # 24
  vite.config.ts        # AD-11; Vitest config (jsdom)
  playwright.config.ts  # chromium, firefox, webkit; webServer from e2e/run-config.ts
  eslint.config.js      # AD-1 import rules, AD-7, AD-8 bans
  tsconfig.json
  src/
    main.tsx
    domain/             # task.ts, title.ts, tasks.ts (applyAction, nextId), messages.ts
    storage/            # taskStorage.ts (loadTasks, saveTasks)
    state/              # useTasks.ts
    ui/                 # App.tsx, AddForm.tsx, TaskList.tsx, TaskRow.tsx, Counter.tsx, app.css
  e2e/
    run-config.ts
    journeys.spec.ts    # UJ-1..UJ-4, network guard, axe, load time
    readme.test.ts      # FR-7.AC-2
README.md               # "Run it on your computer"
```

```mermaid
flowchart LR
  user((User)) --> browser[Browser tab]
  browser -->|http://127.0.0.1:5173/| vite[Vite dev server, npm run dev]
  browser --> ls[(localStorage: todo-trial.tasks.v1)]
```

## Capability → Architecture Map

| Capability | Lives in | Governed by |
| --- | --- | --- |
| FR-1 Add | `domain/title.ts`, `domain/tasks.ts`, `ui/AddForm.tsx` | AD-3, AD-5, AD-6, AD-13 |
| FR-2 Show list | `ui/TaskList.tsx`, `ui/TaskRow.tsx` | AD-2, AD-6, AD-7 |
| FR-3 Toggle | `domain/tasks.ts`, `ui/TaskRow.tsx` | AD-3, AD-5 |
| FR-4 Delete | `domain/tasks.ts`, `ui/TaskRow.tsx`, `ui/App.tsx` (focus to input) | AD-3, AD-5, AD-13 |
| FR-5 Counter | `domain/messages.ts`, `ui/Counter.tsx` | AD-2, AD-6 |
| FR-6 Persist | `storage/taskStorage.ts`, `state/useTasks.ts` | AD-3, AD-4 |
| FR-7 README run | `README.md`, `web/e2e/run-config.ts`, `web/e2e/readme.test.ts` | AD-10, AD-11, AD-12 |
| NFR-1..NFR-3 | `web/e2e/journeys.spec.ts` | AD-10 |
| NFR-4, NFR-5 | ESLint config, e2e network guard | AD-8, conventions |
| NFR-6 | `web/package.json`, lockfile | AD-9 |
| NFR-7 | npm scripts, tests | AD-10, AD-12 |

## Deferred

- **Deployment, hosting, infrastructure:** none; local only (spec §9, ADR 0030). The `terraform_plan` gate does not apply to the product.
- **Production build as run mode:** `npm run build` must succeed, but the README runs the dev server. Revisit only if NFR-3 fails under `npm run dev`.
- **Content-Security-Policy:** not set; the dev server's inline refresh preamble would need exceptions. Revisit with a production run mode.
- **Gate and CI commands:** the owner adds `npm --prefix web ci` and the AD-12 scripts to the `sdlc-commands` block and product jobs to `ci.needs` by owner PR once `web/` is on `main` (T-8, ADR 0021).
- **Cross-tab sync:** out of scope (FR-6.AC-8); no `storage` event listener.
- **Component internals and CSS layout:** owned by the stories and DESIGN.md.
