---
title: "Product Brief: Todo Trial"
status: final
created: 2026-12-16
updated: 2026-12-16
author: Pompiliu (Analyst)
source: docs/initial-spec.md (v1, 2026-12-16)
---

# Product Brief: Todo Trial

## Executive Summary

Todo Trial is a one-page to-do list that runs in the browser. A person adds tasks, ticks them off,
deletes them, and finds the list unchanged after a reload. There is no account, no server and no
network traffic: the list lives in the browser's `localStorage` on the user's own computer.

The product is deliberately tiny because its real job is to trial an automated agent team end to
end, from this brief through PRD, architecture, stories, code, review and tests. A small, fully
specified product keeps the focus on whether the factory delivers working, tested software, not on
product discovery. When a product question is ambiguous, the team picks the simplest option that
keeps the demo working.

## The Problem

One person wants a quick list of things to do on one computer. Existing to-do apps ask for an
account, sync to a server, or bring far more features than the job needs. The user wants to open a
page, type, tick, and close it, and to find the list again next time.

For the owner, the second problem is proving the agent team. The product has to be small enough to
finish in one run and concrete enough that "it works" can be checked in a browser and by tests.

## The Solution

A single page with an input, an Add button and a list:

- **Add (UJ-1, F-1):** type a task and press Enter or Add. It appears at the bottom of the list.
  The title is trimmed and must be 1 to 200 characters; otherwise an error message is shown and
  nothing is added.
- **Complete (UJ-2, F-3):** tick a task to mark it done (struck through); untick to reopen it.
- **Delete (UJ-3, F-4):** remove a task with its delete button.
- **Keep (UJ-4, F-6):** the list survives a reload. If the stored data cannot be read, the app
  starts with an empty list instead of failing.
- **See what is left (F-2, F-5):** tasks show in the order they were added, and a counter shows
  how many are still open, for example "2 tasks left".

The README tells the owner how to see it: a "Run it on your computer" section gives the exact
commands, the URL to open and example input, and a test checks that those commands still work
(F-RUN).

## What Makes This Different

It does not compete with to-do apps, and the brief does not claim a moat. What sets it apart is
what it leaves out: no sign-in, no server, no data leaving the browser. As a trial, its value is
that every requirement can be checked, so the agent team's output is easy to judge.

## Who This Serves

- **The end user:** one person, on their own browser and computer, who wants a list without
  setting anything up. Success means the four journeys work and the list is still there tomorrow.
- **The owner:** the person running the agent-team trial. Success means the pipeline produces a
  working app with passing tests and a README that shows how to run it, without manual fixes.

## Success Criteria

- UJ-1 to UJ-4 work in current Chrome, Firefox and Safari.
- The test commands pass: unit and component tests, plus one end-to-end test that covers UJ-1 to
  UJ-4.
- The README's "Run it on your computer" commands work as written, and a test proves it (F-RUN).
- Accessibility meets the WCAG 2.2 AA basics: labelled input, full keyboard use, visible focus,
  and an error message that screen readers announce.
- The page loads in under 1 second on a laptop.
- The app makes no network calls at runtime.

## Scope

**In:** F-1 to F-6 and F-RUN, as listed above; local use only (`npm run dev`).

**Out:** accounts, sync between devices, due dates, priorities, editing a task's title, filters,
drag-and-drop reordering, dark mode, and deployment to a public host.

## Constraints

- No server, no database and no network calls at runtime; no external systems.
- No personal data beyond the task titles the user types, and those stay in the browser.
- Few dependencies, all pinned.
- The technology is already chosen; see `addendum.md` for the decisions to carry into the PRD and
  architecture.

## Risks and Unknowns

- **`localStorage` limits:** storage can be disabled, full or cleared by the browser. The spec
  covers unreadable data (start empty). The brief assumes a failed write is handled the same
  simple way: the app keeps working for the session and does not crash. [ASSUMPTION]
- **Multiple tabs:** two open tabs can overwrite each other's list. The spec does not cover this;
  the brief assumes the last write wins and no sync between tabs. [ASSUMPTION]
- **Error message behaviour:** the brief assumes the error clears on the next valid add or once the
  user edits the input, and that a whitespace-only title counts as empty. [ASSUMPTION]

## Vision

There is no product roadmap; the product stops at v1 by design. If the trial succeeds, the lasting
result is a proven agent pipeline that can take on larger products. Todo Trial remains its
reference run.
