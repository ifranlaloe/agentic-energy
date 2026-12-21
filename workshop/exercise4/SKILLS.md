# SDLC skills

One skill per phase of the software delivery lifecycle, each answering the question leadership asks at that phase. `0-deliver-feature-orchestrator` runs them all from a single request. Every skill reads the plan so far, appends one section to `docs/plans/<slug>.md` and passes an automated gate. The harness makes the technical decisions and records them in the plan. Skills follow the [Agent Skills](https://agentskills.io/specification) format and are named `<step>-<phase>-<capability>`, so the folder listing reads as the lifecycle.

| Step | Leadership question | Skill | Section appended to the plan | Gate |
|---|---|---|---|---|
| 0 Orchestrate | Can we go from idea to a safe, shippable change with no hand-holding? | `0-deliver-feature-orchestrator` | Runs steps 1 to 8 | Verdict is Ready |
| 1 Plan | Are we building the right thing? | `1-plan-requirements` | Requirements | Validator passes |
| 2 Design | Is the approach sound and reversible? | `2-design-solution` | Design, with the user's functional answers, plus `docs/adr/` when needed | Every criterion mapped to files |
| 3 Build | Is the work flowing to plan? | `3-build-feature` | Build log, with each criterion's test written first | Maintainability check clean and tests passing |
| 4 Verify | Can we prove it works? | `4-verify-tests` | Test report, from the `test-auditor` subagent's audit | Every criterion traced to a passing, enabled test |
| 4b Verify | Does it work for a real person in a real browser? | `4b-verify-in-browser` | Browser check, measured in Chrome by the `browser-checker` subagent, with screenshots in `docs/playwright/` | No Fail on a page the change touches |
| 5 Secure | What risk are we taking on? | `5-secure-review` | Security review, each finding proven by a failing test from `security-reviewer` | No open Critical, High or Medium |
| 6 Verify | How good is what we built? | `6-verify-scorecard` | Scorecard | Informs the verdict |
| 7 Operate | Can we run it and recover fast? | `7-operate-runbook` | Runbook | Every failure mode complete |
| 8 Release | Is it safe to ship? | `8-release-readiness` | Release readiness, plus `CHANGELOG.md` | All gates pass |

## Flow

```
1-plan -> 2-design -> [you: functional review] -> 3-build -> 4-verify-tests -> 4b-verify-in-browser -> 5-secure -> 6-scorecard -> 7-runbook -> 8-release
```

There is one human checkpoint. In the design, the harness asks at most four questions about what the customer sees or does, each with a recommended answer. It never asks a technical question or for approval. When a check fails, the harness goes back to `3-build-feature`, fixes the cause and runs the check again, at most twice. Each rerun appends a round, so the plan shows the failure and the fix. If something still fails, the plan says so in the verdict.

## Trust: the builder does not grade its own work

| Guarantee | How it is enforced |
|---|---|
| The human sets the product direction | The functional review in `2-design-solution`. Answers are recorded in the Design section |
| Tests are audited by someone else | `test-auditor` runs in its own context on Opus, the builder on Sonnet |
| Accessibility is measured, not assumed | `browser-checker` (Opus) drives a real browser through the Playwright MCP server and reports contrast ratios, target sizes and focus results as numbers |
| Security findings are proven, not argued | `security-reviewer` (Opus) proves each finding with a failing `[SEC-n]` test |
| New libraries are vetted by someone else | `dependency-reviewer` (Opus) checks each package before it is installed. The builder installs only on Approve, pins the exact version and runs `npm audit` |
| Review scope is complete | A hook records every changed file. The builder's log is cross-checked against it |
| Gates really ran | A Stop hook reruns the gates and writes `<slug>.gates.txt`. A failure sends the agent back |
| Skipped tests do not count | `trace.mjs` needs `[AC-n]` in a test title and fails on `.skip`, `.only`, `.todo` and `.fails` |
| The agent cannot lower the bar | Edits to `.claude/`, `docs/standards/` and the harness-written files are denied |
| Failures stay visible | Reruns append rounds and never edit earlier ones |

## Standards

- `docs/standards/definition-of-done.md`: what done means, with the evidence for each line
- `docs/standards/severity.md`: one scale for findings, defects and incidents

## How each skill is built

- `SKILL.md` holds the procedure and gotchas. Detail loads on demand from `references/` and `assets/`.
- Scripts in `scripts/` do the deterministic checks: requirements validation, maintainability, security scan, test traceability, mutation checks and release gates. They are Node scripts, so they run on Windows and macOS.
- Every skill has entry and exit criteria and an automated check.
- A check that did not run counts as failed.
