# Operations runbook

## Health checks
- API: `GET http://localhost:4000/health`
- Recommendation: `GET http://localhost:8000/health`
- Pricing: `GET http://localhost:8001/health`
- PostgreSQL: `pg_isready -U marketsphere -d marketsphere`
- Redis: `redis-cli ping`

## Common issues
- Web cannot reach API: check `NEXT_PUBLIC_API_URL` and `WEB_ORIGIN`.
- Database connection error: check PostgreSQL container health and `DATABASE_URL`.
- Docker build fails on npm install: confirm Node base image and lockfile/workspace consistency; run `npm install` at repository root.
- Python import error: run Uvicorn from the service directory so `app.main:app` resolves.

## Incident exercise template
1. Record UTC start time, environment, request/correlation ID, and expected behavior.
2. Reproduce with synthetic data only; preserve logs and relevant IDs.
3. Contain by disabling the affected feature flag or provider adapter; keep browse/cart available.
4. Inspect database constraints, event IDs, stock ledger, and idempotency records.
5. Apply a minimal fix and add a regression test.
6. Verify data consistency and replay safety; document root cause, impact, remediation, and prevention.

## Recovery notes
This baseline has in-memory API demo data; restarting the API resets carts and idempotency map. PostgreSQL volume persists but the baseline API does not yet write its demo entities to PostgreSQL. Do not treat the demo as a recoverable production environment.
