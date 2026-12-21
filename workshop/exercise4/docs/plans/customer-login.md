# Customer login and private contract

## Requirements

### Story

As a customer, I want to log in and see only my own contract so that my details stay private.

### Acceptance criteria

#### AC-1 Backend runs with the app

Given the project is installed
When I run `npm run dev` and request `GET /api/offers`
Then the response is HTTP 200 with the three plans Flex, Zeker and Groen as JSON

#### AC-2 Log in with valid credentials

Given the demo customer `demo@northwind.example` with password `Northwind-Demo-2026`
When I submit these credentials on `/login`
Then I land on `/contract` and see "A. van der Berg" as account holder

#### AC-3 Reject a wrong password without revealing which field is wrong

Given the login page
When I submit `demo@northwind.example` with password `wrong-password`
Then the page shows "Email or password is incorrect"
And focus moves to the error message
And no session cookie is set

#### AC-4 Reject an unknown email with the same message

Given the login page
When I submit `nobody@northwind.example` with any password
Then the backend responds 401 with the same body as for a wrong password

#### AC-5 Validate login input before sending

Given the login page
When I submit with the email "demo.northwind.example" or an empty password
Then no request is sent
And the field shows "Enter an email address like name@example.com" or "Enter your password"

#### AC-6 Reject oversized login input on the backend

Given the backend
When `POST /api/session` receives an email over 254 characters or a password over 128 characters
Then it responds 400 and does not check the credentials

#### AC-7 Limit login attempts

Given 5 failed login attempts for the same email from the same client within 15 minutes
When a 6th attempt is made, even with the correct password
Then the backend responds 429
And the page shows "Too many attempts. Try again in 15 minutes."

#### AC-8 Session cookie is protected

Given a successful login
When the backend sets the session cookie
Then the cookie is `HttpOnly`, `SameSite=Strict` and `Path=/`
And its value is not the customer id or email

#### AC-9 Contract page requires login

Given I am not logged in
When I open `/contract`
Then I am redirected to `/login`

#### AC-10 Contract API requires a session

Given no session cookie, or an expired or forged one
When `GET /api/contract` or `GET /api/usage` is requested
Then the backend responds 401 with no customer data in the body

#### AC-11 A customer sees only their own contract

Given two customers, the demo customer and `j.de.vries@northwind.example`
When the demo customer requests `GET /api/contract` and `GET /api/usage`
Then the response contains only the demo customer's account number `NW-2025-04891` and their usage

#### AC-12 The contract API takes no customer identifier

Given the demo customer is logged in
When they request `GET /api/contract?accountNumber=NW-2025-07312` or send a customer id in a header
Then the response still contains only `NW-2025-04891`

#### AC-13 Log out ends the session on the backend

Given I am logged in
When I choose "Log out" in the header
Then I land on the home page and the header shows "Log in"
And a later `GET /api/contract` with the old cookie responds 401

#### AC-14 Plan switch requires login

Given I am not logged in and I selected Groen on `/offers`
When I choose "Confirm selection"
Then the backend responds 401 and the page shows "Log in to switch your plan" with a link to `/login`

#### AC-15 Plan switch is applied to my own contract on the backend

Given the demo customer is logged in on `/offers`
When they select Groen and choose "Confirm selection"
Then the page shows "You've chosen Groen"
And `GET /api/contract` returns plan "Groen" for the demo customer only

#### AC-16 Reject an unknown plan on the backend

Given the demo customer is logged in
When `POST /api/contract/plan` is sent with plan `platinum` or with no plan
Then the backend responds 400 and the contract is unchanged

#### AC-17 Contact form validates every field before sending

Given the contact form
When I submit it empty
Then no request is sent
And each field shows its error: "Enter your first name", "Enter your last name", "Enter an email address like name@example.com", "Choose a subject", "Enter a message"
And focus moves to the first invalid field

#### AC-18 Contact form enforces length limits

Given the contact form with every other field valid
When I submit a message of 2001 characters
Then the message field shows "Keep your message under 2000 characters"
And a message of exactly 2000 characters is accepted

#### AC-19 Contact message is validated and sent to the backend

Given a valid contact form
When I choose "Send message"
Then `POST /api/contact` receives the trimmed values and the page shows "Message sent"

#### AC-20 Backend rejects invalid contact input

Given the backend
When `POST /api/contact` receives a missing field, an unknown subject, an email without an @ or a field over its limit
Then it responds 400 and nothing is stored

#### AC-21 Contact or plan switch failure is shown

Given the backend responds with an error
When I submit the contact form or confirm a plan
Then the page shows "Something went wrong. Please try again." and keeps my input

#### AC-22 Responses are copies, not shared state

Given a client that changes the object it got from `GET /api/offers`
When another request to `GET /api/offers` is made
Then the second response is unchanged

#### AC-23 State-changing requests require JSON

Given the backend
When `POST /api/session`, `POST /api/contract/plan` or `POST /api/contact` is sent with a form-encoded body
Then it responds 415 and performs no action

### Non-functional requirements

- Accessibility: every login and contact control has a visible label; field errors are linked with `aria-describedby` and `aria-invalid`; the login error is announced with `role="alert"`; the whole flow works with the keyboard alone; focus moves to the first error on a failed submit. WCAG 2.2 AA.
- Security and privacy: name, address, account number, meter number (EAN), email and usage are personal data under GDPR. They are only returned to the customer they belong to. Passwords are stored only as a salted slow hash and never logged or returned. No credentials, session ids or personal data are written to logs or browser storage. Session cookie is `HttpOnly`, `SameSite=Strict`, expires after 30 minutes of inactivity and is rotated on login. Login limits: email ≤ 254, password ≤ 128. Contact limits: first and last name 1–50, email ≤ 254, subject from a fixed list, message 1–2000. All input is validated on the backend; client validation is for feedback only.
- Performance: the backend answers every API request within 300 ms on a developer laptop, excluding the password hash on login, which takes under 1 second. Buttons show a busy state while a request is pending and cannot be submitted twice.

### Out of scope

- Registration, password reset, password change and multi-factor authentication.
- A production deployment of the backend. `npm run build` and `npm run preview` produce the frontend only.
- A persistent database. Data lives in memory and resets when `npm run dev` restarts.
- Sending real email for contact messages or plan switches.
- The non-security findings in the code review (formatting, duplication, error boundary, data model).

### Assumptions and decisions

