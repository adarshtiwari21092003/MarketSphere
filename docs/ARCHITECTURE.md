# Architecture & design notes

## Service boundaries
- **Next.js web** owns presentation, client navigation, form interaction, and accessible responsive layouts. It is not an authorization boundary.
- **Express API** is the intended owner of marketplace business rules, identity/authorization, orders, catalog, checkout orchestration, returns, and audit events.
- **PostgreSQL** is the intended system of record. Prisma schema is the authoritative relational model for the demo foundation.
- **FastAPI recommendations** owns ranking over synthetic interaction/catalog features. It returns an explicit cold-start fallback reason.
- **FastAPI pricing** owns deterministic discount/commission calculations using decimal arithmetic.
- **Redis** is provisioned for future caching and BullMQ/background processing; not wired into the baseline API yet.

## Data flow
1. Browser searches catalog through `GET /api/v1/products`.
2. Express validates query and returns a paginated-style envelope over the sample catalog.
3. Browser stores cart state and mirrors add-item/checkout requests to the API demo session.
4. Checkout validates customer fields, verifies cart contents, calculates total, and uses an idempotency key to replay an earlier result rather than creating a second order.
5. Payment status is explicitly sandbox/demo; no external payment provider is contacted.
6. AI assistant is a deterministic, provider-agnostic mock response contract; core browse/cart flows do not depend on it.

## Production hardening required
Implement real JWT/session auth and refresh revocation; role + resource-level authorization middleware; Prisma repositories and migrations; database transactions with row locks/conditional stock decrement; expiring stock reservations; signed and deduplicated payment/shipping webhooks; real sandbox providers; durable idempotency storage; Redis queues; structured logs/metrics/tracing; upload scanning; tenant-aware retrieval; and Playwright E2E tests. Add TLS, private database networking, backups, restore drills, and monitoring in deployment.

## Concurrency invariant
The capstone requires only one customer to reserve the last available unit. A production implementation should use a single transaction and atomic conditional update, e.g. `UPDATE Variant SET stock = stock - 1 WHERE id = ? AND stock >= 1`, then assert exactly one row changed; record reservation and stock movement in that same transaction. Never implement this as an unchecked read-then-write. Payment/webhook handlers must persist provider event IDs under a unique constraint and be idempotent.
