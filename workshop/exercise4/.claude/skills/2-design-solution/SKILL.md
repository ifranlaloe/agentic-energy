---
name: 2-design-solution
description: Researches the codebase and appends a design to the plan with options, a decision by explicit rule, a requirement-to-file traceability table, a security and privacy pass and a rollback plan, plus an architecture decision record when warranted. Use after requirements exist, for any change touching more than one file, or when asked to plan, design or propose an approach.
metadata:
  version: "1.0"
  phase: design
  leadership-question: "Is the approach sound and reversible?"
  artifact: docs/plans/<slug>.md, section Design
  gate: every criterion mapped to files
---

# Design solution

Decide how to build it, and what it costs, before any code changes. Write designs, not implementations: signatures and types are fine, function bodies are not. Make every technical decision yourself and record why. Functional choices go to the user, once, in the functional review.

- Entry: `node .claude/skills/1-plan-requirements/scripts/validate-requirements.mjs <slug>` prints OK. If it does not, fix the Requirements section first.
- Exit: a Design section appended to the plan, passing the self-check.

## Procedure

Progress:
- [ ] 1. Build the reuse inventory
- [ ] 2. Generate options
- [ ] 3. Functional review with the user
- [ ] 4. Decide by rule
- [ ] 5. Write the design
- [ ] 6. Record an ADR if triggered
- [ ] 7. Self-check

1. Read `AGENTS.md`, the Requirements section and every file the change will touch or sit next to. List what can be reused: components, hooks, helpers, data.
2. Produce at least two options. One must be the smallest change that could satisfy every criterion.
3. Functional review. This is the only point in the lifecycle where you stop for the user.
   - Collect the open functional choices: every `(functional)` decision in the Requirements, plus every way the options differ in what the customer sees or does.
   - Ask them in one `AskUserQuestion` call, at most four questions. Phrase each from the customer's side, give 2 to 4 answers, and put the answer you would pick first, marked `(Recommended)`.
   - Never ask a technical question: components, state, validation, libraries and file layout are yours to decide.
   - If there is nothing functional to ask, do not ask. Record "No functional choices" and continue.
   - When an answer changes a criterion or the scope, run `1-plan-requirements` again to append a new round before you continue.
4. Decide by this rule: pick the option that meets every criterion and non-functional requirement with the fewest files, an established library over hand-written code for a solved problem, and the easiest rollback. Break ties toward the safer option. The user's functional answers are fixed inputs, not options to weigh.
5. Append `assets/design-section.md` to `docs/plans/<slug>.md` and fill every subsection, including the user's answers under Functional review. Do not edit other sections. Run the threat pass from `references/stride-quick-pass.md` for the security and privacy subsection.
6. Write an ADR in `docs/adr/` when the design introduces a new pattern, changes a data shape used by more than one module, or makes a security-relevant choice. Use `assets/adr-template.md` with `Status: Accepted`. The number is the highest existing one plus one.
7. Self-check:
   - every acceptance criterion appears in the traceability table
   - every functional choice has an answer and says whether the user chose it
   - every threat has a mitigation
   - loading, empty, error and success states are described
   - rollback is concrete

## Gotchas

- Use a well-maintained library for solved problems such as authentication, password hashing, sessions and validation. Name it, pin its exact version and record why in the design.
- Keep all browser data access behind `src/lib/api.ts`. A new endpoint goes in `src/server/routes.ts` and takes the customer id from the session.
- `Field` renders its `error` text but sets neither `aria-invalid` nor `aria-describedby`. A design that adds validation must change `Field`, and `Field` is shared. List every page that uses it under risks.
- `useAsync` runs once on mount. It does not suit submit actions. Design an explicit submit handler with a submitting state instead of reusing it.