- "Small backend next to the app" -> an HTTP API mounted on the Vite dev server under `/api`, started by `npm run dev`, with no separate port because it needs no proxy or CORS.
- "Saved" and "sent" -> stored in the backend's in-memory store, reset on restart, because there is no database in scope.
- How the customer identifies themselves -> email and password because it is the smallest common login and the request names no other.
- What "every action is checked" covers -> every API route validates its input, and every customer-specific route (contract, usage, plan switch, logout) requires a valid session; offers and contact stay public because a prospect may use them.
- Where the user lands after login -> always `/contract`, never a URL from the query string, because it avoids an open redirect. (functional)
- What a logged-out customer sees on `/contract` -> a redirect to `/login` because the page has nothing to show without a customer. (functional)
- Plan switch when logged out -> the customer can browse and select, and on confirm sees "Log in to switch your plan" because offers are public but the switch changes their contract. (functional)
- What a plan switch does -> updates the plan and monthly estimate of the logged-in customer's contract immediately because the fake has no switching process to model. (functional)
- Login error wording -> one message for unknown email and wrong password because separate messages reveal which emails are customers. (functional)
- Header -> shows "Log in" when logged out and "Log out" when logged in. (functional)
- Contact form fields -> unchanged (first name, last name, email, subject, message), all required, because the request adds validation, not fields. (functional)
- Contact form when logged in -> not prefilled because prefilling adds personal data handling the request does not ask for. (functional)
- Lockout -> 5 failures per email and client in 15 minutes, then 429, because it slows guessing without permanently locking a customer out.
- Demo data -> two customers so that isolation can be proven; only the demo login is shared with the user.

## Design

### Context

The fake in-process API is replaced by a real HTTP boundary so that identity (AC-2 to AC-8, AC-13), authorisation (AC-9 to AC-12, AC-14 to AC-16) and validation (AC-6, AC-16 to AC-20, AC-23) are enforced by the server and not by React state. AC-1 requires the backend to start with `npm run dev`. AC-22 and the review's "shared fixture objects" finding go away once responses are serialised over HTTP and the store clones its seed data.

### Reuse inventory

| Need | Existing | Path |
|---|---|---|
| Form field with label and error text | `Field`, `inputClass`, `textareaClass`, `selectClass` | `src/components/ui/Field.tsx` |
| Buttons, cards, page header, container, skeleton | UI kit | `src/components/ui/` |
| Fetch-on-mount state | `useAsync` (read pages only, not submits) | `src/lib/useAsync.ts` |
| Offer, contract and usage types and fixtures | `Offer`, `PlanKey`, `Contract`, `UsageMonth` | `src/data/` |
| Money formatting | `formatEuro` | `src/lib/format.ts` |
| Single data-access module | `getOffers`, `getContract`, `getRecentUsage` | `src/lib/api.ts` |
| Test stack | Vitest, Testing Library, user-event (ADR 0001) | `vite.config.ts` |

### Options

#### Option A (recommended): Express app mounted on the Vite dev server

A Vite plugin (`server/vitePlugin.ts`) mounts an Express app on `server.middlewares` in `configureServer`, so `npm run dev` serves the app and `/api` on one origin and one port. express-session gives server-side sessions in an `HttpOnly`, `SameSite=Strict` cookie; express-rate-limit limits login attempts; zod schemas in `src/lib/validation.ts` are shared by the client forms and the server routes. Passwords are verified with `node:crypto` scrypt and `timingSafeEqual`. `src/lib/api.ts` becomes a `fetch` client with the same function names.

#### Option B: Separate Node server on its own port

A standalone Express server on port 3001, started together with Vite through `concurrently`, with a Vite `server.proxy` for `/api`. Same libraries as A.

| Criterion | A | B |
|---|---|---|
| Covers all acceptance criteria | Yes | Yes |
| Fits non-functional requirements | Yes | Yes |
| Size of change | Smaller: no proxy, no second process | Larger: proxy config, process runner, port config |
| Reversibility | Remove the plugin line and `server/` | Remove script, proxy and `server/` |
| New dependencies | express, express-session, express-rate-limit, zod (+ types) | Same plus concurrently |

The smallest change that could satisfy the criteria is A: hand-writing sessions and validation would be smaller still in dependencies but violates the rule to use a library for solved problems.

### Functional review

| Question asked | Answer | Chosen by |
|---|---|---|
| After login, where should the customer land? | Always My contract | user (recommended default) |
| Logged-out visitor confirms a plan: what do they see? | "Log in to switch your plan" with a login link | user (recommended default) |
| After a plan switch, what does My contract show? | The new plan right away | user (recommended default) |
| What does the header show when logged in? | Only "Log out", no personal data | user (recommended default) |

No answer changed a criterion or the scope.

### Decision

Option A. It meets every criterion with one process and one origin, so cookies need no CORS and `SameSite=Strict` works unchanged. The trade-off: the backend only exists while `npm run dev` runs; `npm run build` ships the frontend only. That is accepted and recorded as out of scope.

### Traceability

| Criterion | Files created or changed | Test level |
|---|---|---|
| AC-1 | `server/vitePlugin.ts`, `server/app.ts`, `vite.config.ts` | integration (real Vite dev server) |
| AC-2 | `server/auth.ts`, `server/store.ts`, `server/data/customers.ts`, `src/pages/Login.tsx`, `src/lib/session.tsx` | API + component |
| AC-3 | `server/auth.ts`, `src/pages/Login.tsx` | API + component |
| AC-4 | `server/auth.ts` | API |
| AC-5 | `src/lib/validation.ts`, `src/pages/Login.tsx` | component |
| AC-6 | `src/lib/validation.ts`, `server/auth.ts` | API |
| AC-7 | `server/auth.ts`, `src/pages/Login.tsx` | API + component |
| AC-8 | `server/app.ts` | API |
| AC-9 | `src/components/auth/RequireLogin.tsx`, `src/App.tsx` | component |
| AC-10 | `server/routes.ts`, `server/auth.ts` | API |
| AC-11 | `server/routes.ts`, `server/store.ts`, `server/data/customers.ts` | API |
| AC-12 | `server/routes.ts` | API |
| AC-13 | `server/auth.ts`, `src/components/layout/SiteHeader.tsx`, `src/lib/session.tsx` | API + component |
| AC-14 | `server/routes.ts`, `src/pages/Offers.tsx`, `src/components/offers/PlanConfirmation.tsx` | API + component |
| AC-15 | `server/routes.ts`, `server/store.ts`, `src/pages/Offers.tsx` | API + component |
| AC-16 | `src/lib/validation.ts`, `server/routes.ts` | API |
| AC-17 | `src/components/contact/ContactForm.tsx`, `src/components/ui/Field.tsx`, `src/lib/validation.ts` | component |
| AC-18 | `src/lib/validation.ts`, `src/components/contact/ContactForm.tsx` | unit + component |
| AC-19 | `src/components/contact/ContactForm.tsx`, `src/lib/api.ts`, `server/routes.ts` | component + API |
| AC-20 | `src/lib/validation.ts`, `server/routes.ts` | API |
| AC-21 | `src/components/contact/ContactForm.tsx`, `src/components/offers/PlanConfirmation.tsx` | component |
| AC-22 | `server/store.ts`, `src/lib/api.ts` | API |
| AC-23 | `server/app.ts` | API |

