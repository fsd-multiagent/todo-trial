# 0029. Allow no outbound network code in the web app, enforced by lint and the end-to-end test, instead of a shared fetch client

- **Status:** Accepted
- **Date:** 2026-12-16
- **Deciders:** Loredan (Architect)
- **Stage / story:** stage 4 (architecture), run 20261216-200653-full
- **Rules touched:** C-5, C-12, S-1 to S-8, S-11; NFR-4, NFR-5

## Context

The spec says the app contacts no external system (spec §4, §8) and `docs/source-register.md` lists none. The standards ask that S-1 to S-8 be enforced in code through one shared client (C-12). With zero outbound calls, a client would be dead code (C-10); the real risk is a story or dependency adding a call, a web font or a CDN link.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. No network code at all; ESLint bans network APIs; e2e fails on any other-origin request | Enforced mechanically; no dead code | A future external system needs a new ADR first |
| B. Ship a shared client with an empty allow-list | C-12 satisfied literally | Dead code; invites use |
| C. Content-Security-Policy `connect-src 'self'` | Browser-enforced | The Vite dev server's inline refresh preamble needs CSP exceptions; the app runs only in dev mode |

## Decision

Option A. In `web/src/`, ESLint (`no-restricted-globals`, `no-restricted-properties` for `window.*`, `globalThis.*` and `navigator.sendBeacon`, `no-restricted-syntax` for the JSX attribute, `no-eval`, `no-implied-eval`, `no-console`) bans `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`, `console.*` and HTML-injection APIs (`dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`). `index.html` and CSS reference local files only (system font stack). The Playwright journey test records every request and fails on any origin other than the app's (NFR-4.AC-1). If an external system is ever approved, an ADR first creates `web/src/net/client.ts` as the only caller (C-12).

## Consequences

- NFR-4.AC-2 and AC-3 are checked by lint and by the e2e test, not by review alone.
- No CSP for now; revisit if a production build becomes the run mode.

## Compliance

S-1 to S-8 hold trivially: no external system is contacted, and the ban makes adding one a visible, reviewed change. NFR-5.AC-2: titles are never logged.
