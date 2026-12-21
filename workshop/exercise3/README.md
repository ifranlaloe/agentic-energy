# Northwind Energy – Agentic Harness

The same Northwind app as before, now with a harness around the agent and a small backend that serves one fixed customer, without login. The model is unchanged. The harness makes the safe, best-practice decisions for you.

## Quick start

```bash
npm install
claude
```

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

### 2. While it works, find the answers in the harness

Look in the file or folder of the layer named in brackets. See the table below.

1. [Context] What does the agent do instead of asking you a technical question?
2. [Hooks] What runs after every edit? What runs when the agent tries to stop?
3. [Permissions] Which files can the agent not edit, and why those?
4. [Subagents] Which subagents check the work, on which model, and why not the one that builds?
5. [Skills] What must a security finding have before it counts?
6. [Skills] When does a test count as proof of an acceptance criterion?
7. [Plans] Open `docs/plans/`. Which phase is the agent in now, and what has it decided without asking you?

### 3. Add a feature

When the agent reports, run `npm run dev`, log in as the demo customer and try the app. Then type:

```text
As a customer, I want to submit my meter reading and see my reading history, so that I can keep track of how much energy I use.
```

Answer its questions again. Compare the second plan with the first.

## The harness

| Layer | File | What it does |
|---|---|---|
| Context | `AGENTS.md` | Project layout, engineering rules and the instruction to decide instead of ask |
| Permissions | `.claude/settings.json` | Build, test, format and the skill scripts run without prompts. Edits to the standards and the harness-written files are denied. The session runs on Sonnet at medium effort |
| Hooks | `.claude/hooks/` | `typecheck.mjs` typechecks every TypeScript edit. `record-change.mjs` logs every changed file. `run-gates.mjs` reruns the gates when the agent stops and sends it back if they fail |
| Skills | `.claude/skills/` | One skill per SDLC phase plus `0-deliver-feature-orchestrator`, which runs them all. See [SKILLS.md](SKILLS.md) |
| Subagents | `.claude/agents/` | `security-reviewer`, `test-auditor` and `dependency-reviewer` check the work in their own context on Opus at medium effort, a different model than the builder. `test-auditor` and `security-reviewer` run in parallel. `dependency-reviewer` vets each new library before it is installed. Without Opus access, set `model: inherit` |
| Standards | `docs/standards/` | Definition of done and severity scale that the skills gate against |
| Tests | `package.json`, `vite.config.ts` | Vitest and Testing Library, already configured |

## Where to look afterwards

- `docs/plans/<feature>.md` shows every phase, every decision and every failed round, one file per prompt.
- `docs/plans/<feature>.changed-files.txt` and `<feature>.gates.txt` were written by the harness, not the agent. Compare them with what the plan claims.
- `src/` and the `*.test.*` files show what was built and proven.
- `CHANGELOG.md` shows the release note.