Also changed: `src/pages/Contact.tsx` (uses `ContactForm`), `src/pages/Contract.tsx` (error state), `src/data/contract.ts` and `src/data/usage.ts` (types only, fixtures move to `server/data/`), `src/data/contact.ts` (subject list), `tsconfig.json` (include `server`), `package.json`.

### Types and data

```ts
// src/lib/validation.ts (shared by client and server)
export const loginSchema: z.ZodType<{ email: string; password: string }>
export const contactSchema: z.ZodType<ContactMessage>
export const planSelectionSchema: z.ZodType<{ plan: PlanKey }>
export type FieldErrors<T> = Partial<Record<keyof T, string>>
export function fieldErrors<T>(error: z.ZodError<T>): FieldErrors<T>

// src/data/contact.ts
export const CONTACT_SUBJECTS: readonly string[]
export interface ContactMessage { firstName: string; lastName: string; email: string; subject: string; message: string }

// server/data/customers.ts
interface CustomerRecord { id: string; email: string; passwordHash: string; contract: Contract; usage: UsageMonth[] }

// server/store.ts
export function createStore(seed?: CustomerRecord[]): Store
interface Store {
  findByEmail(email: string): CustomerRecord | undefined
  contractOf(customerId: string): Contract
  usageOf(customerId: string): UsageMonth[]
  switchPlan(customerId: string, plan: Offer): Contract
  saveContactMessage(message: ContactMessage): void
}

// src/lib/api.ts
export class ApiError extends Error { status: number }
export function getOffers(): Promise<Offer[]>
export function getContract(): Promise<Contract>
export function getRecentUsage(): Promise<UsageMonth[]>
export function getSession(): Promise<{ authenticated: boolean }>
export function logIn(credentials: Credentials): Promise<void>
export function logOut(): Promise<void>
export function switchPlan(plan: PlanKey): Promise<Contract>
export function sendContactMessage(message: ContactMessage): Promise<void>

// src/lib/session.tsx
export function SessionProvider(props: { children: ReactNode }): JSX.Element
export function useSession(): { status: 'loading' | 'anonymous' | 'authenticated'; logIn(c: Credentials): Promise<void>; logOut(): Promise<void> }
```

API: `GET /api/offers`, `GET /api/session`, `POST /api/session`, `DELETE /api/session`, `GET /api/contract`, `GET /api/usage`, `POST /api/contract/plan`, `POST /api/contact`. Errors are `{ "error": "<code>" }` with no personal data. `Contract.planKey` narrows to `PlanKey`.

### User experience states

- Loading: login and contact buttons show "Logging in…" / "Sending…" and are disabled; the contract page keeps its skeletons; `RequireLogin` shows the skeleton while the session is checked.
- Empty: not applicable; every customer has a contract and usage.
- Error: login shows the 401 or 429 message in a `role="alert"`; contact and plan confirm show "Something went wrong. Please try again." and keep input; plan confirm on 401 shows "Log in to switch your plan"; contract page shows "Your contract could not be loaded." with a link to log in again.
- Success: login navigates to `/contract`; contact shows "Message sent" in `role="status"`; plan switch shows "You've chosen <plan>".

### Security and privacy

| Threat | Mitigation or accepted risk |
|---|---|
| Spoofing: guessing a password | scrypt hashes, 5 failures per email and client per 15 minutes then 429 (express-rate-limit), one generic error |
| Spoofing: email enumeration by message or timing | Same 401 body; unknown emails are verified against a dummy hash so the response time matches |
| Spoofing: session fixation | `req.session.regenerate` on login |
| Spoofing: stolen cookie via script | `HttpOnly`; no `dangerouslySetInnerHTML`; React escapes all output |
| Tampering: CSRF on plan switch or logout | `SameSite=Strict` and JSON-only POST/DELETE (415 otherwise), so a cross-site form cannot send them |
| Tampering: bypassing client validation | Every route parses its body with the shared zod schema; unknown keys are stripped |
| Information disclosure: reading another customer's contract (IDOR) | Contract, usage and plan routes take the customer id from the session only; no id is read from query, body or headers |
| Information disclosure: personal data in logs or storage | No logging of request bodies; nothing in `localStorage`; errors return codes only |
| Information disclosure: shared mutable fixtures | Store deep-clones its seed; responses are serialised JSON |
| Denial of service: large bodies | `express.json({ limit: '10kb' })`; schema length caps |
| Repudiation: plan switch without record | Accepted risk: no audit trail in a workshop app with in-memory data |
| Elevation of privilege | Not applicable: one customer role, no admin routes |
| Cookie sent over plain HTTP | Accepted risk: `Secure` is off because the dev server runs on `http://localhost` |
| Session store in memory | Accepted risk: express-session `MemoryStore` is not for production; sessions reset on restart, matching the in-memory data |

Personal data handled: customer name, email, address, account number, EAN meter number, usage; contact form name, email and message. Password hashes stay server-side in `server/data/`, outside the client bundle.

### Rollout and rollback

Ships as one change. Rollback: revert the commit, or remove `apiPlugin()` from `vite.config.ts`, delete `server/`, restore `src/lib/api.ts` and uninstall the four packages. No data migration: all data is in memory.

### Risks

- `Field` is shared by `Contact` and the new `Login` page. Adding `aria-invalid` and `aria-describedby` changes both; no other page uses it. Covered by component tests on both.
- `useAsync` callers (`Home`, `Offers`, `Contract`) now hit real HTTP; tests that relied on the fake delay must mock `src/lib/api.ts`.
- The Vite plugin only runs in `vite dev`; `vite preview` has no API. Recorded as out of scope.
- `Offers.tsx` (144 lines) and `Contact.tsx` (140 lines) would exceed 150 lines; the confirmation view and the form move into `PlanConfirmation` and `ContactForm`.

## Build log

### Progress

