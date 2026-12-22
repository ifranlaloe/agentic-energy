# Northwind Energy – Agentic Harness

The same Northwind app as before, now with a harness around the agent and a small backend that serves one fixed customer, without login. The model is unchanged. The harness makes the safe, best-practice decisions for you.

## Starting the agent

1. Open a terminal in the `agentic-energy` folder.
2. Go to the exercise folder: `cd workshop/exercise3`
3. Install the dependencies: `npm install`
4. Start the agent: `claude`

## Exercise

### 1. Fix the foundation

Type this prompt:

```text
As a customer, I want to log in and see only my own contract, so that my details stay private.

Done when:
- every action I take is checked on the backend
- the security findings in `docs/reviews/exercise3-baseline-review.md` are fixed. The review predates the backend, so skip the findings about the fake API
- there is a demo customer I can log in with, and you tell me the login
```

The agent plans and designs the change, then asks you up to four questions about what the customer should see or do. Answer them. After that it builds, tests, security-reviews, scores and release-checks the change by itself, which takes a while.

Watch the terminal for three moments:

- the single stop where it asks you about what the customer sees or does. It never asks a technical question
- the `test-auditor` and `security-reviewer` starting together. What is each one doing?
- the Stop hook feedback when the agent tries to finish. Did the harness ever send it back?

### 2. While it works, discover the harness

The run takes 15 to 20 minutes. Use it to explore the harness: first the map, then the quiz.

#### The harness

| Layer | File | What it does |
|---|---|---|
| Context | `AGENTS.md` | Project layout, engineering rules and the instruction to decide instead of ask |
| Permissions | `.claude/settings.json` | Build, test, format and the skill scripts run without prompts. Edits to the standards and the harness-written files are denied. The session runs on Sonnet at medium effort |
| Hooks | `.claude/hooks/` | `typecheck.mjs` typechecks every TypeScript edit. `record-change.mjs` logs every changed file. `run-gates.mjs` reruns the gates when the agent stops and sends it back if they fail |
| Skills | `.claude/skills/` | One skill per SDLC phase plus `0-deliver-feature-orchestrator`, which runs them all. See [SKILLS.md](SKILLS.md) |
| Subagents | `.claude/agents/` | `security-reviewer`, `test-auditor` and `dependency-reviewer` check the work in their own context on Opus at medium effort, a different model than the builder. `test-auditor` and `security-reviewer` run in parallel. `dependency-reviewer` vets each new library before it is installed. Without Opus access, set `model: inherit` |
| Standards | `docs/standards/` | Definition of done and severity scale that the skills gate against |
| Tests | `package.json`, `vite.config.ts` | Vitest and Testing Library, already configured |

### Quiz

Open the harness and answer the questions below. The location column says where to look and the hint says what to look for. For each answer, write one line and the file you found it in.

| # | Layer | Question | Location | Hint |
|---|---|---|---|---|
| 1 | Context | How does the agent know when to start the feature delivery procedure? | `AGENTS.md`, `.claude/skills/` | One file tells it what to do with a request to build something. Every skill opens with a description of when to use it. Note the name of the skill it starts |
| 2 | Skills | What does the procedure do when a phase fails? | `.claude/skills/` | The names are numbered, and one skill has the number 0 |
| 3 | Hooks | What runs when the agent tries to stop? | `.claude/settings.json`, `.claude/hooks/` | Hooks hang on events: after a tool is used, and when the agent stops. Follow the second one to the checks it runs |
| 4 | Permissions | Which files can the agent not edit? | `.claude/settings.json` | Look for the word `deny`, then ask why those files |
| 5 | Subagents | Which subagents check the work? | `.claude/agents/` | One file per agent. The top of each file says what it is for and when it is used |
| 6 | Skills | What must a security finding have before it counts? | `.claude/skills/`, `.claude/agents/` | Find the skill about security and the agent that does the attacking |
| 7 | Skills | When does a test count as proof of an acceptance criterion? | `.claude/skills/` | The test phase has scripts. One of them reads test titles |
| 8 | Standards | What does "done" require? | `docs/standards/` | Two short documents define the bar |
| 9 | Plans | What has the agent decided without asking you? | `docs/plans/` | The agent keeps a notebook, one file per feature. It appears about a minute into the run |
| 10 | All | Which part of the harness would you remove first to make the run faster? | None | Ask what each layer in the harness table protects you from |

## Investigate the evidence

The agent's summary is a claim. The harness leaves evidence next to it. Check it yourself.

| Open | Do this | You learn |
|---|---|---|
| `docs/plans/<feature>.md` | Find a decision the agent made without asking you. Would you have chosen differently? Look for a `(round 2)` section: which check sent the agent back? | What it decided, and what failed before it passed |
| `docs/plans/<feature>.mutations.json` | Pick one entry. Apply its `find` and `replace` by hand, run `npm test -- <test file>`, then undo your change | A test fails, so the tests can fail |
| a `*.security.test.ts` file | Read one `[SEC-n]` test and run it with `npm test -- <file>` | What an attacker cannot do, proven by a run |
| `docs/plans/<feature>.gates.txt` and `<feature>.changed-files.txt` | The harness wrote both, not the agent. Compare the list with `git status --short`, ignoring `docs/plans/` | Whether the review scope was complete, and what the hooks can and cannot see |
| `src/` and `CHANGELOG.md` | Skim the tests next to the code and read the release note | What shipped, and what it is tested against |

Then discuss: which claim in the agent's summary would you still verify yourself, and which layer would you add so that you do not have to?
