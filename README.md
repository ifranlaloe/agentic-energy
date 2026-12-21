# AI-enabled Software Delivery – Session 2 workshop

Facilitator repository for the Session 2 hands-on session. Session 1 ended with a code review of the AI-built portal in which security scored terribly, and one question: how do we increase trust in the features AI delivers? Session 2 answers it with a harness around the agent. Participants give one prompt on the Northwind Energy portal, and the harness plans, builds, tests, security-reviews and release-checks the change, with checks the agent cannot skip or lower.

Session 1 instructions, including environment setup: [`instructions/session1/`](instructions/session1/README.md).

*Northwind Energy is a fictional product created for workshop purposes only.*

## Repository structure

| Path | Contents |
|---|---|
| `workshop/exercise3/` | The Session 2 project: Northwind app plus the harness (`AGENTS.md`, settings, hooks, skills, subagents, standards) |
| `instructions/session1/` | Session 1 instructions and the environment setup shared by both sessions |
| `workshop/exercise1/`, `workshop/exercise2/` | Session 1 starting states |
| `FACILITATOR.md` | Delivery guide and recovery scenarios |
| `setup-environment.ps1`, `setup-environment.sh`, `scripts/` | Per-user installers for Node.js, Git and VS Code |
| `calculator/` | Smoke-test app that verifies the environment |

## Before the session

- Participant machines are [set up](instructions/session1/README.md#environment-setup): Node.js 22.12+ LTS (or 24+), Git and VS Code.
- Claude Code is installed and signed in, and `claude` runs in a terminal.
- Participants have Opus access. The `security-reviewer` and `test-auditor` subagents run on Opus so a different model checks the builder's work. Without Opus access, set `model: inherit` in `workshop/exercise3/.claude/agents/`.

## Run the exercise

Share `workshop/exercise3/` with participants. They open that one folder in VS Code and run:

```bash
npm install
claude
```

Then type one prompt:

> Add a contact form that lets customers request a callback.

The agent writes requirements and a design, then asks a few questions about what the customer sees or does. That is the only checkpoint. After the answers it builds, tests, security-reviews, scores and release-checks the change by itself, then reports.

```
plan -> design -> [you: functional review] -> build -> verify tests -> secure review -> scorecard -> runbook -> release check
```

## How the harness builds trust

Security was the weak spot in Session 1, so it gets the most scrutiny.

- **Proven, not argued:** every acceptance criterion needs a passing `[AC-n]` test, and skipped tests do not count.
- **Independent security review:** the change is checked against an OWASP ASVS checklist, a scanner and `npm audit`. The `security-reviewer`, a different model than the builder, proves each finding with a failing `[SEC-n]` test.
- **A hard gate:** an open Critical, High or Medium finding blocks the release verdict.
- **The agent cannot lower the bar:** it is denied edits to the standards and the harness-written files. Hooks record every changed file and rerun the gates when it stops.

## What to look at afterwards

- `docs/plans/<feature>.md` shows every phase, decision and failed round.
- `docs/plans/<feature>.changed-files.txt` and `<feature>.gates.txt` are written by hooks, not the agent. Compare them with what the plan claims.
- `src/` and the `*.test.*` files show what was built and proven.
- `CHANGELOG.md` holds the release note.

## Learn more

- [`workshop/exercise3/README.md`](workshop/exercise3/README.md): the harness layers and what each one does
- [`workshop/exercise3/SKILLS.md`](workshop/exercise3/SKILLS.md): one skill per delivery phase, and how the harness keeps the builder from grading its own work