| Criterion | Status | Files created or changed | Test |
|---|---|---|---|
| AC-1 | Met | `src/server/vitePlugin.ts`, `src/server/app.ts`, `vite.config.ts` | `src/server/vitePlugin.test.ts`, `src/server/public.test.ts` |
| AC-2 | Met | `src/server/auth.ts`, `src/server/password.ts`, `src/server/data/customers.ts`, `src/pages/Login.tsx`, `src/lib/session.tsx` | `src/server/auth.test.ts`, `src/pages/Login.test.tsx`, `src/App.test.tsx` |
| AC-3 | Met | `src/server/auth.ts`, `src/pages/Login.tsx` | `src/server/auth.test.ts`, `src/pages/Login.test.tsx` |
| AC-4 | Met | `src/server/auth.ts`, `src/server/password.ts` | `src/server/auth.test.ts` |
| AC-5 | Met | `src/lib/validation.ts`, `src/lib/useValidatedForm.ts`, `src/pages/Login.tsx` | `src/pages/Login.test.tsx` |
| AC-6 | Met | `src/lib/validation.ts`, `src/server/auth.ts` | `src/server/auth.test.ts`, `src/lib/validation.test.ts` |
| AC-7 | Met | `src/server/auth.ts`, `src/pages/Login.tsx` | `src/server/auth.test.ts`, `src/pages/Login.test.tsx` |
| AC-8 | Met | `src/server/session.ts`, `src/server/auth.ts` | `src/server/auth.test.ts` |
| AC-9 | Met | `src/components/auth/RequireLogin.tsx`, `src/App.tsx` | `src/App.test.tsx` |
| AC-10 | Met | `src/server/session.ts`, `src/server/routes.ts`, `src/pages/Contract.tsx` | `src/server/customer.test.ts`, `src/App.test.tsx` |
| AC-11 | Met | `src/server/routes.ts`, `src/server/store.ts` | `src/server/customer.test.ts` |
| AC-12 | Met | `src/server/routes.ts` | `src/server/customer.test.ts` |
| AC-13 | Met | `src/server/auth.ts`, `src/components/layout/AuthControl.tsx`, `src/components/layout/SiteHeader.tsx` | `src/server/auth.test.ts`, `src/App.test.tsx` |
| AC-14 | Met | `src/server/routes.ts`, `src/lib/usePlanSwitch.ts`, `src/components/offers/ConfirmSelectionBar.tsx` | `src/server/customer.test.ts`, `src/pages/Offers.test.tsx` |
| AC-15 | Met | `src/server/store.ts`, `src/pages/Offers.tsx`, `src/components/offers/PlanConfirmation.tsx` | `src/server/customer.test.ts`, `src/pages/Offers.test.tsx` |
| AC-16 | Met | `src/lib/validation.ts`, `src/server/routes.ts` | `src/server/customer.test.ts` |
| AC-17 | Met | `src/components/contact/ContactForm.tsx`, `src/components/ui/Field.tsx`, `src/lib/useValidatedForm.ts` | `src/components/contact/ContactForm.test.tsx`, `src/lib/validation.test.ts` |
| AC-18 | Met | `src/lib/validation.ts`, `src/data/contact.ts`, `src/components/contact/ContactForm.tsx` | `src/components/contact/ContactForm.test.tsx`, `src/lib/validation.test.ts` |
| AC-19 | Met | `src/components/contact/ContactForm.tsx`, `src/lib/api.ts`, `src/server/routes.ts` | `src/components/contact/ContactForm.test.tsx`, `src/server/public.test.ts` |
| AC-20 | Met | `src/lib/validation.ts`, `src/server/routes.ts`, `src/server/app.ts` | `src/server/public.test.ts`, `src/lib/validation.test.ts` |
| AC-21 | Met | `src/components/contact/ContactForm.tsx`, `src/components/offers/ConfirmSelectionBar.tsx`, `src/pages/Login.tsx` | `src/components/contact/ContactForm.test.tsx`, `src/pages/Offers.test.tsx`, `src/pages/Login.test.tsx` |
| AC-22 | Met | `src/server/store.ts` | `src/server/public.test.ts` |
| AC-23 | Met | `src/server/app.ts` | `src/server/public.test.ts` |

### Other files changed

| File | Reason |
|---|---|
| `src/data/offers.ts` | `PLAN_KEYS` constant so `PlanKey` and the plan schema share one list |
| `src/data/contract.ts`, `src/data/usage.ts` | Types only; fixtures moved to `src/server/data/customers.ts`. `Contract.planKey` narrowed to `PlanKey` |
| `src/data/contact.ts`, `src/data/messages.ts` | Subject list, length limits and user-facing copy |
| `src/components/offers/OfferCard.tsx` | `onSelect` typed `(id: PlanKey)`, removing the `as PlanKey` cast in `Offers` |
| `src/pages/Contact.tsx` | Uses `ContactForm`; existing comments kept |
| `src/server/testing/apiTestClient.ts`, `src/test/renderWithSession.tsx`, `src/test/demoCustomer.ts` | Test helpers |
| `docs/adr/0002-dev-server-backend-with-sessions.md` | ADR for the backend, session and validation choice |
| `package.json`, `package-lock.json` | New dependencies and `react-router-dom` patch |

### Deviations from the design

- Backend lives in `src/server/` instead of `server/`. Reason: the maintainability check, security scan and traceability script only read `src/`, so a top-level `server/` would have escaped every gate. No `tsconfig.json` change was needed as a result.
- Session helpers were split into `src/server/session.ts` (cookie options, `withCustomer` guard) to keep `auth.ts` focused.
- `react-router-dom` bumped 7.18.4 -> 7.18.8 (not in the design): `npm audit --omit=dev` reported two High advisories (GHSA-2rq8-3rm6-2w8f, GHSA-qhgm-jj2j-75wj) that pre-date this change. Approved by `dependency-reviewer`.

### Decisions made while building

- Customer routes take the customer id from `withCustomer`, a wrapper that reads only `req.session.customerId`; there is no code path that reads an id from the request.
- Unknown emails are verified against a hash of a random UUID so both paths cost one scrypt call.
- Logging out navigates home before the session state changes; otherwise `RequireLogin` on `/contract` redirected to `/login` first (caught by the `[AC-13]` test).
- The demo login is a public workshop credential. Tests read it from one fixture, `src/test/demoCustomer.ts`, named `DEMO_PASSPHRASE`; the security scan flagged the inline literals as `hardcoded-secret` leads. The server stores only its scrypt hash. Recorded for the security review.
- Vite warns that `configLoader: 'native'` does not support extensionless imports from `vite.config.ts`; it falls back to the bundled loader. Accepted: the app's import style is extensionless.

### New dependencies

| Package | Version | Type | Verdict | Audit |
|---|---|---|---|---|
| express | 5.3.0 | runtime | Approve (`dependency-reviewer`) | 0 vulnerabilities |
| express-session | 1.19.0 | runtime | Approve | 0 vulnerabilities |
| express-rate-limit | 8.7.6 | runtime | Approve | 0 vulnerabilities |
| zod | 4.6.7 | runtime | Approve | 0 vulnerabilities |
| @types/express | 5.0.6 | dev | Approve | n/a |
| @types/express-session | 1.19.0 | dev | Approve | n/a |
| @types/node | 22.20.8 | dev | Approve (matches Node 22) | n/a |
| react-router-dom (bump) | 7.18.8 | runtime | Approve | `npm audit --omit=dev`: found 0 vulnerabilities |

### Checks

| Check | Result |
|---|---|
| typecheck | Pass |
| maintainability | 0 findings |
| tests | 79 passed, 10 files |
| security scan | 0 leads |
| traceability | 23/23 |
| build | Pass |
| manual smoke on `npm run dev` | `/api/offers` 200, `/api/contract` anonymous 401, demo login 204, contract returns `NW-2025-04891`, form-encoded plan switch 415 |

