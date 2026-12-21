---
name: 4-verify-tests
description: Independently audits the tests written during the build. Confirms every acceptance criterion is traced to a passing test, fills gaps and missing negative cases, runs a mutation sanity check, records an accessibility checklist and writes a test report. Use when asked to check, add or improve tests, prove a change works or check coverage of requirements.
metadata:
  version: "1.0"
  phase: verify
  leadership-question: "Can we prove it works?"
  artifact: docs/plans/<slug>.md, section Test report
  gate: every criterion traced to a passing test
---

# Verify with tests

Evidence that each requirement holds, not a coverage number. `3-build-feature` writes the tests as it builds. This phase checks them independently and closes the gaps.

- Entry: the plan's Build log shows every criterion built, each with a test.
- Exit: `trace.mjs` exits 0 and the whole test suite passes.

## Procedure

1. Tests run with `npm test`. Vitest, Testing Library and jsdom are already configured (see `docs/adr/0001-test-stack.md`).
2. Delegate the audit to the `test-auditor` subagent, or use the run the orchestrator already started. It runs in its own context on a different model than the builder, so the tests are not checked by the agent that wrote them. Give it the slug. It finds missing negative and boundary cases, fills the gaps, runs a mutation check per criterion with `scripts/mutate.mjs` and walks `references/accessibility-checklist.md`.
3. Do not take its report on trust. Run both checks yourself and fix until both pass. Do not run `mutate.mjs` again: the auditor's tables are the evidence.

   ```
   npm test
   node .claude/skills/4-verify-tests/scripts/trace.mjs <slug>
   ```

4. Every mutation that `mutate.mjs` reports as NOT CAUGHT in the auditor's first run, and still not caught in its survivors run, is a gap. Add the missing test, or send it back to `3-build-feature`.
5. Append `assets/test-report-section.md` to `docs/plans/<slug>.md` and fill it with your own command output and the auditor's mutation and accessibility results. Do not edit other sections.

## Gotchas

- A test that cannot fail, asserts nothing or is skipped is not proof. Rewrite or replace it.
- `trace.mjs` counts a criterion only when `[AC-n]` is in an `it`, `test` or `describe` title, and fails on any `.skip`, `.only`, `.todo` or `.fails`. Use a literal title, not a template, so it can see the ID.
- Judge the `[AC-n]` tests here. A failing `*.security.test.*` proof belongs to `5-secure-review`.
- Flag any test that breaks the "Write tests" rules in `3-build-feature`, and fix it.
- The accessibility rows that need a browser belong to `4b-verify-in-browser`. Record them as "See Browser check". "Not checked" is an honest result for anything else that needs a screen reader. Do not mark an accessibility item Pass without evidence. Keyboard operation, labels, error announcement and focus are proven by tests.
