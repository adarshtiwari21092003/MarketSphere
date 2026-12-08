# MarketSphere

**Multi-Vendor Commerce, Inventory & Order Platform** — an educational marketplace implementation based on the supplied Orion LMS assessment brief.

> This repository is a runnable learning/demo foundation. The storefront, sample API flows, sandbox checkout, mock AI assistant, deterministic recommendation and pricing services, container setup, documentation, and initial automated tests are implemented. The supplied brief describes a very large 15-assessment advanced capstone; some production-grade integrations and controls are deliberately marked as extension work below. Do not represent mock payment, sample data, or the demo role switcher as production integrations/security.

## Experience
- Responsive customer storefront with search, category filters, product cards, favorites, cart, sandbox checkout, and AI assistant panel.
- Marketplace dashboard with overview, revenue visual, category breakdown, orders, inventory, and seller list.
- Demo role switcher for Customer, Seller, Warehouse, Support, and Admin interface walkthroughs.
- Express REST API with validation, safe error responses, rate limiting, CORS, security headers, checkout idempotency, and health route.
- PostgreSQL Prisma schema covering users/roles, sellers, catalog, variants, stock movements, reservations, carts, orders, payments, promotions, returns, reviews, settlements, audit logs, and AI request metadata.
- FastAPI recommendation service with explainable cold-start fallback; FastAPI pricing/commission calculation service.
- Docker Compose, CI workflow, Postman collection, tests, and architecture/assessment notes.

## Technology
Next.js 15 + React 19 + TypeScript; Node.js + Express + Zod; PostgreSQL + Prisma; Python 3.12 + FastAPI + Pydantic; Redis; Docker Compose; GitHub Actions; Vitest, Supertest, pytest.

## Quick start (local)
Prerequisites: Node.js 22+, npm 10+, Python 3.12+ (optional for Python services), Docker Desktop (optional for PostgreSQL/Redis).

1. Copy `.env.example` to `.env` and update values as needed.
2. Start infrastructure: `docker compose up -d postgres redis`.
3. Install JS dependencies: `npm install`.
4. Generate Prisma client and apply schema: `cd apps/api && npx prisma generate && npx prisma db push && cd ../..`.
5. Start web and API: `npm run dev`.
6. Open `http://localhost:3000`; API health: `http://localhost:4000/health`.
7. Start Python services in separate terminals:
   - `cd services/recommendations && python -m venv .venv && .venv\Scripts\activate` (Windows PowerShell) or `source .venv/bin/activate` (macOS/Linux), then `pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000`.
   - Repeat for `services/pricing`, using port `8001`.

### Docker
`docker compose up --build` starts PostgreSQL, Redis, API, web, recommendations, and pricing. The API demo currently serves a deterministic in-memory sample catalog; the Prisma schema is supplied as the PostgreSQL persistence model and must be connected to repository/service methods before claiming database-backed commerce persistence. Run migrations/schema push separately after generating the Prisma client in the API container or local workspace.

## Useful endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health |
| GET | `/api/v1/products?q=headphones&category=Electronics` | Product search/filter |
| GET | `/api/v1/products/:id` | Product details |
| POST | `/api/v1/cart/items` | Add cart item |
| GET | `/api/v1/cart/:sessionId` | Read demo cart |
| POST | `/api/v1/checkout` | Sandbox checkout (idempotency key required) |
| GET | `/api/v1/orders` | Demo order list |
| PATCH | `/api/v1/orders/:id/status` | Demo order status update |
| POST | `/api/v1/returns` | Create return request |
| GET | `/api/v1/admin/metrics` | Dashboard metrics |
| POST | `/api/v1/ai/assistant` | Deterministic mock assistant |
| POST | `:8000/recommendations` | FastAPI recommendation |
| POST | `:8001/calculate` | Pricing and commission calculation |

Swagger docs: `http://localhost:8000/docs` and `http://localhost:8001/docs`.

## Tests
- API: `npm test --workspace apps/api`
- API build: `npm run build --workspace apps/api`
- Recommendations: `cd services/recommendations && pip install -r requirements.txt && pytest`

## Security and demo limitations
- Sandbox checkout creates a demo order response only; it does not charge a card or integrate a payment provider.
- Sample products/orders and several dashboard values are synthetic. The in-memory API state resets on restart.
- The role switcher is for visual demonstration, not authentication. JWT/session authentication, refresh/revocation, and server-enforced RBAC must be completed before production use.
- Prisma schema is the intended PostgreSQL model; connect the API to Prisma repositories and add migrations/seed scripts before claiming durable persistence.
- Redis is provisioned but queue/cache workflows are not wired in this baseline.
- AI assistant uses a deterministic mock, has no external model credential, and is not an autonomous agent. Human approval and least-privilege tools are required for any future write actions.
- Use synthetic data and sandbox providers only. Never commit secrets or process real payment credentials.

## Project structure
```
apps/web                 Next.js storefront and admin/seller UI
apps/api                 Express REST API, Prisma schema and tests
services/recommendations FastAPI recommendation service
services/pricing         FastAPI pricing/commission service
docs                     Architecture, assessments and runbook
postman                  API collection
.github/workflows        CI workflow
```

## Assessment coverage
See [docs/ASSESSMENT-MATRIX.md](docs/ASSESSMENT-MATRIX.md) for an honest status against all 15 required assessments and AI extensions. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for service boundaries and data flow.
