# Plans

One file per change, `docs/plans/<slug>.md`, where the slug is short and kebab-case. `1-plan-requirements` creates it. Every later skill appends its own section at the end and never edits another skill's section. A skill that is run again appends a new round, `## <Section> (round n)`, and never edits an earlier one, so the plan keeps what failed before it passed. Use the Edit or Write tool for this, not shell redirection. The file records what was decided and why.

Two files next to the plan are written by the harness, not the agent, and the agent is denied from editing them:

| File | Written by | Contents |
|---|---|---|
| `<slug>.changed-files.txt` | `record-change.mjs` hook, on every edit | Every file changed for this plan. The review scope |
| `<slug>.gates.txt` | `run-gates.mjs` hook, when the agent stops | The gate results with a timestamp |

The `test-auditor` also leaves `<slug>.mutations.json` here, the list of mutations it ran with `mutate.mjs`.

| Section | Appended by | Gate |
|---|---|---|
| Requirements | `1-plan-requirements` | Validator passes |
| Design | `2-design-solution` | Every criterion mapped to files. Functional choices answered by the user |
| Build log | `3-build-feature` | Maintainability check clean and tests passing |
| Test report | `4-verify-tests` | Every criterion traced to a passing test |
| Browser check | `4b-verify-in-browser` | No Fail on a page the change touches |
| Security review | `5-secure-review` | No open Critical, High or Medium |
| Scorecard | `6-verify-scorecard` | Informs the verdict |
| Runbook | `7-operate-runbook` | Every failure mode complete |
| Release readiness | `8-release-readiness` | All gates pass |

Each section starts with a `## ` heading and sub-points use `###` and `####`. Acceptance criteria are `#### AC-n` headings, and tests refer to them as `[AC-n]`.
