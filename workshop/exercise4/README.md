# Northwind Energy – Energy insights

The Northwind app from exercise 3 with its foundation in place: customers log in, see only their own contract, and a small backend checks every action. The same harness delivers the next feature.

## Quick start

```bash
npm install
npx playwright-mcp install-browser chrome-for-testing
npm run dev
```

- `npm install` also installs the Playwright MCP server, which the agent uses to check its work in a browser.
- The second command downloads the browser that server drives. Run it once, it takes about 600 MB on disk.

Cannot download it? Skip the second command and use the Chrome already on your machine: in `.mcp.json`, change `"chromium"` to `"chrome"`.

While the agent checks a page, a Chrome window opens so you can watch. On a machine without a display, add `"--headless"` to the `args` in `.mcp.json`.

Open http://localhost:5173 and log in with `demo@northwind.example` / `Northwind-Demo-2026`. The backend runs inside `npm run dev` and keeps its data in memory, so a restart resets it.

Then start the agent in a second terminal:

```bash
claude
```

Type `/mcp` to check that `playwright` is connected.

## Exercise

Type this prompt:

```text
As a customer, I want to see insights about my energy use, so that I understand how much I use and what it costs me.

Done when:
- I find it on a new Insights page after I log in
- it is built from my usage in the seed data
- it shows my usage and cost over time as charts
- it points out something useful, such as my highest month or a trend
```

The agent plans and designs the change, then asks you up to four questions about what the customer should see or do. Answer them. After that it builds, tests, security-reviews, scores and release-checks the change by itself.

## The harness

The harness is the one from exercise 3: `AGENTS.md`, `.claude/` (settings, hooks, skills and subagents) and `docs/standards/`. See [SKILLS.md](SKILLS.md). Exercise 4 adds a browser: the `browser-checker` subagent drives Chrome through the Playwright MCP server and measures keyboard flow, focus, contrast and touch targets on every page the change touches.

## Where to look afterwards

- `docs/plans/<feature>.md` shows every phase, every decision and every failed round, one file per prompt. `customer-login.md` is the run that built the foundation.
- `docs/plans/<feature>.changed-files.txt` and `<feature>.gates.txt` were written by the harness, not the agent. Compare them with what the plan claims.
- `docs/playwright/` has the screenshots the browser checker took, linked from the Browser check section of the plan.
- `src/` and the `*.test.*` files show what was built and proven.
- `CHANGELOG.md` shows the release notes.
