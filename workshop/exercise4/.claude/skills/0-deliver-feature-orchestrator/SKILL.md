---
name: 0-deliver-feature-orchestrator
description: Takes a feature request from idea to a release-ready change by running every SDLC skill in order on one plan, deciding and recording each technical choice itself, asking the user functional questions once at design, and fixing what the checks find. Use when asked to build, add, change or replace functionality in the app, or to deliver something end to end.
metadata:
  version: "1.1"
  phase: all
  leadership-question: "Can we go from idea to a safe, shippable change with no hand-holding?"
  artifact: docs/plans/<slug>.md
  gate: release readiness verdict is Ready
---

# Deliver feature

Run the whole lifecycle from one request. The user sets the product direction and the harness does the rest: stop once, in the functional review of `2-design-solution`, and nowhere else. Pick the safest option that meets the requirements and record every decision in the plan.

## Procedure

1. Run these skills in order, each appending its section to the same plan, `docs/plans/<slug>.md`:
   1. `1-plan-requirements`
   2. `2-design-solution`, including its functional review with the user
   3. `3-build-feature`
   4. `4-verify-tests`, then `4b-verify-in-browser` when the change touches a page
   5. `5-secure-review`
   6. `6-verify-scorecard`
   7. `7-operate-runbook`
   8. `8-release-readiness`
2. The audit, the browser check and the attack are independent, so start the `test-auditor`, the `browser-checker` and the `security-reviewer` together as soon as the build is done: one Agent call each in one message, all in the background, each with the slug. Skip the `browser-checker` when the change touches no page. Wait for all of them, then run `4-verify-tests`, `4b-verify-in-browser` and `5-secure-review` on their reports. Those skills use these runs and do not delegate again.
3. Fix loop: if `4-verify-tests` or `4b-verify-in-browser` fails, `5-secure-review` reports an open Critical, High or Medium finding, or `8-release-readiness` says Not ready, go back to `3-build-feature`, fix the cause, and run the failing phase again. Try at most two rounds per phase. A repeated `4b-verify-in-browser` re-checks only what failed, exactly as it was recorded. Never tighten a check or add one in a fix round. If a fix changed code after `6-verify-scorecard` ran, run `6-verify-scorecard` again.
4. If a phase still fails after two rounds, continue to the end with the honest verdict and list the blockers. Do not hide a failure.
5. Finish with a summary of at most ten lines: what was built, the release verdict, the functional choices the user made, the technical decisions you made, the scorecard overall, and the path of the plan.

## Gotchas

- Ask the user only in the functional review, or when the request cannot be interpreted at all. Never ask for approval between phases, and never ask a technical question.
- Never report a check as passed when it did not run.
- A skill that is run again appends a new round of its section, `## <Section> (round n)`, below the earlier one. It never edits an earlier round or another skill's section, so the plan shows what failed before it passed.
- The harness records every changed file in `docs/plans/<slug>.changed-files.txt` and, when you stop, runs the gates itself and writes `docs/plans/<slug>.gates.txt`. If they fail, you are sent back to fix the cause. While the `security-reviewer` is still adding `[SEC-n]` proof tests, a failing gate run is expected: wait for every subagent before you act on it.