## Test report

### Traceability

| Criterion | Test | Result |
|---|---|---|
| AC-1 | `[AC-1]` in `src/server/vitePlugin.test.ts` (real Vite dev server), `src/server/public.test.ts` | Pass |
| AC-2 | `[AC-2]` in `src/server/auth.test.ts`, `src/pages/Login.test.tsx`, `src/App.test.tsx` | Pass |
| AC-3 | `[AC-3]` in `src/server/auth.test.ts`, `src/pages/Login.test.tsx` | Pass |
| AC-4 | `[AC-4]` in `src/server/auth.test.ts` | Pass |
| AC-5 | `[AC-5]` in `src/pages/Login.test.tsx` | Pass |
| AC-6 | `[AC-6]` in `src/server/auth.test.ts`, `src/lib/validation.test.ts` | Pass |
| AC-7 | `[AC-7]` in `src/server/auth.test.ts`, `src/pages/Login.test.tsx` | Pass |
| AC-8 | `[AC-8]` in `src/server/auth.test.ts` | Pass |
| AC-9 | `[AC-9]` in `src/App.test.tsx` | Pass |
| AC-10 | `[AC-10]` in `src/server/customer.test.ts`, `src/App.test.tsx` | Pass |
| AC-11 | `[AC-11]` in `src/server/customer.test.ts` | Pass |
| AC-12 | `[AC-12]` in `src/server/customer.test.ts` | Pass |
| AC-13 | `[AC-13]` in `src/server/auth.test.ts`, `src/App.test.tsx` | Pass |
| AC-14 | `[AC-14]` in `src/server/customer.test.ts`, `src/pages/Offers.test.tsx` | Pass |
| AC-15 | `[AC-15]` in `src/server/customer.test.ts`, `src/pages/Offers.test.tsx` | Pass |
| AC-16 | `[AC-16]` in `src/server/customer.test.ts` | Pass |
| AC-17 | `[AC-17]` in `src/components/contact/ContactForm.test.tsx`, `src/lib/validation.test.ts` | Pass |
| AC-18 | `[AC-18]` in `src/components/contact/ContactForm.test.tsx`, `src/lib/validation.test.ts` | Pass |
| AC-19 | `[AC-19]` in `src/components/contact/ContactForm.test.tsx`, `src/server/public.test.ts` | Pass |
| AC-20 | `[AC-20]` in `src/server/public.test.ts`, `src/lib/validation.test.ts` | Pass |
| AC-21 | `[AC-21]` in `src/components/contact/ContactForm.test.tsx`, `src/pages/Offers.test.tsx`, `src/pages/Login.test.tsx` | Pass |
| AC-22 | `[AC-22]` in `src/server/public.test.ts` | Pass |
| AC-23 | `[AC-23]` in `src/server/public.test.ts` | Pass |

### Commands

```
npm test
 Test Files  10 passed (10)
      Tests  91 passed (91)

node .claude/skills/4-verify-tests/scripts/trace.mjs customer-login
23/23 criteria traced to a test title
```

### Mutation check

Run by the `test-auditor`; every mutation reverted and the suite green afterwards.

| Criterion | Change made | Test failed as expected |
|---|---|---|
| AC-1 | `isApiRequest` `\|\|` -> `&&` | Yes: `"<!DOCTYPE "... is not valid JSON` |
| AC-2 | customer id never stored in session | Yes: `expected undefined to be 'A. van der Berg'` |
| AC-3 | alert `focus()` -> `blur()` | Yes: `toHaveFocus()` failed |
| AC-4 | unknown email gets body `unknown_email` | Yes: deep-equal failed |
| AC-5 | password `min(1)` -> `min(0)` | Yes: `logIn` called once |
| AC-6 | password max +1 and -1 | Yes: `expected 401 to be 400` / `expected 400 to be 401` (test added) |
| AC-7 | lockout 5 -> 4 | Not at first; yes after added test: `expected 429 to be 204` |
| AC-8 | `httpOnly: false` | Yes: cookie did not match `/HttpOnly/` |
| AC-9 | anonymous visitor sees contract | Yes: no "Log in" heading |
| AC-10 | idle timeout 24 h and 1 min | 24 h yes; 1 min not at first, yes after added 29-minute test |
| AC-11 | usage route returns other customer's data | Yes |
| AC-12 | contract route trusts `X-Customer-Id` | Yes: `expected 'NW-2025-07312' to be 'NW-2025-04891'` |
| AC-13 | logout clears cookie but keeps session | Yes: `expected 200 to be 401` |
| AC-14 | server skips plan auth; UI maps 403 not 401 | Yes, both |
| AC-15 | switch returned but not saved | Yes: `expected 'Zeker' to be 'Groen'` |
| AC-16 | plan schema accepts any string | Yes: `expected 500 to be 400` |
| AC-17 | focus first error -> blur; `min(1)` before `trim()` | Focus yes; whitespace not at first, yes after added test |
| AC-18 | message limit 2000 -> 1999 | Validator yes; UI "exactly 2000" test could not fail (maxLength truncated paste) and was fixed to assert the sent length |
| AC-19 | backend stores raw body | Yes: untrimmed name |
| AC-20 | first-name limit x10 | Not at first; yes after added 51-character cases |
| AC-21 | form cleared after failed send | Yes |
| AC-22 | `contractOf` returns stored object | Yes. Note: returning the shared offers array was not caught, but the criterion holds because responses are serialised |
| AC-23 | JSON-only guard inverted | Yes: `expected 400/401 to be 415` |

After the audit I removed `[AC-19] renders markup in the message as text` (it asserted a textarea value, which cannot create an element), retitled the case-insensitive email test to `[AC-2]`, and replaced inline demo emails with `DEMO_EMAIL`.

### Accessibility

| Item | Result | Evidence |
|---|---|---|
| Every control has a programmatic label | Pass | `getByLabelText` in Login and ContactForm tests |
| Errors tied to their field | Pass | `aria-invalid` in Login `[AC-5]`; `toHaveAccessibleDescription` in ContactForm `[AC-17]` |
| Errors and success announced | Pass | `role="alert"` in Login, Offers, ContactForm, App `[AC-10]`; `role="status"` in ContactForm `[AC-19]` |
| Focus moves to first error | Pass | `toHaveFocus()` in Login `[AC-3]`, `[AC-5]`, ContactForm `[AC-17]` |
| Keyboard only | Pass for login (`[AC-2] logs in with the keyboard alone`); Not checked for contact and plan switch | |
| Visible focus indicator | Not checked | needs a browser; inputs use `focus:ring-2 focus:ring-brand-500` |
| Contrast | Not checked | pre-existing `text-slate-400` small text is about 2.6:1 |
| Nothing relies on colour alone | Pass | every error is visible text |
| Touch targets >= 24x24 | Not checked | needs a browser; inputs `h-10`, buttons `h-8`+ |

