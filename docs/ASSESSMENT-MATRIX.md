# 15-assessment completion matrix

The brief requires working implementations, tests, documentation, and demonstrable evidence for every assessment. This starter includes a meaningful runnable baseline but is **not yet a fully production-complete submission**. Use this matrix to track honest evidence and remaining work.

| # | Assessment | Included in this delivery | Remaining before claiming complete |
|---|---|---|---|
| 01 | Storefront and seller UI | Responsive storefront, cart, checkout UI, dashboard views, seller/warehouse/support role preview | Real seller onboarding and authenticated seller-owned catalog CRUD; E2E screenshots/video |
| 02 | Commerce backend APIs | Product, cart, checkout, order status, return, metrics, assistant endpoints | Full persistent CRUD for variants/promotions/reviews/settlements and full state machine |
| 03 | Commerce database model | Broad Prisma schema with core commerce entities and indexes | Validate schema with Prisma CLI, migrations, seed data, ERD, transaction-backed repositories |
| 04 | Marketplace security | Helmet, CORS allow-origin, rate limiting, Zod validation, safe errors | JWT/session auth, RBAC/resource isolation, upload security, security tests |
| 05 | Python pricing/feed engine | FastAPI deterministic discount/commission calculator | Bulk CSV/feed import, normalization, dedupe, benchmark, pytest suite |
| 06 | FastAPI recommendation | Explainable interest matching and cold-start fallback; tests | Persist synthetic events, richer ranking/evaluation and API integration from UI |
| 07 | Inventory reservation engine | Reservation/stock ledger schema and documented atomic-update invariant | Transactional reserve/expiry/release implementation and concurrency regression tests |
| 08 | Third-party integrations | Sandbox checkout contract and explicit mock disclosure | Payment/shipping/email/object storage sandbox adapters, signature verification, webhook dedupe |
| 09 | Docker marketplace environment | Compose services for web/API/Postgres/Redis/Python services, health checks on infra | Validate full build locally, workers, non-root/resource policies and isolated networks |
| 10 | Git collaboration and reviews | Git ignore and repo structure | Branch protections, CODEOWNERS, PR templates, reviewed migration workflow |
| 11 | Marketplace CI/CD | GitHub Actions API build/test and recommendation tests | Web/Python pricing tests, lint/security scans, images, deploy gates and rollback |
| 12 | Commerce test suite | API happy-path/search/validation tests; recommendation tests | DB integration, oversell/concurrency, webhook/refund, seller isolation and Playwright |
| 13 | API documentation | Postman collection and FastAPI OpenAPI | Express OpenAPI spec for all endpoints, auth scopes and full examples |
| 14 | Marketplace deployment | Docker-ready app and environment template | Deploy HTTPS, private DB, CDN, backups, monitoring, staging/prod evidence |
| 15 | Incident simulation | Incident/concurrency runbook direction in architecture notes | Reproducible fault-injection exercises, RCA, logs/traces and regression evidence |

## AI & agentic extension coverage
- Mock assistant UI and API exist with deterministic response fixtures and a core-workflow fallback.
- Recommendation service provides explainable synthetic-data output.
- AI provider abstraction, real model call, embeddings/vector retrieval, tenant-scoped RAG, agent graph/checkpointing, MCP tools, approval/audit flow, evaluation harness, and AI observability are not implemented in this baseline. Add these before claiming AI/agentic requirements complete.
