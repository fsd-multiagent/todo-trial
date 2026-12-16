# Coding standard

- **Followed by:** Marghioala (Developer)
- **Verified by:** Filofteia (Code Reviewer)
- **Status:** stack rules set at stage 4 by Loredan (Architect), 2026-12-16.

## General

- **C-1** Implement only what the story's acceptance criteria ask for. Leave out extra features and unrelated refactoring.
- **C-2** Write tests first. Every acceptance criterion has at least one test that fails before the change and passes after it (see `testing.md`).
- **C-3** Public APIs are designed contract-first. Change the contract file first (for example an OpenAPI document), then regenerate servers and clients. Never edit generated code by hand. Todo Trial has no public API and no generated code; the only persisted format is the `localStorage` value in ADR 0027, and changing it needs a new key suffix and a new ADR.
- **C-4** Never put secrets, keys or tokens in code, tests, fixtures or logs. Configuration comes from environment variables.
- **C-5** Code specific to one external system lives only in that system's integration module. Other code never hard-codes an external system's name, URL or format. The list of external systems comes from configuration and `docs/source-register.md`.
- **C-6** The product's main domain rules live in `web/src/domain/` and are unit-tested: a task title is valid when, after `trim()`, its `length` is 1 to 200, otherwise the result is the error `empty` or `too-long` (never a thrown exception); stored data is loaded whole or not at all, so any invalid item gives an empty list (ADR 0026, ADR 0027).
- **C-7** Missing or invalid data is reported as missing. It is never replaced by a default that looks like a real value (`0`, an empty string, a guess).
- **C-8** Each call to an external system has its own timeout and error handling. When one fails, the response marks that part as failed and still returns the rest.
- **C-9** Logs record what happened, with identifiers and timings. They never contain an IP address, a client user agent, or other personal data.
- **C-10** Keep diffs small and focused. Don't leave dead code, commented-out code or TODOs without a story reference.
- **C-11** Before editing a folder, read its `CLAUDE.md` if it has one.
- **C-12** Every outbound call to an external system goes through one shared client, which enforces the rules in `security-compliance.md`. Integration modules never open their own connections.

## Stack rules: web app (`web/`)

Set by Loredan (Architect) at stage 4 (ADR 0026 to ADR 0030; architecture spine AD-1 to AD-13). Commands run from the repository root.

- **C-W1** Layers and imports: `domain/` (pure) ← `storage/` ← `state/` ← `ui/`; `domain/` uses no React, DOM, `window`, `localStorage`, `Date` or randomness; only `storage/` touches `localStorage`. Enforced by `npm --prefix web run lint` (`no-restricted-imports`, `no-restricted-globals`).
- **C-W2** State: `useTasks()` is the only owner of the task list; every change goes through `applyAction` and is saved synchronously in the event handler, never in an effect or a state updater. Checked by component tests and review.
- **C-W3** Titles are rendered as text only; `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` and `eval` are banned. Enforced by lint.
- **C-W4** No network APIs (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`) and no `console.*` in `web/src/`. Enforced by lint and the e2e other-origin request guard.
- **C-W5** User-visible and accessible strings come only from `web/src/domain/messages.ts`, worded as in the UX EXPERIENCE.md. Checked by component tests.
- **C-W6** TypeScript `strict: true`; `npm --prefix web run typecheck` passes.
- **C-W7** Prettier defaults; `npm --prefix web run format:check` passes.
- **C-W8** Dependencies: runtime only `react` and `react-dom`; every version exact; `web/package-lock.json` committed; installs use `npm ci`; each new dependency is justified in its story or an ADR.
