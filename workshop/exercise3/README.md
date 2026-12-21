# Northwind Energy – Agentic Harness

The same Northwind app as before, now with a harness around the agent. The model is unchanged. The harness makes the safe, best-practice decisions for you.

## Quick start

```bash
npm install
claude
```

## Try it

Type one prompt and watch:

> Add a contact form that lets customers request a callback.

The agent plans and designs the change, then asks you a few questions about what the customer should see or do. After that it builds, tests, security-reviews, scores and release-checks the change by itself, then reports. Everything it decided is written to `docs/plans/`, in one file for this feature.

## The harness

| Layer | File | What it does |
|---|---|---|
| Context | `AGENTS.md` | Project layout, engineering rules and the instruction to decide instead of ask |
| Permissions | `.claude/settings.json` | Build, test, format and the skill scripts run without prompts. `git` and edits to the harness and standards are denied. The session runs on Sonnet |
| Hooks | `.claude/hooks/` | `typecheck.mjs` typechecks every TypeScript edit. `record-change.mjs` logs every changed file. `run-gates.mjs` reruns the gates when the agent stops and sends it back if they fail |
| Skills | `.claude/skills/` | One skill per SDLC phase plus `deliver-feature`, which runs them all. See [SKILLS.md](SKILLS.md) |
| Subagents | `.claude/agents/` | `security-reviewer` and `test-auditor` check the work in their own context on Opus, a different model than the builder. Without Opus access, set `model: inherit` |
| Standards | `docs/standards/` | Definition of done and severity scale that the skills gate against |
| Tests | `package.json`, `vite.config.ts` | Vitest and Testing Library, already configured |

## Where to look afterwards

- `docs/plans/<feature>.md` shows every phase, every decision and every failed round.
- `docs/plans/<feature>.changed-files.txt` and `<feature>.gates.txt` were written by the harness, not the agent. Compare them with what the plan claims.
- `src/` and the `*.test.*` files show what was built and proven.
- `CHANGELOG.md` shows the release note.