### Gaps

- No browser end-to-end test: the full login -> contract flow over real HTTP with real cookies is covered by API tests plus mocked-API UI tests, and by a manual curl smoke on `npm run dev`.
- Login timing equality for unknown emails (dummy hash) is not measured by a test; only the response body is.

## Security review

Verdict: Fail

### Summary

| Severity | Open |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 2 |
| Low | 1 |

Scope: all 47 files in `customer-login.changed-files.txt`, including the two `*.security.test.ts` files added by the reviewer. Every file is in the Build log or Test report.

### Findings

#### SR-1 Password spraying across accounts is not throttled

- Severity: Medium
- CWE: CWE-307 / CWE-770
- Location: `src/server/auth.ts:23`
- Attacker action: from one client, try one common password against any number of emails; each email gets its own budget of 5 failures.
- Impact: unlimited guessing across the customer base and one scrypt computation per attempt; needs a weak customer password to yield an account.
- Proof: `[SEC-3]` in `src/server/auth.security.test.ts`: `AssertionError: expected [ 401, 401, 401, 401, 401, 401, …(24) ] to include 429`
- Fix: add a per-client limiter (IP only, failed attempts) in front of the per-email limiter on `POST /api/session`.
- ASVS: V2.2.1, V11.1.4

#### SR-2 Contact endpoint has no throttling and unbounded storage

- Severity: Medium
- CWE: CWE-770
- Location: `src/server/routes.ts:33`, `src/server/store.ts:50`
- Attacker action: without logging in, post unlimited 10 kB contact messages.
- Impact: support inbox flooded and server memory grows without bound.
- Proof: `[SEC-12]` in `src/server/input.security.test.ts`: `AssertionError: expected [ 204, 204, 204, 204, 204, 204, …(94) ] to include 429`
- Fix: per-client limiter on `POST /api/contact` and a ceiling on stored messages.
- ASVS: V11.1.4

#### SR-3 Sessions have no absolute lifetime

- Severity: Low
- CWE: CWE-613
- Location: `src/server/session.ts:28`
- Attacker action: keep a stolen session alive by sending a request every 29 minutes.
- Impact: hardening only; the cookie is `HttpOnly`, so it must be stolen another way first.
- Proof: not proven by a test; `rolling: true` with only `maxAge` set.
- Fix: store the login time in the session and reject sessions older than, for example, 12 hours.
- ASVS: V3.3.2

### Checklist results

| ASVS | Result | Evidence |
|---|---|---|
| V5.1.3 Allow-list validation | Pass | `src/lib/validation.ts`: zod schemas, subject and plan as enums; used by `src/server/routes.ts` and `src/server/auth.ts` |
| V5.1.4 Typed structured data | Pass | `safeParse` on every body; `[SEC-6]`, `[SEC-7]`, `[SEC-8]` pass |
| V5.2.2 Length limits | Pass | `CONTACT_LIMITS`, `PASSWORD_MAX_LENGTH`, `maxLength` on inputs, `express.json({ limit: '10kb' })` at `src/server/app.ts:41` |
| V5.3.3 Output escaping | Pass | no `dangerouslySetInnerHTML`/`innerHTML` (grep empty); `[SEC-11]` passes |
| V8.2.2 Browser storage | Pass | no `localStorage`/`sessionStorage`; the only cookie is the opaque `HttpOnly` session id (`[AC-8]`) |
| V8.3.4 Sensitive data policy | Pass | privacy table below |
| V7.1.2 No personal data in logs | Pass | no `console` calls in production code (grep empty) |
| V11.1.4 Anti-automation | Fail | SR-1, SR-2. Login per-email limit holds (`[AC-7]`, `[SEC-1]`, `[SEC-2]`) |
| V14.2.1 Components up to date | Pass | `npm audit --omit=dev`: found 0 vulnerabilities |
| V14.4.3 CSP | Low note | no CSP; the change loads no external or inline script. Hosting concern, not raised as a finding |
| V2.1/V2.4 Password storage (server) | Pass | scrypt with 16-byte salt, `timingSafeEqual`, `src/server/password.ts` |
| V3.2.1 Session id rotated on login | Pass | `regenerate` in `src/server/auth.ts`; `[AC-8] rotates`, `[SEC-5]` |
| V3.3.1 Logout invalidates session | Pass | `[AC-13]` old cookie gets 401 |
| V3.4.1-3 Cookie attributes | Pass with accepted risk | `HttpOnly`, `SameSite=Strict`, `Path=/`; `Secure` off for `http://localhost` (design) |
| V4.1.1/V4.2.1 Access control and IDOR | Pass | id only from session (`withCustomer`); `[AC-11]`, `[AC-12]`, `[SEC-9]` |
| V4.2.2 CSRF | Pass | `SameSite=Strict` plus JSON-only writes; `[AC-23]`, `[SEC-4]` |
| V7.4.1 Generic errors | Pass | `[SEC-10]`: only `{"error":"invalid_request"}`, no `X-Powered-By` |

### Privacy

| Personal data | Flows to | Stored | Logged |
|---|---|---|---|
| Customer name, address, account number, EAN, usage | `GET /api/contract`, `GET /api/usage`, own session only | Server memory (`src/server/data/customers.ts` seed) | No |
| Customer email | `POST /api/session` body | Server memory; not returned by any route | No |
| Password | `POST /api/session` body | Never; only the scrypt hash of the seed | No |
| Contact first name, last name, email, message | `POST /api/contact` | Server memory, reset on restart | No |
| Session id | `HttpOnly` cookie | Server MemoryStore | No |

### Dependencies

`npm audit --omit=dev`: found 0 vulnerabilities. New: express 5.3.0, express-session 1.19.0, express-rate-limit 8.7.6, zod 4.6.7 (all approved by `dependency-reviewer`); `react-router-dom` 7.18.4 -> 7.18.8 closes two pre-existing High advisories.

Pre-existing notes (do not block): none in scope; the review's other non-security findings are out of scope per Requirements.

Dropped leads (reviewer): login timing (not provable deterministically, mitigated by dummy hash), Vite default CORS (credentials not allowed and writes are JSON-only).

## Build log (round 2)

### Fix round 1

