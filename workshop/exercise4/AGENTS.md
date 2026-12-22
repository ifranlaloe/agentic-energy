# Northwind Energy

Northwind Energy is a fictional residential energy self-service portal.
It is used as a workshop exercise. Do not treat it as a production system.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the app and its API at http://localhost:5173 |
| `npm test` | Run the tests. One file: `npm test -- <file>` |
| `npm run typecheck` | Typecheck. A hook also runs it after every TypeScript edit |
| `npm run build` | Production build |
| `npm run format` | Format the code with Prettier |

## Project layout

| Path | What it contains |
|---|---|
| `src/pages/` | One file per page (Home, Offers, Contract, Contact, Login) |
| `src/components/ui/` | Reusable UI components: Button, Card, Badge, Field, Container, PageHeader, Skeleton, RadioCard |
| `src/components/layout/` | SiteHeader, SiteFooter, AuthControl |
| `src/components/auth/` | RequireLogin, which sends visitors without a session to `/login` |
| `src/components/contact/` | ContactForm |
| `src/components/offers/` | OfferCard, ComparisonTable, PlanFinder, ConfirmSelectionBar, PlanConfirmation |
| `src/data/` | Offers (Flex, Zeker, Groen), the contract and usage types, and copy: contact, messages, plan finder questions |
| `src/lib/` | api.ts (HTTP client for `/api`), session.tsx (login session), validation.ts (zod schemas shared with the server), useAsync.ts, useValidatedForm.ts, usePlanSwitch.ts, format.ts, cn.ts, recommend.ts (plan finder logic) |
| `src/server/` | The backend: Express app, routes, auth, sessions, rate limits and the in-memory store. Seed customers are in `data/customers.ts` |
| `src/test/` | Test setup. Tests sit next to the code as `*.test.ts(x)` |
| `docs/standards/` | Definition of done and severity scale |
| `docs/adr/` | Architecture decision records |
| `docs/plans/` | One plan per change |
| `.claude/` | The harness: settings, hooks, subagents and skills |

## Pages

| Route | Page |
|---|---|
| `/` | Home – brand hero, plan teasers, quick links |
| `/offers` | Energy plans – plan finder, compare Flex / Zeker / Groen, select a plan |
| `/contract` | My contract – plan details, account info, usage. Requires login |
| `/contact` | Contact – form and contact information |
| `/login` | Login – email and password |

## How data works

The backend is an Express app on the Vite dev server under `/api`, mounted by `src/server/vitePlugin.ts`. It runs only with `npm run dev`. There is no separate server process and no database.
Seed data is in `src/server/data/customers.ts`: two customers, each with a contract, six months of recent usage (kWh and cost) and `readings`, one per quarter hour: a year for the demo customer, eight months for the second, both ending on 31 October 2025. A reading is `{ timestamp, kwh, cost }`. The timestamp is the start of the quarter hour in local time, as `YYYY-MM-DDTHH:mm` without an offset, and every day has 96 readings. `src/server/data/readings.ts` generates them from fixed monthly totals, so they add up to the monthly usage. `/api/usage` serves the recent six months. No endpoint serves the readings yet. Offers come from `src/data/offers.ts`. The store (`src/server/store.ts`) keeps everything in memory, so a restart resets it.
Customers log in with email and password. Sessions live on the server behind a cookie. Every customer route takes the customer id from the session, never from the request.
The browser reaches the backend only through `src/lib/api.ts`. To add data or an endpoint, change the seed, the store and `src/server/routes.ts`, then add a function to `api.ts`.
Demo login: `demo@northwind.example` / `Northwind-Demo-2026`.

## Components

Components in `src/components/ui/` accept a `className` prop for local overrides.
Styling uses Tailwind CSS v4. Brand colours are defined as `brand-*` (e.g. `bg-brand-700`, `text-brand-50`).

## Engineering rules

- Reuse components from `src/components/ui/` before creating new ones.
- Put new files where they belong: pages in `src/pages/`, feature components in `src/components/<feature>/`, utilities in `src/lib/`.
- Do not reinvent solved problems, especially authentication, password hashing, sessions and validation. Use a well-maintained library that the `dependency-reviewer` approves, pin its exact version and record the choice in the plan.
- Keep all data access behind `src/lib/api.ts`.
- In every customer route, take the customer id from the session, never from the request.
- Validate and sanitise every user input before it is stored or rendered.
- Every acceptance criterion has a test named `[AC-n] behaviour`.
- Before declaring a task done, `npm run typecheck`, `npm test` and `npm run build` pass.

## How changes are delivered

- A request to build, add, change or replace app functionality is delivered with the `0-deliver-feature-orchestrator` skill. It runs the other skills in `.claude/skills/` in order, `1-plan-requirements` to `8-release-readiness`.
- Each skill appends its section to one plan per change, `docs/plans/<slug>.md`. Quality bars are in `docs/standards/`.
- Stop for the user once: the functional review in `2-design-solution`, with questions about what the customer sees or does. Never stop for approval and never ask a technical question. Choose the safest option that meets the request and record the decision in the plan.
- Change files with the Edit and Write tools, not shell commands.
