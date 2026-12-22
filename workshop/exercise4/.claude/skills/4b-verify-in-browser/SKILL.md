---
name: 4b-verify-in-browser
description: Proves in a real browser what component tests cannot see, on every page a change adds or touches. An independent browser-checker measures the keyboard-only flow, visible focus, text contrast, touch targets and console errors. Use after the build of any UI change, or when asked for an accessibility or browser check.
metadata:
  version: "1.0"
  phase: verify
  leadership-question: "Does it work for a real person in a real browser?"
  artifact: docs/plans/<slug>.md, section Browser check
  gate: no Fail on a page or component the change adds or touches
---

# Verify in the browser

Measurements, not opinions. `4-verify-tests` proves behaviour in jsdom. This phase opens the change in Chrome and settles the accessibility rows that jsdom cannot see. It never edits code. Fixes go back through `3-build-feature`.

- Entry: the plan's Design lists a page the change adds or touches. With no UI change, append a Browser check section that says "Not applicable: no UI change" and stop.
- Exit: a Browser check section with a result for each browser item on each page in scope, and a screenshot per page and width in `docs/playwright/`.

## Procedure

1. The browser comes from the Playwright MCP server in `.mcp.json`. If its tools are missing, record every item as Not checked with that reason and continue. Never install anything during the run.
2. Delegate to the `browser-checker` subagent with the slug, or use the run the orchestrator already started. It runs in its own context on a different model than the builder, and measures with the snippets in `references/browser-checks.md`.
3. Check that every screenshot the report names exists in `docs/playwright/`. Do not take a Fail on trust. Reproduce each one with the same snippet and keep it only when the numbers match. Start the app with `scripts/serve.mjs` and stop it with `scripts/serve.mjs stop`.
4. Append `assets/browser-check-section.md` to `docs/plans/<slug>.md` and fill it with the checker's results, linking each screenshot. Do not edit other sections.

## Later rounds

When a fix has gone back through `3-build-feature`, re-check only what failed:

- Send the `browser-checker` the open failures as they were recorded, each with its id, route, width, element, and measured and required value. Never tighten one or add a check of your own. It re-measures exactly those and runs the regression pass from `references/browser-checks.md`.
- A failure that the regression pass finds means the fix broke something. If a measurement passes but the problem the item describes is still visible, the checker reports that as a note. A note starts no new round. Record it as a known gap.
- Append `## Browser check (round n)` with the re-checked items and the regression result. For the rest, write "Passed in round 1, not re-measured".

## Gotchas

- A Pass needs a measurement. "Looks fine" is Not checked. A screenshot is for people and never replaces one.
- Contrast over a gradient or an image cannot be measured. Record it as Not checked with the element, not as Pass.
- Judge what the change adds or touches. Record a failure on an untouched page or component as a Pre-existing note. It never blocks release.
- The browser can open only `http://localhost:5199`. The checker starts and stops its own server there, so it never collides with your `npm run dev`.
- A page that does not open is a failed run, not a pass.