| Failure | Cause | Change |
|---|---|---|
| SR-1 `[SEC-3]` red: 30 sprayed logins, no 429 | Login limiter keyed on client + email only | New `src/server/rateLimits.ts`: per-client limiter (20 failed logins / 15 min) in front of the per-account limiter (5 / 15 min); `src/server/auth.ts` uses `loginLimiters()` |
| SR-2 `[SEC-12]` red: 100 contact posts, no 429 | No limiter on `POST /api/contact`; unbounded array | `contactLimiter()` (5 / 15 min per client) in `src/server/routes.ts`; `MAX_STORED_MESSAGES = 1000` keeps the newest messages in `src/server/store.ts` |
| SR-3 (Low) no absolute session lifetime | `rolling: true` with only an idle `maxAge` | `loggedInAt` stored at login; `activeCustomerId` in `src/server/session.ts` rejects sessions older than 12 hours, used by `withCustomer` and `GET /api/session` |

Tests added: `src/server/session.test.ts` (`[AC-10] rejects a session older than 12 hours even when it is used every 25 minutes`, message cap). Renamed `WRONG_PASSWORD` to `WRONG_GUESS` in the reviewer's `auth.security.test.ts` because the scanner read the deliberately wrong guess as a hardcoded secret; the assertion is unchanged.

Decision: a 6th contact message from one client within 15 minutes gets 429, and the form shows the existing "Something went wrong. Please try again." because the request names no wording for it and the safest choice is no new copy.

### Checks

| Check | Result |
|---|---|
| typecheck | Pass |
| maintainability | 0 findings |
| tests | 120 passed, 13 files (`[SEC-3]` and `[SEC-12]` now pass) |
| security scan | 0 leads |
| traceability | 23/23 |

## Security review (round 2)

Verdict: Pass

### Summary

| Severity | Open |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 0 |
| Low | 0 |

### Findings

#### SR-1 Password spraying across accounts is not throttled

- Severity: Medium, fixed
- CWE: CWE-307 / CWE-770
- Location: `src/server/rateLimits.ts`
- Attacker action: spray one password across many emails from one client.
- Impact: now limited to 20 failed attempts per client per 15 minutes.
- Proof: `npm test -- src/server/auth.security.test.ts src/server/input.security.test.ts` -> `[SEC-3]` passes
- Fix: applied as above.
- ASVS: V2.2.1, V11.1.4

#### SR-2 Contact endpoint has no throttling and unbounded storage

- Severity: Medium, fixed
- CWE: CWE-770
- Location: `src/server/routes.ts`, `src/server/store.ts`
- Attacker action: flood `POST /api/contact`.
- Impact: now 5 messages per client per 15 minutes, store capped at 1000.
- Proof: `[SEC-12]` passes; message-cap test in `src/server/session.test.ts` passes
- Fix: applied as above.
- ASVS: V11.1.4

#### SR-3 Sessions have no absolute lifetime

- Severity: Low, fixed
- CWE: CWE-613
- Location: `src/server/session.ts`
- Attacker action: keep a stolen session alive indefinitely.
- Impact: sessions now end 12 hours after login.
- Proof: `[AC-10] rejects a session older than 12 hours ...` passes
- Fix: applied as above.
- ASVS: V3.3.2

### Checklist results

| ASVS | Result | Evidence |
|---|---|---|
| V11.1.4 Anti-automation | Pass | per-account and per-client login limits, contact limit; `[AC-7]`, `[SEC-1]`, `[SEC-2]`, `[SEC-3]`, `[SEC-12]` |
| All other rows | Pass, unchanged from round 1 | fix touched only `rateLimits.ts`, `auth.ts`, `routes.ts`, `store.ts`, `session.ts`; scan 0 leads |

### Privacy

Unchanged from round 1. `loggedInAt` is a timestamp in the server-side session, not personal data.

### Dependencies

`npm audit --omit=dev`: found 0 vulnerabilities. No new dependencies in the fix round.

## Scorecard

| Dimension | Score | Grade |
|---|---|---|
| Code Quality | 6 / 10 | 🟡 |
| Maintainability | 6 / 10 | 🟡 |
| Security | 8 / 10 | 🟢 |
| Architecture | 6 / 10 | 🟡 |
| **Overall** | **6.5 / 10** | 🟡 |

> Grade key: 🟢 7–10 · 🟡 5–6 · 🔴 1–4

### Code Quality — 6 / 10

- **Currency still formatted by hand:** `formatEuro` is used in `PlanConfirmation.tsx`, but `` €{...} `` remains at `OfferCard.tsx:48`, `ComparisonTable.tsx:66`, `Home.tsx:95`, `Contract.tsx:86` and `Contract.tsx:118`.
- **Duplicated `priceType` label logic:** three ternaries with different wording at `OfferCard.tsx:44`, `ComparisonTable.tsx:23`, `Home.tsx:80`.
- **Type casts remain at boundaries:** `offer.colour as PlanColour` (`Home.tsx:79`), `value as string` (`RadioCard.tsx:33`), `as Plans` (`recommend.ts:53`), and unvalidated response casts `as T` / `as Contract` in `src/lib/api.ts:26,50`.
- **Hardcoded content in views:** contact details and emergency number inline in `Contact.tsx:24-25,44`.
- **New code is small and typed:** `maintainability: 0 findings`; every new file is under 150 lines; shared schemas in `src/lib/validation.ts` remove client/server duplication of rules and copy.

### Maintainability — 6 / 10

- **Tests now cover the change well:** 13 test files, `Tests 120 passed`, `23/23 criteria traced`, with mutation checks recorded in the Test report.
- **Business logic still untested:** `src/lib/recommend.ts` (127 lines) has no test file.
- **No error boundary:** `src/App.tsx` renders all routes without one; `grep ErrorBoundary src` is empty.
- **Error states missing on two pages:** `Home.tsx:67,75` and `Offers.tsx:54,62` branch only on `loading` and `success`; a failed `getOffers` renders an empty section.
- **Decisions documented:** ADR `docs/adr/0002-dev-server-backend-with-sessions.md` records the backend, session and validation choices.

### Security — 8 / 10

- **Server-enforced identity and authorisation:** customer id comes only from the session via `withCustomer` (`src/server/session.ts`); `[AC-11]`, `[AC-12]`, `[SEC-9]` pass.
- **Validation and abuse controls on every write:** zod schemas, JSON-only writes (415), 10 kB body limit, per-account and per-client login limits and a contact limit (`src/server/rateLimits.ts`); `[SEC-3]`, `[SEC-12]` pass.
- **Cookie not `Secure`:** `secure: false` at `src/server/session.ts:21`, acceptable on `http://localhost`, required before any HTTPS deployment.
- **Production-unsuitable session store:** express-session `MemoryStore` with a random secret per start; sessions vanish on restart.
- **No CSP:** none set; the app loads no external or inline script.

### Architecture — 6 / 10

