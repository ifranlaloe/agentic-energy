# Changelog

## Unreleased

### Added

- Customers log in with email and password; a demo customer is included (AC-2, AC-5).
- A small backend runs with `npm run dev` and serves the app's data under `/api` (AC-1).
- Customers log out from the header, which ends the session on the server (AC-13).

### Changed

- My contract requires login and shows only the logged-in customer's contract and usage (AC-9 to AC-12).
- Confirming a plan switch requires login and updates the customer's own contract (AC-14 to AC-16).
- The contact form validates every field, shows errors per field and sends the message to the backend (AC-17 to AC-21).

### Security

- Login is limited to 5 failed attempts per account and 20 per client in 15 minutes, with one generic error message (AC-3, AC-4, AC-7).
- The session cookie is `HttpOnly` and `SameSite=Strict`, rotates on login, and expires after 30 minutes idle or 12 hours (AC-8, AC-10).
- Every write accepts JSON only and is validated on the server; the contact endpoint is rate limited (AC-6, AC-20, AC-23).
- Responses no longer share mutable fixture objects (AC-22).
- `react-router-dom` upgraded to 7.18.8 to close two High advisories.
