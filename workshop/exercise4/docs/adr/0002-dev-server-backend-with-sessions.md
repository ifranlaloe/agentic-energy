# 0002. Express backend on the Vite dev server with server-side sessions

Status: Accepted
Date: 2026-12-21

## Context

Customers must log in and see only their own contract. The fake in-process API could not enforce identity or validation, because everything ran in the browser. The backend must start with `npm run dev`.

## Decision

Mount an Express app on the Vite dev server under `/api` through a Vite plugin. Authenticate with email and scrypt-hashed passwords, keep sessions server-side with express-session in an `HttpOnly`, `SameSite=Strict` cookie, limit login attempts with express-rate-limit and validate every request with zod schemas shared with the client.

## Consequences

### Positive

- One origin and one process: no CORS, no proxy, and `SameSite=Strict` works.
- The customer id comes only from the session, so no route can be asked for another customer's data.
- Client and server use the same validation rules and messages.

### Negative

- The backend exists only in `vite dev`. `vite build` and `vite preview` ship the frontend only.
- Sessions and data are in memory and reset on restart. `MemoryStore` is not for production.
- Four runtime dependencies to keep updated.

## Alternatives considered

- Separate server on its own port with a Vite proxy: a second process and a process runner for no extra capability.
- Hand-written session and validation code: smaller dependency list, but reinvents solved security problems.