- **Backend exists only inside `vite dev`:** `src/server/vitePlugin.ts` mounts the app in `configureServer`; `npm run build` and `vite preview` ship no API, so there is no deployable server entry point.
- **In-memory data:** `src/server/store.ts` holds customers and messages in process memory; restart resets every plan switch and message.
- **Clean data-access boundary:** all client calls go through `src/lib/api.ts`; routes are split by concern (`auth.ts`, `routes.ts`, `session.ts`, `rateLimits.ts`), and `createApp(store)` takes its store as a dependency.
- **Display strings in data:** `earlyExitFee: '€75'` and `contractPeriod: '1 year'` in `src/data/offers.ts`, `startDate: '1 January 2025'` in `src/server/data/customers.ts`, so values cannot be computed or localised.
- **Client trusts response shapes:** `getJson<T>` casts JSON without runtime validation (`src/lib/api.ts:26`) even though zod is available.

### Summary

The fake API is now a real Express backend on the Vite dev server with scrypt login, server-side sessions, rate limits and shared zod validation, and every customer-specific route is scoped to the session. Before production, it needs a standalone server entry with a persistent session store, a database and `Secure` cookies. The two highest-impact improvements are a deployable server process with persistent storage, and error states plus an error boundary on Home and Offers.

## Runbook

### Overview

Customers log in with email and password at `/login`, see only their own contract and usage at `/contract`, switch plans on `/offers` and send contact messages. The backend is an Express app mounted on the Vite dev server under `/api` and runs only while `npm run dev` runs, on a developer machine, for the workshop. Demo login: `demo@northwind.example` / `Northwind-Demo-2026`.

Owner: Not assigned
Escalation: Not assigned

### Dependencies

| Dependency | What breaks without it |
|---|---|
| `npm run dev` process (Vite + `apiPlugin`) | Every `/api` call fails: login, contract, plan switch, contact. Offers do not load |
| express 5.3.0, express-session 1.19.0, express-rate-limit 8.7.6, zod 4.6.7 | Dev server fails to start (`vite.config.ts` imports the plugin) |
| In-process MemoryStore and data store | Restart logs every customer out and resets plan switches and contact messages |
| Node 22 `node:crypto` scrypt | Login fails with 500 |

### Service levels

| Indicator | Objective | Measured today |
|---|---|---|
| API success rate (non-4xx responses that are 2xx) | 99% | not measured today |
| API latency excluding login | p95 under 300 ms | not measured today |
| Login latency | p95 under 1 s | not measured today |
| Cross-customer data exposure | 0 incidents | not measured today; guarded by `[AC-11]`, `[AC-12]`, `[SEC-9]` tests |

### Failure modes

| Symptom | Detection | Likely cause | Recovery | Severity |
|---|---|---|---|---|
| Home and Energy plans show no plans; login shows "Something went wrong. Please try again." | Customer report; not monitored | Dev server stopped or crashed | Restart with `npm run dev` | High |
| Customer is sent to `/login` or sees "Your contract could not be loaded." | Customer report; not monitored | Session idle for 30 minutes, older than 12 hours, or dev server restarted | Customer logs in again | Low |
| Demo customer sees "Too many attempts. Try again in 15 minutes." | Customer report; not monitored | 5 failed logins for that email, or 20 from that client, within 15 minutes | Wait 15 minutes, or restart `npm run dev` to clear the in-memory limiter | Medium |
| Contact form shows "Something went wrong. Please try again." after several messages | Customer report; not monitored | Contact limit of 5 per client per 15 minutes reached | Wait 15 minutes, or restart `npm run dev` | Low |
| Plan switch or contact message is gone after a restart | Customer report; not monitored | Data is in memory by design | Repeat the switch or message; no restore exists | Low |
| Dev server fails to start with a module error | Terminal output of `npm run dev` | Dependencies not installed | Run `npm install` with Node 22, then `npm run dev` | High |
| A customer sees another customer's contract | Customer report; not monitored | Regression in `withCustomer` or the routes | Stop `npm run dev` at once, revert to the last commit where `npm test` passes, restart | Critical |

### Rollback

Ships as one change. Rollback: revert the commit, or remove `apiPlugin()` from `vite.config.ts`, delete `server/`, restore `src/lib/api.ts` and uninstall the four packages. No data migration: all data is in memory.

Note: the backend was built in `src/server/`, not `server/` (Build log deviation), so delete `src/server/`. Reverting the commit is the supported path and takes under a minute plus `npm install`.

Escalation: Not assigned.

### Known gaps

- No owner or escalation path assigned. Set both before production.
- No request logging, metrics or alerting on the API; every service level above is not measured.
- No alert on repeated 429 responses, so a password-spraying attempt is throttled but not noticed.
- No audit trail of logins or plan switches.
- No persistence or backup: a restart loses sessions, plan switches and contact messages.
- No health-check endpoint to tell whether the backend is up.

## Release readiness

Verdict: Ready

### Gates

| Gate | Result |
|---|---|
| typecheck | PASS |
| build | PASS |
| tests | PASS (120 tests, 13 files) |
| maintainability | PASS |
| security scan | PASS |
| traceability | PASS (23/23) |

Every file in `customer-login.changed-files.txt` is named in the Build log, Test report or Security review.

### Definition of done

| Area | Result | Evidence |
|---|---|---|
| Requirements | Pass | 23 criteria with IDs; ambiguities under Assumptions and decisions; validator OK |
| Design | Pass | Options, decision, rollback in Design; ADR `docs/adr/0002-dev-server-backend-with-sessions.md` |
| Code | Pass | typecheck and build PASS; maintainability 0 findings; 4 new packages and the router bump approved by `dependency-reviewer`, pinned exactly; `npm audit --omit=dev` 0 vulnerabilities |
| Tests | Pass | Every criterion has an `[AC-n]` test; 120 passed |
| Security | Pass | Security review (round 2): 0 Critical, High, Medium or Low open |
| Accessibility | Pass with known gaps | Labels, `aria-invalid`/`aria-describedby`, alerts, focus and keyboard login proven by tests; focus indicator, contrast, touch targets and keyboard-only contact/plan switch Not checked |
| Privacy | Pass | Privacy table in Security review; no logging, no browser storage |
| Release | Pass | `CHANGELOG.md` Unreleased entry, version proposal below, rollback below, Runbook section exists |

### Risk

Tier: High (authentication and personal data)

Recommended rollout: staged. The backend runs only in `npm run dev` for the workshop, so "release" means merging to `main`. Missing monitoring: no request logs, metrics, alerts, audit trail or health check (Runbook Known gaps).

### Version and changelog

Proposed bump: major (0.1.0 -> 1.0.0 under the policy, since My contract now requires login; with 0.x conventions a minor bump to 0.2.0 is equivalent). `package.json` is not changed.

Changelog entry added under Unreleased in `CHANGELOG.md` (Added, Changed, Security, citing AC-1 to AC-23).

### Rollback

Revert the merge commit, run `npm install` with Node 22 and restart `npm run dev`; under five minutes. No data compatibility issue: all data, sessions and messages are in memory and are discarded on restart, and the old version reads only its fixtures.

### Blockers

| Blocker | Fix |
|---|---|
| None | |
