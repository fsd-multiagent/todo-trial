# Epic 1 Context: Walking skeleton — start the app and add a task

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

A fresh clone starts with the README commands, the page loads with no outbound requests, and the user can add tasks, see them in insertion order and see how many are left. Everything later (reject feedback, toggle/delete, persistence, cross-browser e2e) builds on this skeleton, its tooling and its test harness.

## Stories

- Story 1.1: Scaffold the web app and its tooling
- Story 1.2: Add a task and see it in the list with a counter
- Story 1.3: "Run it on your computer" README section and end-to-end harness

## Requirements & Constraints

- Add: type a title, press Enter or activate Add; title trimmed, 1–200 chars; focus stays in the input after add; new task appended in insertion order.
- List shows title, checkbox and delete button per row; titles are plain text and wrap; empty list shows only input, Add and "0 tasks left".
- Counter reads "0 tasks left" / "1 task left" / "N tasks left", updates on every change, is not a live region.
- README has a "Run it on your computer" section with exact commands, prerequisite, URL and example input; an automated test keeps it identical to what the e2e test uses.
- No network calls at runtime (own origin only; no external fonts/CDNs/analytics); titles never logged; no cookies.
- Dependencies exact-pinned with a committed lockfile; runtime deps only React and React DOM; no HIGH/CRITICAL findings.
- Vitest + Testing Library for non-browser ACs; test names contain the AC ids they cover; build, lint and test run without a shell from the repo root.
- Accessibility basics: labelled input, keyboard operation in visual order, visible focus, AA contrast.

## Technical Decisions

- No starter template; `web/` scaffolded by hand: Vite + React 19 + TypeScript `strict`, Node 24 in `engines` and `.nvmrc`. Pin the current stable of every tool exactly; install with `npm ci`.
- Functional core, imperative shell. Layers: `domain/` (pure, imports nothing outside itself) ← `storage/` (only code naming `localStorage`) ← `state/` (`useTasks`) ← `ui/`; `main.tsx` mounts `<App />`. ESLint import rules enforce the directions.
- `useTasks()` is called once in `App` and owns `Task[]`; derived values (open count) are computed on render. Hook API: `{ tasks, add(raw): TitleResult, toggle(id), remove(id) }`.
- All changes go through `applyAction(tasks, action)`. Initial state is `useState(loadTasks)`; handlers compute `next` from a ref, call `saveTasks(next)`, then `setTasks(next)`. Never save inside a state updater (StrictMode double-runs them).
- `Task = { id: number; title: string; done: boolean }`; new id = max id + 1 (or 1); React key = id. Storage key `todo-trial.tasks.v1`; `loadTasks` never throws and returns `[]` on any defect; `saveTasks` swallows errors.
- `validateTitle(raw)` returns `{ ok: true; title } | { ok: false; error: 'empty' | 'too-long' }`; length is `string.length`. All user-visible strings live in `domain/messages.ts` (`counterText`, `checkboxLabel`, `deleteLabel`, error messages).
- ESLint bans: `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`; `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon` in `web/src/`; `console.*` in `src/`. Flat config with typescript-eslint and react-hooks; Prettier defaults.
- Vite dev server on `127.0.0.1:5173` with `strictPort: true`; app URL `http://127.0.0.1:5173/` everywhere.
- npm scripts: `dev`, `build`, `typecheck`, `lint`, `format:check`, `test` (Vitest once), `test:e2e` (Playwright); run from the repo root as `npm --prefix web run <script>`.
- Tests: `*.test.ts(x)` beside source, Vitest + jsdom, components rendered in `<StrictMode>`. One e2e spec `web/e2e/journeys.spec.ts` (chromium, firefox, webkit). `web/e2e/run-config.ts` exports `readmeCommands` (`cd web`, `npm ci`, `npm run dev`), `devCommand`, `appUrl`; `web/e2e/readme.test.ts` (node env) checks the README against them; Playwright uses `reuseExistingServer: false`.
- Focus: `App` owns the only `inputRef`, passed to `AddForm`; input uses `autoFocus`; no other `.focus()` calls.
- Conventions: one component per file, PascalCase; no global store, context or router; one CSS file `web/src/ui/app.css` with design tokens as custom properties; dependency additions need an ADR or story justification; architecture decisions need an ADR.
- Not in scope: deployment/infrastructure; adding web commands to the `sdlc-commands` block or CI `needs` is an owner PR after `web/` lands on `main`.

## UX & Interaction Patterns

- Tokens as CSS custom properties; system font stack only; light theme only; no motion, shadows, hover-only controls or external assets.
- DOM order: `main` landmark wrapping a card; `h1` "Todo Trial"; add form; always-present `role="alert"` error region; `ul` named "Tasks"; counter `p`. `index.html` has `lang="en"` and `<title>Todo Trial</title>`.
- Add form: real `<form>`, visible label "New task" above a row with a growing input and the "Add" primary button; handled in script with no reload; Add never disabled; no `maxlength`.
- Task row: native checkbox, title as its `<label>`, then a "×" delete button (`aria-hidden` glyph, `aria-label` "Delete {title}"); checkbox name "Mark {title} as done"; rows divided by a 1 px line; titles wrap with `overflow-wrap: anywhere`.
- Focus ring visible on `:focus-visible` for every control; targets ≥ 44 px.
- One fluid column, max 40rem, no horizontal scroll at 320 px, works at 200% zoom.

## Cross-Story Dependencies

- 1.1 comes first; 1.2 and 1.3 depend on it and touch disjoint paths, so they can run in parallel.
- Epic 2 (reject, toggle, delete) and Epic 3 (persistence) build on 1.2's components and state; Epic 4 (full e2e) builds on 1.3's harness.
- Epics 2's stories share `web/src/ui/` and `web/src/domain/` files and serialize.
