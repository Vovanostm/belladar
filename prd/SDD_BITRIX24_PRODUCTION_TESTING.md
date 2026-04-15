# SDD: Bitrix24-backed production testing and release gates

**Document type:** Specification (spec-driven delivery)  
**Project:** Belledar — furniture & decor e-commerce (SvelteKit + Bitrix24)  
**Version:** 1.0  
**Date:** 2026-04-15  
**Status:** Draft for implementation  

---

## 1. Purpose

Define **what must be true** before a build is considered **safe to deploy** when the storefront uses **real Bitrix24** (not fixtures). This document is the single source of truth for:

- Environments and secrets handling  
- Automated vs manual verification  
- Gaps between **current** tests and **release-grade** coverage  
- Traceability: requirement → test → evidence  

**Out of scope for v1 of this spec:** non-Bitrix concerns (purely visual Figma diff, marketing copy), unless they block catalog/checkout.

---

## 2. Definitions

| Term | Meaning |
|------|---------|
| **Real Bitrix** | `BITRIX24_MODE=production`, live incoming webhook, portal data drives catalog/orders/leads/blog (as configured). |
| **Staging target** | Deployed app URL + Bitrix **staging or clone portal** (recommended) or production portal with **read-only** smoke where writes are forbidden. |
| **Mock mode** | `BITRIX24_MODE=mock`; fixtures in repo; **not** sufficient alone to approve a production Bitrix cutover. |
| **Release gate** | Mandatory checks in §7 before promoting a version to customer-facing production. |

---

## 3. Current state (gap analysis)

### 3.1 What exists today

| Artifact | Behavior | Limitation for “real Bitrix” rollout |
|----------|----------|--------------------------------------|
| `pnpm run test:e2e` | Playwright `e2e` project; starts Vite; **`PLAYWRIGHT_E2E` forces `BITRIX24_MODE=mock`** and clears `REDIS_URL` in `webServer.env` | Proves **consistency with fixtures**, not portal correctness or caching. |
| `pnpm run test:e2e:prod` | Hits **`PLAYWRIGHT_PROD_BASE_URL`**; **`testMatch: every-page.spec.ts` only** | Uses **deployed** app (real Bitrix if server env says so). Does **not** run `click-internal-links.spec.ts`. |
| `pnpm run test:integration` | API + webhook tests; **`BITRIX24_MODE=mock`** | **Skips** many cases unless `BITRIX24_WEBHOOK_URL`, `REDIS_URL` (and secret for webhook test) set; still not a full Bitrix contract test. |
| `api.spec.ts` | `GET /api/bitrix/product/123` | **`123` is fixture-oriented**; on real Bitrix may be invalid → false failure or weak signal. |
| `every-page.spec.ts` | `fetchBlogPosts` requires **`active.length > 0`** | **Fails** on intentional **empty blog** (e.g. B4 empty slice) though product behavior is valid. |
| `bitrix-test-connection.mjs` | Direct SDK `catalog.catalog.list` + `catalog.product.list` | Good **operator** smoke; **not** wired as a CI gate in-repo. |
| CI (GitHub Actions) | **Not present** in repository | No standardized pipeline secret for staging webhook. |

### 3.2 Business flows not covered by current e2e

- **POST `/api/checkout`** → `sale.order.*` (create order, error mapping, idempotency policy if any).  
- **Lead capture** → `crm.lead.add` (or equivalent) from contact/order flows.  
- **Cart persistence** (if server-backed) and **price drift** vs Bitrix at checkout time.  
- **Rate limiting / 429** and **degraded mode** (partial HTML, user-visible message).  
- **Webhook ingestion** `POST /api/webhooks/bitrix` against real signature + cache invalidation **end-to-end** (Redis + next GET).  
- **Blog** when `BITRIX24_BLOG_SOURCE` empty vs `bitrix` + iblock (contract tests for `{ posts: [], total: 0 }`).  

---

## 4. Principles (non-functional)

**NFR-SEC-01** — CI and local scripts must **never** print full `BITRIX24_WEBHOOK_URL` or secrets; mask in logs (`${value.slice(0,5)}...`).  

**NFR-SEC-02** — Production portal credentials live only in **secret stores** / CI variables; not in git.  

**NFR-ISO-03** — Prefer a **dedicated Bitrix webhook** (scoped minimally) for **staging** automation; avoid running destructive tests against production CRM without explicit approval.  

**NFR-PERF-04** — Full route sweeps (`every-page` × all SKUs) may run **nightly** or **pre-release**; PR validation should run a **smaller smoke** subset to keep feedback < 15 minutes.  

