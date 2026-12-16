---
name: Todo Trial
description: Plain, quiet visual identity for a one-page browser to-do list. Light theme only, system fonts, no external assets.
status: final
created: 2026-12-16
updated: 2026-12-16
author: Safta (UX Designer)
sources:
  - _bmad-output/planning-artifacts/prds/prd-todo-trial-2026-12-16/prd.md
  - docs/initial-spec.md
colors:
  page: '#F6F7F9'
  surface: '#FFFFFF'
  text: '#1F2328'
  text-muted: '#57606A'
  primary: '#1D5FBF'
  primary-hover: '#174C99'
  on-primary: '#FFFFFF'
  focus-ring: '#1D5FBF'
  control-border: '#6E7781'
  divider: '#D0D7DE'
  error: '#B3261E'
  error-surface: '#FDECEA'
typography:
  font-stack:
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  title:
    fontSize: 1.75rem
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.4
  small:
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: 4px
  md: 6px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '6': 24px
  '8': 32px
  content-max: 40rem
  target-min: 44px
components:
  page-container:
    maxWidth: '{spacing.content-max}'
    paddingInline: '{spacing.4}'
    paddingBlock: '{spacing.8}'
    background: '{colors.page}'
  card:
    background: '{colors.surface}'
    borderColor: '{colors.divider}'
    rounded: '{rounded.md}'
    padding: '{spacing.6}'
  text-input:
    background: '{colors.surface}'
    textColor: '{colors.text}'
    borderColor: '{colors.control-border}'
    borderColorInvalid: '{colors.error}'
    rounded: '{rounded.sm}'
    height: '{spacing.target-min}'
    paddingInline: '{spacing.3}'
    typography: '{typography.body}'
  button-primary:
    background: '{colors.primary}'
    backgroundHover: '{colors.primary-hover}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.sm}'
    height: '{spacing.target-min}'
    paddingInline: '{spacing.4}'
    typography: '{typography.label}'
  checkbox:
    size: 20px
    borderColor: '{colors.control-border}'
    checkedBackground: '{colors.primary}'
    checkmarkColor: '{colors.on-primary}'
    hitArea: '{spacing.target-min}'
  button-delete:
    background: transparent
    textColor: '{colors.text-muted}'
    textColorHover: '{colors.error}'
    borderColor: '{colors.control-border}'
    rounded: '{rounded.sm}'
    size: '{spacing.target-min}'
  task-row:
    minHeight: '{spacing.target-min}'
    gap: '{spacing.3}'
    paddingBlock: '{spacing.2}'
    dividerColor: '{colors.divider}'
    titleColor: '{colors.text}'
    titleColorDone: '{colors.text-muted}'
  error-message:
    textColor: '{colors.error}'
    background: '{colors.error-surface}'
    rounded: '{rounded.sm}'
    padding: '{spacing.2}'
    typography: '{typography.small}'
  counter:
    textColor: '{colors.text-muted}'
    typography: '{typography.small}'
  focus-indicator:
    outline: '2px solid {colors.focus-ring}'
    outlineOffset: 2px
---

# Todo Trial — Design Spine

Visual identity for Todo Trial. Behavior, states and flows live in [EXPERIENCE.md](EXPERIENCE.md); this file
owns how it looks. Both spines win over any mock. No UI system is inherited: the app is plain React with its
own CSS, so every value below is the full specification.

## Brand & Style

A tool, not a product launch. The page should look like a tidy sheet of paper: one white card on a light
grey page, dark text, one blue accent for the main action and for focus. No illustration, no icons beyond
the checkbox tick and the delete glyph, no animation, no gradients. Everything renders from local CSS and
system fonts, because the app makes no network requests (PRD NFR-4). There is one light theme; dark mode
is out of scope (PRD 6.2).

## Colors

All pairings below meet WCAG 2.2 AA (PRD NFR-2.AC-3, NFR-2.AC-6). Ratios are approximate and must be
confirmed by the automated axe check.

