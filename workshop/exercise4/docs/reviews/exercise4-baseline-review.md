## Northwind Energy: Code Review

| Dimension | Score | Grade |
|---|---|---|
| Code Quality | 6 / 10 | 🟡 |
| Maintainability | 6 / 10 | 🟡 |
| Security | 6 / 10 | 🟡 |
| Architecture | 5 / 10 | 🟡 |
| **Overall** | **5.7 / 10** | 🟡 |

> Grade key: 🟢 7–10 · 🟡 4–6 · 🔴 0–3

---

### Code Quality: 6 / 10

- **Currency formatting duplicated and bypassed:** `formatEuro` exists in `src/lib/format.ts:7`, but prices are still built by hand as `€{…}` in `OfferCard.tsx:48`, `ComparisonTable.tsx:66`, `Home.tsx:95`, `Contract.tsx:86` and `Contract.tsx:118`. The same plan is formatted two different ways depending on the page (for example `€1250` against `€1,250`).
- **Price-type label copied three times with different wording:** the `priceType === 'fixed'` / `'variable'` mapping is repeated in `ComparisonTable.tsx:23` ("Fixed"), `OfferCard.tsx:44` ("Fixed") and `Home.tsx:80` ("Fixed price"). This belongs on the offer data or in one helper.
- **Hardcoded copy and magic numbers outside `src/data`:** contact details are an inline array in `Contact.tsx:23-28`, even though `src/data/contact.ts` exists. The 3,000 kWh/year assumption is in `Offers.tsx:99`, "© 2025" is in `SiteFooter.tsx:12`, and the bar-height constant `48` in `Contract.tsx:108` silently depends on the `h-12` class two lines below it.
- **Dead UI surface:** `CardFooter` (`Card.tsx:35`), the Button variants `secondary`, `ghost` and `danger`, Button size `lg` (`Button.tsx:15-26`) and the Badge variants `green` and `red` (`Badge.tsx:14-17`) are never used anywhere in `src/`.
- **Reusable components ignored, plus pointless casts:** `OfferCard.tsx:84`, `PlanConfirmation.tsx:29` and `ContactForm.tsx:38` use raw `<button>` with one-off styling instead of `Button`. `Home.tsx:79` casts `offer.colour as PlanColour` on a value that already has that type, and `RadioCard.tsx:33` casts `value as string` instead of narrowing the prop type. `Home.tsx:110-136` has two near-identical quick-link blocks that should be one mapped component.

### Maintainability: 6 / 10

- **Core business logic has no tests:** `src/lib/recommend.ts` (127 lines of branching that decides which plan to recommend) and `PlanFinder.tsx` have no tests at all. `Offers.test.tsx` only covers card selection and confirmation. This is the code most likely to regress when an offer changes.
- **No linter configured:** `package.json` has no ESLint and the repo has no ESLint config. Yet `useAsync.ts:38` contains `// eslint-disable-next-line react-hooks/exhaustive-deps`, a suppression for a rule that never runs. The empty dependency array means the hook silently goes stale if a caller ever passes a closure.
- **No error boundary:** nothing in `App.tsx` catches render errors. A throw in any page, including the deliberate throw in `useSession` at `session.tsx:53`, blanks the whole app.
- **Test fixtures duplicated and misplaced:** `demoContract` in `src/test/renderWithSession.tsx:7` is a hand copy of the seed record in `src/server/data/customers.ts:18`. `validMessage` is redefined in `validation.test.ts`, `public.test.ts` and `input.security.test.ts`. Customer ids like `'cus_7f3a9c'` are repeated as literals across server tests. A store-capacity test sits in `session.test.ts:35`, which is not where anyone would look for it.
- **Pages mix fetching with large render trees:** `Contract.tsx` fetches two resources and renders a loading skeleton, an error state, two cards and an inline bar chart in one 130-line function. The chart works out `maxCost` inside the `.map` (`Contract.tsx:107`), recomputing it for every bar.

### Security: 6 / 10

- **Session cookie hardcoded as insecure:** `sessionCookieOptions.secure` is `false` (`session.ts:21`) and no environment switch exists. Deployed as is, the session cookie is sent over plain HTTP.
- **Sessions not production-grade:** `sessionMiddleware()` uses express-session's default `MemoryStore`, which express-session documents as unsuitable for production (it leaks memory and only works in one process). The signing secret is regenerated with `randomBytes(SECRET_BYTES)` on every start (`session.ts:27`), so every restart or second instance logs out all customers.
- **Rate limiting breaks behind a proxy:** `clientKey` keys on `req.ip` (`rateLimits.ts:15`) and `trust proxy` is never set. Behind a load balancer every client shares one IP, so 20 failed logins from anyone lock out every customer (`MAX_FAILED_LOGINS_PER_CLIENT`). That is a cheap denial-of-service against the login.
- **No HTTP security headers or CSRF token:** `createApp` (`app.ts:35`) sets no CSP, HSTS or frame protection. CSRF protection rests on `SameSite=Strict` plus the JSON content-type check in `requireJsonForWrites` (`app.ts:11`), with no token as a second layer.
- **Weak key derivation and committed credential material:** `deriveKey` calls `scrypt` with the Node default cost (N=16384, `password.ts:8`), below current OWASP guidance. The seed password hashes are committed in `customers.ts:17,42`, and the plaintext demo passphrase is in `src/test/demoCustomer.ts:2`. `logOut` ignores the error from `req.session.destroy` (`auth.ts:36`) and reports success even if the session was not destroyed.

### Architecture: 5 / 10

- **The backend cannot be deployed:** the Express app is only mounted inside the Vite dev server (`vitePlugin.ts:10`). `npm run build` produces static assets with no server entry point, so a production build has no API. With the in-memory `createStore` (`store.ts:19`) and no persistence, this counts as no real backend for production. The 5 cap applies.
- **Domain model shaped for display:** `Contract` (`data/contract.ts`) stores `startDate` and `endDate` as display strings like `'1 January 2025'`, and keeps both the display `plan` name and `planKey`. `switchPlan` has to keep them in sync by hand (`store.ts:44-48`). Dates can't be compared, localised or validated, and the same shape goes over the API unchanged.
- **Async failures render as empty pages:** `Home.tsx:75`, `Offers.tsx:62` and the usage section in `Contract.tsx:98` only handle `loading` and `success`. On `error` they show nothing, with no message and no retry. `useAsync` has no refetch at all.
- **Client session goes stale:** when a session expires on the server, `SessionProvider` (`session.tsx:24`) still reports `'authenticated'`. The header keeps showing "Log out" while `Contract.tsx:36` shows "could not be loaded". Nothing turns an API 401 into a session reset.
- **Recommendation logic tied to today's three plans and to UI copy:** `recommend.ts:64-127` destructures `{ flex, zeker, groen }` and hardcodes plan ids, so adding or renaming a plan breaks it at runtime. It also builds every user-facing sentence inline, so the decision rules can't be changed or translated without editing the logic. `PlanConfirmation.tsx:18` promises a confirmation email that nothing sends.

---

### Summary

This is a three-page React/Vite portal with a properly tested Express API: zod validation on both sides, scrypt hashing, rate limiting and server-side sessions. But that API only runs inside the dev server, keeps everything in memory, and has session and cookie settings that are unsafe outside localhost. Getting it to production means a standalone server entry with persistent storage, a production session store, an env-driven secret, `secure` cookies, `trust proxy` and security headers, plus a cleaned-up domain model and frontend error handling. The two improvements with the most impact are a deployable backend with real persistence and sessions, and consistent async error and session-expiry handling backed by tests for `recommend.ts`.