**NFR-REL-05** — Tests that create Bitrix entities must **clean up** or use **disposable** test company fields documented in runbook.  

---

## 5. Functional requirements

### 5.1 Environment and configuration

| ID | Requirement | Acceptance signal |
|----|-------------|-------------------|
| **FR-CFG-01** | Documented **single command** (or CI job) to run **real-Bitrix smoke** against a given `BASE_URL` without starting local Vite. | README + this spec reference same env names as `.env.template`. |
| **FR-CFG-02** | Staging/prod smoke must assert **HTTP layer** only for read-only paths **or** use **test-specific** Bitrix entities for writes. | Test plan table in §8. |
| **FR-CFG-03** | Blog contract: tests **must not** require non-empty posts when product policy allows **empty slice**. | Conditional assertions or separate **mock-only** vs **bitrix-blog** project. |

### 5.2 Direct Bitrix API (outside SvelteKit)

| ID | Requirement | Acceptance signal |
|----|-------------|-------------------|
| **FR-BTX-01** | **Pre-flight** job: `catalog.catalog.list` + `catalog.product.list` with configured `BITRIX24_CATALOG_IBLOCK_ID` returns **200** and **≥1** product when staging is expected to have stock (configurable threshold). | Script exit 0; optional `MIN_PRODUCT_COUNT` env. |
| **FR-BTX-02** | If `BITRIX24_BLOG_SOURCE=bitrix` and `BITRIX24_NEWS_IBLOCK_ID` set, **pre-flight** validates `iblock.element.list` **or** documents permission failure with **skip** (not silent pass). | Structured log + exit code convention. |

### 5.3 Application API (SvelteKit, production mode on server)

| ID | Requirement | Acceptance signal |
|----|-------------|-------------------|
| **FR-API-01** | `GET /api/bitrix/products` — 200, JSON schema: `products` array; sample IDs exist in **subsequent** detail checks. | Integration or Playwright `request` against staging. |
| **FR-API-02** | `GET /api/bitrix/categories` — 200, non-empty when FR-BTX-01 expects inventory. | Same. |
| **FR-API-03** | `GET /api/bitrix/product/{id}` — use **ID from live list**, not hardcoded `123`. | Test discovers ID from FR-API-01 response. |
| **FR-API-04** | `GET /api/bitrix/blog-posts` — **always** 200; `posts` array + `total` number; allows **empty**. | Assert schema only; optional min count via env. |
| **FR-API-05** | `GET /api/bitrix/brands` — 200; matches **production** `createRestBrandsSlice` capabilities (no uncaught throw). | Contract test. |

### 5.4 User-facing routes (browser, staging/prod base URL)

| ID | Requirement | Acceptance signal |
|----|-------------|-------------------|
| **FR-UI-01** | Homepage, catalog, product detail, brands, news **index** — no 5xx; primary `data-testid` regions present (align with existing e2e). | Playwright against `PLAYWRIGHT_PROD_BASE_URL` or staging alias. |
| **FR-UI-02** | **Sampling** strategy: full enumeration of all SKUs optional **nightly**; **PR smoke** uses **bounded** set (e.g. first N products + one per category). | Documented constants `E2E_MAX_PRODUCTS`, etc. |
| **FR-UI-03** | **click-internal-links** (or equivalent) runs on **staging** on same schedule as release candidate. | New Playwright project or extend `playwright.prod.config.ts`. |

### 5.5 Mutating flows (orders / leads)

| ID | Requirement | Acceptance signal |
|----|-------------|-------------------|
| **FR-MUT-01** | **Staging-only**: POST checkout with **synthetic** payload creates **test order** in Bitrix **or** returns **documented** validation error (400) — never silent 500 without logging. | Single e2e + teardown policy. |
| **FR-MUT-02** | **Staging-only**: lead creation from public form (if wired to `locals.bitrix.leads`) — assert **201/200** + correlation id in logs. | Optional phase 2. |

---

## 6. Traceability matrix

| Requirement | Primary verification | Owner |
|-------------|---------------------|--------|
| FR-CFG-01 | Docs + `package.json` script `test:smoke:staging` (to be added) | Eng |
| FR-CFG-03 | Refactor `every-page.spec.ts` blog assertions | Eng |
| FR-BTX-01 | Extend `bitrix-test-connection.mjs` or `scripts/bitrix-preflight.mjs` | Eng |
| FR-API-03 | Refactor `api.spec.ts` dynamic id | Eng |
| FR-API-04 | Dedicated blog API contract test | Eng |
| FR-UI-01–03 | `test:e2e:prod` + expanded config | Eng + DevOps |
| FR-MUT-01–02 | New `tests/e2e/checkout-staging.spec.ts` (gated) | Eng |

