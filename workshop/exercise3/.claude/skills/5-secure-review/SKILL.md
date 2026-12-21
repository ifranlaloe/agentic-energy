---
name: 5-secure-review
description: Reviews a change for security and privacy defects against an OWASP ASVS based checklist, has an independent reviewer prove each finding with a failing test, rates findings with the shared severity scale and writes a review with a pass or fail verdict. Never edits production code. Use after any change touching user input, forms, rendering, storage or dependencies, or when asked for a security review.
metadata:
  version: "1.0"
  phase: secure
  leadership-question: "What risk are we taking on?"
  artifact: docs/plans/<slug>.md, section Security review
  gate: no open Critical, High or Medium finding
---

# Secure review

Find real defects and prove them with a run, not an opinion. Never edit production code. Fixes go back through `3-build-feature`. The only writes are the `security-reviewer`'s proof tests and your section of the plan.

- Entry: `docs/plans/<slug>.changed-files.txt` exists. A hook writes it on every edit, so the scope does not depend on what the builder chose to log.
- Exit: a Security review section in the plan with a verdict. When you are run again, append a new round. Never edit an earlier round.

## Procedure

1. Scope: every file in `docs/plans/<slug>.changed-files.txt`, plus any file they import that handles user data. Note any file in that list that the Build log does not mention.
2. Run the scanner and treat each line as a lead, not a finding:

   ```
   node .claude/skills/5-secure-review/scripts/scan.mjs
   ```

3. Walk every row of `references/asvs-checklist.md` against the scoped code. Record Pass, Fail or Not applicable, with `file:line` evidence.
4. Dependencies: run `npm audit --omit=dev`. If the registry is unreachable, record "not run". Review any dependency added in the build log.
5. Privacy: list each personal data field, where it flows, whether it is stored, and whether it is logged.
6. Delegate the attack to the `security-reviewer` subagent with the slug and your leads, or use the run the orchestrator already started. It runs in its own context on a different model than the builder, and proves each finding with a failing `[SEC-n]` test.
7. Verify each finding yourself. Run its proof with `npm test -- <file>`, or rerun its command. Keep it only when the output shows the failure and you can state what the attacker does and gains. Discard anything you cannot show.
8. Rate each finding with `docs/standards/severity.md`. Add the CWE and a concrete fix.
9. Append `assets/security-review-section.md` to `docs/plans/<slug>.md` and fill it. Do not edit other sections. Verdict is Pass only with no open Critical, High or Medium finding. Low findings may stay open.

## Gotchas

- A clean scan does not mean secure. The scanner cannot see missing validation, so step 3 is the real review.
- Client-side validation is not a security control. The backend must check identity and input on every route, and input rendered back into the page is still an injection path.
- Do not inflate severity. A finding without an attacker action and an impact is a note, not a finding.
- Do not report style or maintainability here.
- Judge what the change introduces or touches. Record anything else as a Pre-existing note. A pre-existing note never blocks release.
- Medium findings block release, like Critical and High. List each with its fix so `3-build-feature` can apply it.
- A failing proof test stays in the suite, so the gates fail until `3-build-feature` fixes the cause. Never delete or skip it to get a Pass.
