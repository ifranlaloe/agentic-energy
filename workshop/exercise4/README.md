# Northwind Energy – Energy insights

The Northwind app from exercise 3 with its foundation in place: customers log in, see only their own contract, and a small backend checks every action. The same harness delivers the next feature, now with a browser to check its work in.

## Starting the agent

1. Open a terminal in the `agentic-energy` folder.
2. Go to the exercise folder: `cd workshop/exercise4`
3. Install the dependencies: `npm install`
4. Install the browser the agent checks its work in: `npx playwright-mcp install-browser chrome-for-testing`
5. Start the agent: `claude`
6. Type `/mcp` and check that `playwright` is connected.

- `npm install` also installs the Playwright MCP server, which lets the agent drive the browser. Step 4 downloads that browser once, about 600 MB on disk.
- Cannot download it? Skip step 4 and use the Chrome already on your machine: in `.mcp.json`, change `"chromium"` to `"chrome"`.
- While the agent checks a page, a Chrome window opens so you can watch. On a machine without a display, add `"--headless"` to the `args` in `.mcp.json`.

The demo customer is `demo@northwind.example` with password `Northwind-Demo-2026`.

## Exercise

### 1. Add energy insights

Type this prompt:

```text
As a customer, I want to explore my energy use and costs over time, so that I understand what drives my bill.

Done when:
- I find it on a new Insights page after I log in, and its figures come from the backend, which only ever returns my own
- I can switch the charts between usage and cost, and zoom from my year to months, days and the 15-minute readings of a day
- I can point at or select a period and see its exact figures, and how it compares with the period before it
- it explains in plain language what stands out, such as my highest day, my busiest time of day or a rising trend
- it stays quick with a year of 15-minute readings, works on my phone and with the keyboard only, and copes with having little or no history
```

The agent plans and designs the change, then asks you up to four questions about what the customer should see or do. Answer them. After that it builds, tests, browser-checks, security-reviews, scores and release-checks the change by itself, which takes a while.

Watch the terminal for four moments:

- the single stop where it asks you about what the customer sees or does. It never asks a technical question
- the `test-auditor`, `browser-checker` and `security-reviewer` starting together. What is each one doing?
- the Chrome window that opens and works through the page by itself
- the Stop hook feedback when the agent tries to finish. Did the harness ever send it back?

### 2. While it works, discover the harness

The run takes 15 to 25 minutes. The harness is the one from exercise 3, plus a browser. Use the run to explore what is new: first the map, then the quiz.

#### What is new in the harness

| Layer | File | What it does |
|---|---|---|
| Browser | `.mcp.json` | Connects the agent to a browser through the Playwright MCP server |
| Permissions | `.claude/settings.json` | Names the browser actions that run without prompts |
| Subagents | `.claude/agents/` | A fourth subagent that checks the work in the browser, in its own context on Opus |
| Skills | `.claude/skills/` | A browser phase between the test audit and the security review. See [SKILLS.md](SKILLS.md) |
| Evidence | `docs/playwright/` | Screenshots of the pages the change touches |

### Quiz

Open the harness and answer the questions below. The location column says where to look and the hint says what to look for. For each answer, write one line and where you found it.

| # | Layer | Question | Location | Hint |
|---|---|---|---|---|
| 1 | Browser | How does the agent get a browser, and where may it go? | `.mcp.json` | A hidden file in the project root names the server and the command that starts it. Look at what the command limits |
| 2 | Permissions | Which browser actions can the agent take without asking you? | `.claude/settings.json` | Look for the entries that start with `mcp__playwright__` |
| 3 | Subagents | Why can the browser checker not fix what it finds? | `.claude/agents/` | Compare the tools list at the top of its file with what the builder needs to change code |
| 4 | Skills | What does the browser check measure that the tests cannot? | `.claude/skills/` | Find the skill with `browser` in its name. It has a folder of snippets that run in the page |
| 5 | Skills | When does the browser check say Not checked instead of Pass? | `.claude/skills/` | The same skill ends with gotchas. Ask what a Pass needs |
| 6 | Skills | When is the browser check skipped? | `.claude/skills/` | The skill with the number 0 starts the reviewers together. Look for a condition on one of them |
| 7 | Skills | What does the browser check do in a second round? | `.claude/skills/` | Ask what happens after a fix has gone back to the builder, and why a full re-walk would be a problem |
| 8 | Skills | What does a failed browser check do to the release? | `.claude/skills/` | The release phase gives a verdict. Look for the sentence that separates a failure from a known gap |
| 9 | Plans | What did the browser check find in this run? | `docs/plans/`, `docs/playwright/` | The plan has a section named after the check, one per round. The images are in the other folder |
| 10 | All | Which part of the harness would you remove first to make the run faster? | None | Take every layer from exercise 3 plus the browser, and ask what each protects you from. Then look at which step took longest in the terminal |

## Investigate the evidence

The agent's summary is a claim. The harness leaves evidence next to it. Check it yourself.

| Open | Do this | You learn |
|---|---|---|
| `docs/plans/<feature>.md` | Find a decision the agent made without asking you. Look for a `(round 2)` section: which check sent the agent back, and was only that re-measured? | What it decided, and what failed before it passed |
| `docs/playwright/` | Open a screenshot and find the measurement in the Browser check section that belongs to it | What the browser saw, and the number behind it |
| the running app | Run `npm run dev` in a second terminal, open http://localhost:5173 and log in as the demo customer. Use Insights with the keyboard only, then at 390 pixels wide | Whether the measurements match what a person sees |
| `src/server/` | Find the endpoint that serves the readings. Where does it get the customer from: the session or the request? | Where "only my own" is enforced |
| `docs/plans/<feature>.gates.txt` and `<feature>.changed-files.txt` | The harness wrote both, not the agent. Compare the list with `git status --short`, ignoring `docs/plans/` | Whether the review scope was complete, and what the hooks can and cannot see |
| `src/` and `CHANGELOG.md` | Skim the tests next to the code and read the release note | What shipped, and what it is tested against |

Then discuss: what did the browser find that the tests did not, and which claim in the agent's summary would you still verify yourself?