---

## 7. Release gate (definition of done for Bitrix-backed deploy)

A version **may** go to **customer production** only if **all** applicable rows pass for **that** environment:

1. **`pnpm run check`** and **`pnpm run build`** — pass.  
2. **Unit tests** (`pnpm run test:unit`) — pass on commit (no live Bitrix required).  
3. **Staging** (`BITRIX24_MODE=production` on server, **staging portal**):  
   - **FR-BTX-01** pre-flight pass.  
   - **FR-API-01–05** pass.  
   - **FR-UI-01** smoke pass (bounded SKU set).  
   - **FR-UI-03** pass on release candidate branch (internal links).  
4. **Blog policy**: If blog is intentionally empty, **FR-CFG-03** satisfied (no false failure).  
5. **Mutating**: **FR-MUT-01** pass on staging **before** first production order in that release (or explicit waiver signed + ticket).  
6. **Observability**: No unresolved **P1** alerts on staging soak (team-defined window).  

**Production** cutover: repeat **3** (smoke only, shorter) against **production URL** with **read-only** tests unless operations approve writes; **never** run checkout e2e against prod without **explicit** sign-off (NFR-ISO-03).

---

## 8. Implementation phases (delivery backlog)

| Phase | Scope | Exit criteria |
|-------|--------|---------------|
| **P0** | Fix **blog** test coupling to non-empty posts; **dynamic product id** in integration tests; document **staging** env matrix | Mock + prod configs green; spec traceability updated |
| **P1** | Add **`test:smoke:staging`**: pre-flight Bitrix script + bounded Playwright smoke (no local mock) | Single CI job template (GitLab/GitHub) documented |
| **P2** | Extend **`playwright.prod.config.ts`** to include **click-internal-links** or subset | Nightly job |
| **P3** | **Checkout** staging e2e + cleanup runbook | FR-MUT-01 |
| **P4** | Rate-limit / degraded-mode contract tests (optional) | NFR resilience |

### 8.1 Mock fixture parity (maintainers)

When REST mappers or domain types change, update the corresponding mock data and run `cd app && pnpm exec vitest run src/lib/server/bitrix24` plus `pnpm run check`.

| Slice / mapper | Source file | Fixture module | Manual or automated check |
|----------------|-------------|----------------|---------------------------|
| Catalog products | `app/src/lib/server/bitrix24/catalog.ts` | `mock/fixtures/products.ts` | `catalog.test.ts`; mock `callMethod` for edge cases |
| Catalog sections | `catalog.ts` | `mock/fixtures/categories.ts` | Section tree + `mock-client` `catalog.section.list` |
| Blog (mock) | `blog.ts` (`fetchMockBlogPosts`, etc.) | `mock/fixtures/blog-posts.ts` | `blog.test.ts`; empty slice via `createEmptyBlogSlice`, not fixture deletion |
| Brands (mock) | `brands.ts` | `mock/fixtures/brands.ts` | Brand `name` matches `PROPERTY_BRAND` on products used in brand UX |
| Orders | `orders.ts` | `mock/fixtures/orders.ts` | `orders.test.ts` if present; `sale.order.*` in `mock-client.ts` |
| Leads | `leads.ts` | `mock/fixtures/leads.ts` | `crm.lead.add` response shape |

---

## 9. Related documents

- [prd/SPECS.md](SPECS.md) — behavioral scenarios (legacy; align IDs when updating).  
- [prd/ARCHITECTURE.md](ARCHITECTURE.md) — Bitrix endpoints overview.  
- [docs/bitrix/](docs/bitrix/) — operator setup.  
- [AGENTS.md](../AGENTS.md) — developer rules.  
- [README.md](../README.md) — `test:e2e:prod` invocation.  

---

## 10. Open decisions (to resolve in implementation)

1. **CI provider** and secret naming convention (`STAGING_BITRIX_WEBHOOK_URL` vs reuse `BITRIX24_WEBHOOK_URL` in job env only).  
2. **Minimum product count** for staging green (0 vs 1 vs configurable).  
3. Whether **production** smoke is **manual-only** forever or **automated read-only** with IP allowlist.  

---

## Document history

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | 2026-04-15 | Initial SDD from codebase and test audit |