| Token | Use | Not used for | Contrast |
| --- | --- | --- | --- |
| `{colors.page}` | Page background behind the card | Text | — |
| `{colors.surface}` | Card, input and checkbox fill | — | — |
| `{colors.text}` | Heading, labels, open task titles | — | ~15:1 on surface |
| `{colors.text-muted}` | Done task titles, counter | Primary content of open tasks | ~6:1 on surface, ~5.7:1 on page |
| `{colors.primary}` | Add button fill, checked checkbox fill | Body text, decoration | white text on it ~6:1; ~6:1 against surface |
| `{colors.primary-hover}` | Add button hover and pressed | — | white text on it ~8:1 |
| `{colors.focus-ring}` | Focus outline on every control | — | ~6:1 on surface and page (≥3:1 required) |
| `{colors.control-border}` | Input, checkbox and delete button borders | Decorative dividers | ~4.5:1 on surface (≥3:1 required) |
| `{colors.divider}` | Lines between task rows, card edge | Any control boundary | decorative only |
| `{colors.error}` | Error text, invalid input border, delete hover | Anything that is not an error or destructive hint | ~6.5:1 on surface, ~5.9:1 on error-surface |
| `{colors.error-surface}` | Error message background | — | — |

Color is never the only signal: done is shown by the checked box and strike-through, errors by text, and
an invalid input by text plus `aria-invalid`, not only a red border.

## Typography

System font stack `{typography.font-stack.fontFamily}`; no web fonts (PRD NFR-4.AC-2).

| Role | Token | Where |
| --- | --- | --- |
| Page heading | `{typography.title}` | "Todo Trial" heading (`h1`) |
| Body | `{typography.body}` | Task titles, input text |
| Label | `{typography.label}` | "New task" label, Add button |
| Small | `{typography.small}` | Counter, error message |

Sizes are in `rem` so browser zoom and user font settings scale the whole page. Task titles wrap with
`overflow-wrap: anywhere` so a 200-character title with no spaces stays inside the card (PRD FR-2.AC-5).

## Layout & Spacing

One centred column, at most `{spacing.content-max}` wide, with `{spacing.4}` side padding so it fits
narrow windows down to 320 CSS px without horizontal scrolling. Inside the card, top to bottom:

1. Heading.
2. Add form: the "New task" label above a row holding the input (grows to fill) and the Add button.
3. Error message, directly below the form row, only when present.
4. Task list.
5. Counter, below the list.

Spacing uses the 4 px scale (`{spacing.1}`–`{spacing.8}`): `{spacing.6}` between the sections above,
`{spacing.2}` between label and input, `{spacing.3}` between controls in a row. Every interactive target
is at least `{spacing.target-min}` (44 px) in both dimensions, which exceeds the WCAG 2.2 AA target-size
minimum.

## Elevation & Depth

Flat. The card is separated from the page by colour and a 1 px `{colors.divider}` border, with no shadow.
Nothing overlaps anything: no dialogs, menus, toasts or tooltips.

## Shapes

Small, consistent radii: `{rounded.sm}` on inputs, buttons, checkbox and error message; `{rounded.md}` on
the card. No pills, no circles.

## Components

- **Card** — `{components.card}`: holds the whole app.
- **Text input** — `{components.text-input}`. Placeholder text is not used as the label; the visible
  label "New task" sits above it. When the last add was rejected, the border becomes
  `{colors.error}` and stays until the error clears.
- **Add button** — `{components.button-primary}`, text "Add". Hover and active use
  `{colors.primary-hover}`.
- **Task row** — `{components.task-row}`: checkbox, title (fills the remaining width, wraps), delete
  button, aligned to the top of the first title line. Rows are separated by a 1 px `{colors.divider}`
  line. Done state: title in `{colors.text-muted}` with `text-decoration: line-through`; the line uses
  the same colour so the text stays readable.
- **Checkbox** — native `<input type="checkbox">` styled with `{components.checkbox}` (or browser default
  with `accent-color: {colors.primary}`, whichever is simpler); the clickable area is padded to
  `{spacing.target-min}`.
- **Delete button** — `{components.button-delete}`: a square button showing "×" (or the word "Delete"),
  with the accessible name set in EXPERIENCE.md. Hover turns the glyph `{colors.error}`.
- **Error message** — `{components.error-message}`: one line of text on `{colors.error-surface}`.
- **Counter** — `{components.counter}`, plain text such as "2 tasks left".
- **Focus indicator** — `{components.focus-indicator}` on every focusable control, shown on
  `:focus-visible`; never removed with `outline: none` without this replacement.

## Do's and Don'ts

| Do | Don't |
| --- | --- |
| Use only local CSS and the system font stack | Load fonts, icon sets or styles from a CDN |
| Keep one accent colour, `{colors.primary}` | Add colours for priority, categories or status |
| Show done with checked box + strike-through + muted colour | Rely on colour alone, or hide done tasks |
| Keep the focus outline visible on every control | Remove outlines or use a focus style under 3:1 |
| Let long titles wrap inside the row | Truncate titles with an ellipsis or scroll the row |
| Keep the layout static | Add animation, transitions longer than 150 ms, or drag handles |
