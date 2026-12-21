---
name: 3-build-feature
description: Implements the design in the plan one acceptance criterion at a time, writing each criterion's test first, following Northwind conventions, running typecheck, format and maintainability checks after every slice, and keeping a build log. Use when asked to implement, add, build or change a feature in the app.
metadata:
  version: "1.0"
  phase: build
  leadership-question: "Is the work flowing to plan?"
  artifact: docs/plans/<slug>.md, section Build log
  gate: maintainability check clean and tests passing
---

# Build feature

Build exactly what the design says, in small verified slices.

- Entry: the plan has Requirements and Design sections. If not, use `1-plan-requirements` and `2-design-solution` first.
- Exit: every criterion implemented with a passing `[AC-n]` test, `check-maintainability.mjs` reports no findings, build log complete.

## Procedure

1. Append `assets/build-log-section.md` to `docs/plans/<slug>.md`. You may keep updating your own section while you build. Do not edit other sections.
2. Re-read the criteria and the design's traceability table. Build in this order: types and data, pure logic, hooks and API, UI, wiring (route in `src/App.tsx`, link in `SiteHeader`).
3. Before you install any library for a solved problem, delegate to the `dependency-reviewer` subagent with the package, the version and what you need it for. Install only on an Approve verdict, with `--save-exact`. Then run `npm audit --omit=dev` and remove the package if a Critical or High advisory shows. Record the verdict in the build log under New dependencies.
4. Work one criterion at a time, test first:
   - write the test for the criterion, named `[AC-n] behaviour`, and run `npm test` to see it fail for the right reason
   - implement until it passes. The typecheck hook runs on every edit. Fix every error before continuing
   - `npm run format`
   - `node .claude/skills/3-build-feature/scripts/check-maintainability.mjs`, then fix every finding and run it again
   - update the build log row for that criterion with its test file
5. If the design cannot be followed, take the closest safe alternative that still meets the criteria and record the deviation and the reason in the build log. Never deviate silently.
6. Run `npm test` for the whole suite. Report each criterion as met or not met, with the file that implements it and the test that proves it.

Read `references/test-patterns.md` before writing the first test. Read `references/forms-and-validation.md` before building any form. Read `references/maintainability.md` when a slice grows past one screen or a component starts doing two jobs.

## Write maintainable code

The next developer should understand a change without asking you. `6-verify-scorecard` grades these same points.

- Name things for what they mean: `callbackRequest`, not `data`. A name that needs a comment is the wrong name.
- Keep components under 150 lines and functions to one job.
- Put fetching in `src/lib/` and state in hooks. Components only render.
- Extract magic strings and numbers into named constants. Move copy and fixtures into `src/data/`.
- Type every boundary: props, API results, form values. No `any`. Narrow `unknown` before use.
- Use early returns and guard clauses instead of nested `if` blocks.
- Handle loading and error states explicitly for every async call.
- Remove dead code and unused imports before reporting done.
- Do not add comments that restate the code. Leave existing comments as they are.
- When the same logic appears a second time, extract a shared helper or component.

## Write tests

A test proves one acceptance criterion. Write it before the code, so it fails first and you know it can fail.

- One behaviour per test, named `[AC-n] behaviour`. With `it.each`, put the ID in a literal `describe` title so traceability can find it.
- Arrange, act, assert, with no section comments.
- Test pure logic such as validators and formatters directly. Test components the way a user does: render, act, assert what is visible.
- Query by role and label, never by class name or test id.
- Cover the unhappy paths and the boundaries of every criterion, not only the happy path. `references/test-patterns.md` lists the input cases.
- Client tests mock `src/lib/api.ts` with `vi.mock` and use `findBy*` queries. Backend tests call the app through `src/server/testing/apiTestClient.ts`. Never sleep.
- Assert on behaviour, not implementation. No whole-page snapshots.
- Never throw in a test. Use assertions. Never commit `.only` or `.skip`.
- Never write a credential as a string literal in a test. The security scan flags it. Keep demo credentials in one shared fixture, such as `src/test/demoCustomer.ts`, and import it.
- Each test sets up its own state and uses meaningful data such as `emma@example.com`.
- Do not write tests for coverage alone.

## Gotchas

- Styling is Tailwind CSS v4. Use `brand-*` colours such as `bg-brand-700`, never raw hex values.
- Format money with `formatEuro` from `src/lib/format.ts`. Never inline it.
- Components in `src/components/ui/` take a `className` prop. Compose classes with `cn` from `src/lib/cn.ts`.
- A page that is not registered in `src/App.tsx` and linked from `SiteHeader` is unreachable.
- A hook records every file you change in `docs/plans/<slug>.changed-files.txt`, and the security review and release check use that as their scope. Still list each file in the build log; a mismatch is flagged.
- In a fix round, add a `### Fix round n` subsection to your build log with the failure, the cause and the change. Never rewrite earlier rows.
- Use a library for a solved problem instead of writing it yourself, and vet it first as step 3 says.
