# 0030. Run the app only locally on the Vite dev server at `http://127.0.0.1:5173/`, with no infrastructure stage

- **Status:** Accepted
- **Date:** 2026-12-16
- **Deciders:** Loredan (Architect)
- **Stage / story:** stage 4 (architecture), run 20261216-200653-full
- **Rules touched:** S-13, T-8, I- rules (not applicable); FR-7, NFR-3

## Context

The spec says there is no infrastructure stage and the app runs locally with `npm run dev` (spec §9, §10). The README, Playwright's `webServer` and the Vite config must agree on one URL (FR-7.AC-2). The PRD assumes the dev server listens on `localhost` only (S-13). The factory's `terraform_plan` gate exists for products with infrastructure.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| A. Vite dev server on loopback port 5173, `strictPort` | What the spec says; one fixed URL | Dev-mode bundle, larger than a build |
| B. `vite build` + `vite preview` as the run mode | Production bundle | Two steps in the README; not what the spec names |

## Decision

Option A. `vite.config.ts` sets `server.host: '127.0.0.1'`, `server.port: 5173`, `server.strictPort: true`; the URL is `http://127.0.0.1:5173/` in the README, Playwright and tests. The IPv4 loopback literal is used instead of the name `localhost`, which Node may resolve to `::1` while a browser tries `127.0.0.1`; it is still loopback-only, as the PRD's S-13 assumption requires. No `infra/` folder, no deployment, no deploy or health-check workflows. `npm run build` must still succeed as a check. The `terraform_plan` gate does not apply to the product; the product's commands join the `sdlc-commands` block and CI only by owner PR once `web/` is on `main` (T-8, ADR 0021).

## Consequences

- If port 5173 is taken, `npm run dev` fails clearly instead of moving to another port the README does not name.
- The `infrastructure.md` rules have nothing to govern for this product.

## Compliance

S-13: the server binds only the loopback address `127.0.0.1`, so nothing is exposed to a network; no TLS or public ports are involved.
