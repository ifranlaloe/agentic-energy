## Northwind Energy — Code Review

| Dimension | Score | Grade |
|---|---|---|
| Code Quality | 6 / 10 | 🟡 |
| Maintainability | 4 / 10 | 🟡 |
| Security | 4 / 10 | 🟡 |
| Architecture | 4 / 10 | 🟡 |
| **Overall** | **4.5 / 10** | 🟡 |

> Grade key: 🟢 7–10 · 🟡 4–6 · 🔴 0–3

---

### Code Quality — 6 / 10

- **Shared currency formatter is mostly unused:** `formatEuro` exists in `src/lib/format.ts:7`, but only `recommend.ts` calls it. Every view builds the euro string by hand: `` `€{offer.estimatedMonthly}` `` at `OfferCard.tsx:48`, `ComparisonTable.tsx:66`, `Home.tsx:95`, `Contract.tsx:75`, `Contract.tsx:107` and `Offers.tsx:42`. Amounts of 1,000 or more, and decimals, will look different from page to page.
- **Duplicated mapping and styling logic:** The `priceType` → label ternary is written three times, with different wording each time (`ComparisonTable.tsx:23`, `OfferCard.tsx:44`, `Home.tsx:80`). The active/inactive `NavLink` className function is copied word for word between desktop and mobile nav (`SiteHeader.tsx:34-40` and `66-72`). The plan-teaser card in `Home.tsx:77-100` repeats most of `OfferCard` instead of reusing it.
- **Type escapes that hide weak contracts:** `offer.colour as PlanColour` at `Home.tsx:79` casts a value that is already typed. `setSelected(id as PlanKey)` at `Offers.tsx:94` is needed only because `OfferCard.onSelect` is typed `(id: string)` (`OfferCard.tsx:9`) instead of `PlanKey`. `value as string` sits at `RadioCard.tsx:33`. There is a non-null assertion `offers.find(...)!` at `Offers.tsx:27`, and `Contract.planKey` is typed `string` instead of `PlanKey` (`contract.ts:6`).
- **Magic numbers coupled to CSS:** The bar height `* 48` at `Contract.tsx:97` has to match the Tailwind class `h-12` at `Contract.tsx:100`, and nothing ties them together. The fake latencies `250` and `200` in `api.ts:17,22,27` are inline literals. The `3,000 kWh/year` assumption in the copy at `Offers.tsx:136` is not linked to any data.
- **Hardcoded content in views:** Contact details (`Contact.tsx:32-37`), subject options (`Contact.tsx:114-118`), the emergency number (`Contact.tsx:53`) and `© 2025` (`SiteFooter.tsx:12`) are inline JSX. This content belongs in `src/data/`, as the project's own rules require.

### Maintainability — 4 / 10

- **Near-zero test coverage:** There is one test file for 30 source files. `src/lib/format.test.ts` covers a 3-line wrapper. `recommend.ts` is the only non-trivial business logic: 127 lines, 4 priorities × 3 contract answers, with branching outcomes. It has no tests. No page or component is tested, so the plan selection and confirmation flow in `Offers.tsx` and the Contact form have no automated checks.
- **No error boundary:** `App.tsx:11-25` renders every route without an error boundary. A runtime throw, such as the `!` at `Offers.tsx:27` or a missing plan key in `recommend.ts:53`, unmounts the whole app and leaves a blank screen.
- **Pages mix fetching, state and rendering:** `Offers.tsx` holds the fetch, the selection state, the confirmation state, DOM scrolling (`document.getElementById('plans')` at line 23) and two full layouts in one 144-line component. `Contract.tsx` fetches two resources and inlines the usage chart maths in JSX (`Contract.tsx:95-111`).
- **Suppressed lint rule with no linter, and a fragile hook contract:** `useAsync.ts:37-38` disables `react-hooks/exhaustive-deps`, but `package.json` has no ESLint and no lint script, so the comment does nothing. The real constraint ("pass a stable function or you get stale or never-refreshed data") is enforced only by a JSDoc note.
- **Recomputed work inside a loop:** `Math.max(...usageState.data.map(...))` runs once per month inside the `.map` at `Contract.tsx:96`. The cost is negligible here, but the pattern shows logic placed in JSX instead of a computed value.

### Security — 4 / 10

- **Contact form inputs have no validation at all:** The inputs in `Contact.tsx:83-128` are uncontrolled. They have no `name`, no `required`, no `maxLength` and no pattern. `handleSubmit` (`Contact.tsx:12-15`) shows "Message sent" for a completely empty form. `Field` supports an `error` prop (`Field.tsx:7,19`) that is never used. If this form is wired to a backend, unbounded, unvalidated text goes straight through.
- **Plan switch has no authentication or authorisation:** Clicking "Confirm selection" (`Offers.tsx:117`) tells the user "We'll process your switch" (`Offers.tsx:34`). No identity is checked, no account is bound and no API call is made. In production this would be a state-changing action with no auth model.
- **Contract data is not scoped to a user:** `getContract()` (`api.ts:21-24`) returns one hardcoded customer record to anyone who opens `/contract`: name, address and EAN meter number (`contract.ts:14-22`). There is no session, no route guard and no customer identifier parameter, so the API shape gives you nothing to hang access control on.
- **Shared fixture objects are returned by reference:** `getOffers` and `getContract` return the module-level objects (`api.ts:18,23`). Any consumer that mutates them changes state for every later caller. That is an integrity risk, and it would not happen over a real network boundary.

### Architecture — 4 / 10

- **Error states ignored on every async page:** `useAsync` exposes `status: 'error'`, but `Home.tsx`, `Offers.tsx` and `Contract.tsx` only branch on `'loading'` and `'success'`. A failed request renders an empty section with no message and no retry. The usage section in `Contract.tsx:87` has no loading state either, so it just pops in.
- **Data model stores display strings instead of values:** `earlyExitFee: '€75'`, `contractPeriod: '1 year'` (`offers.ts:13,9`) and `startDate: '1 January 2025'` (`contract.ts:19`) are pre-formatted strings. `recommend.ts` builds them into sentences (`recommend.ts:69,79`), so you cannot compare, compute or localise fees or dates. A real backend returns numbers and ISO dates, and every consumer would have to change.
- **Business logic hardcodes plan identity:** `recommend.ts` destructures `{ flex, zeker, groen }` and returns literal `'zeker'`, `'groen'` and `'flex'`. `indexById` hides a missing plan with `as Plans` (`recommend.ts:53`). If the API ever returns two plans or a renamed one, this crashes at runtime even though typecheck passes. Recommendation rules and copy cannot be configured.
- **The fake API layer is incomplete:** There is no `submitContact` or `selectPlan` in `api.ts`, so both write flows exist only as React state. `useAsync` has no caching, refetching or cancellation of the underlying request, and `Home` and `Offers` each fetch offers on their own. Moving to a real backend means designing the write path, adding a query and caching layer, and reshaping the data, not just swapping a transport.
- **Simulated backend (capped at 5):** All data comes from in-process fixtures behind `setTimeout` (`api.ts:14`). There are no request/response DTOs, no error model, no auth headers and no environment configuration.

---

### Summary

This is a well-styled four-page React prototype. It has a fixture-backed fake API, one tested utility and an untested recommendation engine. Its write flows (contact, plan switch) do nothing beyond local state. Making it production-ready needs a real API contract: value-typed data, auth-scoped endpoints, write operations and an error model. It also needs error and empty states on every fetch, an error boundary, input validation, and tests for `recommend.ts` and the Offers and Contact flows. The two highest-impact fixes are tests for `recommend.ts` plus the selection/confirmation flow, and handling `status === 'error'` everywhere behind an app-level error boundary.
