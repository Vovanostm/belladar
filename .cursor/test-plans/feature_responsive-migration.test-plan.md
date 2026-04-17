# Test Plan: Belledar Platform (tailored to current codebase)

**Branch ID**: `feature_responsive-migration`  
**Created**: 2026-03-26  
**Scope**: SSR marketplace — catalog, Bitrix24 (mock/production), Redis cache, checkout API, visual/Storybook pipelines  
**Risk Level**: **MEDIUM** (strong visual coverage; thin transactional E2E; PRD ahead of product flows)

---

## 1. Executive summary

### Testing objectives

- Prove **catalog and content pages** render correctly across **375px** and **1024px+** (project rule: mobile vs `lg:` desktop).
- Validate **Bitrix24 integration** in **mock** (CI-friendly) and **production** (staging) modes, including **rate limiting, retries, and errors**.
- Validate **Redis** caching and **webhook cache invalidation** when Redis and secrets are configured.
- Protect **Figma fidelity** via existing regression + Figma-validation Playwright projects.
- Establish a **minimal critical-path E2E** layer once cart/checkout UI exists (currently **not implemented** end-to-end).

### Scope

| In scope | Out of scope (today) |
|----------|----------------------|
| API: `/api/bitrix/*`, `/api/checkout`, `/api/webhooks/bitrix` | Payment gateways, email delivery |
| Server modules: `catalog`, `orders`, `client`, `redis` | Full PostgreSQL sync pipeline (described in PRD, not evident in routes) |
| Visual: regression, figma-validation, component snapshots, Storybook | Load testing at 10k RPS (PRD target) without tooling |
| Performance: LCP smoke (`tests/performance/lcp.spec.ts`) | Formal WCAG audit program (Storybook has a11y addon — opportunistic) |

### Timeline (indicative)

| Phase | Duration | Focus |
|-------|----------|--------|
| Stabilize CI matrix | 3–5 days | Mock integration always-on; optional Redis job |
| Critical E2E (post-cart) | 5–10 days | Browse → PDP → cart → checkout |
| Hardening | Ongoing | Flake reduction, contract tests for Bitrix |

### Resources

- **Playwright** (primary E2E + API + visual).
- **Vitest** (`pnpm run test:unit`) for server/unit tests beside Bitrix/Redis.
- **Storybook** + `pnpm run test:storybook` for component isolation.
- **Environments**: dev `http://localhost:5674`; integration uses `PORT` (default `5679` in script).

---

## 2. Implementation vs specifications (gap matrix)

Use this to avoid testing features that are not yet wired.

| Area | PRD / `prd/SPECS.md` | Current implementation (repo) | Test implication |
|------|----------------------|-------------------------------|------------------|
| Product list / PDP | Full catalog, 404, stale sync | `/products`, `/catalog`, `/product/[id]` with Bitrix-backed `+page.server.ts` | **Test SSR loads, filters, error pages**; mock fixtures in `mock/fixtures/` |
| Search + autocomplete | Spec-3 | Header search is UI-only (`aria-label="Поиск"`) | **Defer** E2E search; add unit/API tests when backend exists |
| Cart | IndexedDB, `/api/cart`, mini-cart | `ProductInfo.svelte`: "В корзину" **without** handler; **no** `/api/cart` route | **No** browse→cart E2E yet; **manual/UI** only or skip until implemented |
| Checkout UI | `/checkout`, confirmation | **Only** `POST /api/checkout` | **API tests** now; **E2E** after pages exist |
| Auth / sessions | Logged-in sync | Account control in header **placeholder** | **Defer** auth tests |
| PostgreSQL | Primary store in ARCHITECTURE | Data from Bitrix24 client + cache; no app DB layer in `routes` | Integration tests target **Bitrix + Redis**, not SQL |
| PWA / service worker | ARCHITECTURE | Not verified in this pass | **Defer** or spike one test when SW lands |

---

## 3. Features under test

### 3.1 Primary (implemented)

- [ ] **F001 — Bitrix product API**: `GET /api/bitrix/products` (pagination `page`, `limit`, `categoryId`).
- [ ] **F002 — Bitrix product detail API**: `GET /api/bitrix/product/[id]`.
- [ ] **F003 — Bitrix categories API**: `GET /api/bitrix/categories`.
- [ ] **F004 — Checkout API**: `POST /api/checkout` validation + `orders.createOrder` (mock/production).
- [ ] **F005 — Webhook**: `POST /api/webhooks/bitrix` auth + cache invalidation path.
- [ ] **F006 — Catalog module**: `getProducts`, `getCached` key composition, transforms (placeholder image, price parsing).
- [ ] **F007 — Redis**: `getCached` hit/miss, fallback when Redis absent, `invalidate`.

### 3.2 Secondary (UX / visual)

- [ ] **F008 — Marketing/catalog pages**: homepage, catalog, brands, product PDP, news, contacts, about.
- [ ] **F009 — Responsive layout**: breakpoints 375, **1024** (boundary), 1440 per `AGENTS.md`.
- [ ] **F010 — Storybook stories** for implemented components.

### 3.3 Future (blocked on product)

- [ ] **F011 — Full cart + checkout journey** (Spec-4, Spec-5).
- [ ] **F012 — Search** (Spec-3).

---

## 4. Existing coverage (inventory)

| Layer | Location | Notes |
|-------|----------|--------|
| Unit / server | `app/src/lib/server/bitrix24/*.test.ts`, `cache/redis.test.ts` | Run: `pnpm run test:unit` |
| Playwright integration | `app/tests/integration/api.spec.ts`, `webhooks.spec.ts` | **Skips** if `REDIS_URL` / `BITRIX24_WEBHOOK_URL` / `BITRIX24_WEBHOOK_SECRET` missing — **gap for default mock dev** |
| Visual regression | `app/tests/regression/`, `app/tests/figma-validation/` | `pnpm run test:visual` |
| Visual / pages | `app/tests/visual/pages/`, `app/tests/visual/sections/` | Baseline updates: `UPDATE_SNAPSHOTS=1` |
| Components | `app/tests/visual-regression/components/` | Stricter component thresholds in `playwright.config.ts` |
| Storybook | `app/tests/storybook/`, `playwright-storybook.config.ts` | `pnpm run test:storybook` |
| LCP | `app/tests/performance/lcp.spec.ts` | Asserts mobile `< 1500ms`, desktop `< 1000ms`; uses fixed `localhost:5674` — align with `baseURL` / CI port |
| Legacy / cycle | Many `app/tests/cycle*.spec.ts`, `p0-*.spec.ts` | Consider **archiving or merging** into regression to reduce maintenance |

---

## 5. Test categories and scenarios

### 5.1 Functional — critical path (current)

| ID | Title | Objective | Steps (summary) | Expected | Priority |
|----|-------|-----------|-----------------|----------|----------|
| TC001 | Products API happy path | List returns array | `GET /api/bitrix/products` | `200`, `products` array | HIGH |
| TC002 | Products API pagination | Bounds respected | `page=0`, `limit=200` | `page` ≥1, `limit` ≤100 | HIGH |
| TC003 | Product detail | Known mock id | `GET /api/bitrix/product/{id}` | `product.id` string | HIGH |
| TC004 | Categories tree | Navigation data | `GET /api/bitrix/categories` | `categories` array | HIGH |
| TC005 | Checkout validation | Reject bad payloads | POST missing `items` / `address` / `phone` | `400` + message | HIGH |
| TC006 | Checkout happy path (mock) | Order created | Valid JSON body | `200`, `bitrixOrderId` | HIGH |
| TC007 | Catalog SSR | Page renders | Navigate `/catalog`, `/product/[id]` | No 5xx; main content visible | HIGH |
| TC008 | PDP error handling | Missing product | Invalid id / error route | User-facing error UI (`+error.svelte`) | MEDIUM |

### 5.2 Functional — cart/checkout (deferred until implemented)

| ID | Title | Notes |
|----|-------|--------|
| TC101 | Add to cart updates badge | Requires cart store + API |
| TC102 | Mini-cart open/close | Requires UI |
| TC103 | Checkout form validation | Requires `/checkout` page |
| TC104 | Confirmation page | Requires redirect + route |
| TC105 | Bitrix failure retains cart | Spec-5.3 |

### 5.3 Integration — Bitrix24 dual mode

| ID | Title | Objective | Priority |
|----|-------|-----------|----------|
| TC201 | Mock mode default | `BITRIX24_MODE=mock`, no webhook URL | HIGH |
| TC202 | Production mode guard | Missing `BITRIX24_WEBHOOK_URL` throws at startup | MEDIUM |
| TC203 | Rate limit / retry | Mock or stub 429 / 5xx on SDK | HIGH (unit-level in `client.test.ts`; extend if needed) |
| TC204 | Order mapping | `sale.order.add` payload shape vs Bitrix docs | MEDIUM |

### 5.4 Integration — Redis

| ID | Title | Objective | Priority |
|----|-------|-----------|----------|
| TC301 | Cache hit | Second identical `getProducts` faster or same data | MEDIUM |
| TC302 | Fallback without Redis | With `REDIS_URL` unset, APIs still return data | HIGH |
| TC303 | Webhook invalidation | After `GET /api/bitrix/products`, webhook clears relevant keys | HIGH (requires env) |

### 5.5 Visual / responsive

| ID | Title | Viewports | Priority |
|----|-------|-----------|----------|
| TC401 | Section regression | 375, 1440 (existing projects) | HIGH |
| TC402 | Breakpoint boundary | **1024px** explicit (`tests/responsive/breakpoint.spec.ts` pattern) | HIGH |
| TC403 | Figma validation | Per `prd/VISUAL_TESTING.md` thresholds | MEDIUM |
| TC404 | New component from Figma | Story + visual-regression component spec | MEDIUM |

### 5.6 Performance and reliability

| ID | Title | Target | Priority |
|----|-------|--------|----------|
| TC501 | Mobile LCP | `< 1.5s` homepage | HIGH |
| TC502 | Desktop LCP | `< 1s` (current test) | MEDIUM |
| TC503 | Catalog browse latency | Define p95 budget (e.g. TTFB + LCP on `/catalog`) | LOW until baseline |

### 5.7 Security

| ID | Title | Expected |
|----|-------|----------|
| TC601 | Webhook secret | Wrong `X-Webhook-Secret` → `401` (existing) |
| TC602 | Checkout input | No SQL/command injection vectors in JSON fields; size limits on body |
| TC603 | Error responses | No stack traces or secrets in JSON errors to client |

### 5.8 Accessibility (incremental)

| ID | Title | Tool |
|----|-------|------|
| TC701 | Storybook a11y | `@storybook/addon-a11y` on key organisms |
| TC702 | Keyboard nav | Header, mobile menu, focus trap |

---

## 6. Tools and frameworks

| Purpose | Tool | Command / config |
|---------|------|-------------------|
| E2E / API / visual | Playwright | `app/playwright.config.ts`, `playwright-storybook.config.ts` |
| Unit | Vitest | `vite.config.ts` (Storybook test plugin + browser optional) |
| Visual diff detail | pixelmatch + pngjs | Per `prd/VISUAL_TESTING.md` |
| Type safety | svelte-check | `pnpm run check` |

---

## 7. Test data requirements

### Mock mode (`BITRIX24_MODE=mock`)

- Products: `app/src/lib/server/bitrix24/mock/fixtures/products.ts`
- Categories: `mock/fixtures/categories.ts`
- Orders: generated in mock client as documented in `AGENTS.md`

### Production / staging

- Dedicated Bitrix24 webhook URL (non-production portal recommended).
- Known **test product IDs** and **section IDs** that can be safely ordered against.
- **Webhook secret** for `BITRIX24_WEBHOOK_SECRET`.

### Edge-case fixtures (extend mock when needed)

- Missing image, zero price, `quantity: 0`, very long name (see Spec-1 edge cases).

---

## 8. Environment setup

### Local development

```bash
cd app
# Mock Bitrix (typical)
echo "BITRIX24_MODE=mock" >> .env
pnpm run dev   # http://localhost:5674
```

### Integration + Redis + webhooks

```bash
# .env — example
BITRIX24_MODE=mock   # or production with webhook
BITRIX24_WEBHOOK_URL=https://...   # required for integration api.spec skip condition today
REDIS_URL=redis://localhost:6379
BITRIX24_WEBHOOK_SECRET=your-secret
```

```bash
pnpm run test:integration   # uses PORT=5679 — start preview on that port or align config
```

**Recommendation**: Split integration into (A) **mock-only API** tests that never require `BITRIX24_WEBHOOK_URL`, and (B) **optional** production smoke job — so CI always runs (A).

### Visual tests

- Dev server running; stable fonts (CI: pin font loading or increase tolerance where documented).
- Figma fixtures under `app/tests/visual/fixtures/figma/` per `VISUAL_TESTING.md`.

---

## 9. CI/CD recommendations

1. **Jobs**
   - `check`: `pnpm run check`
   - `unit`: `pnpm run test:unit`
   - `integration-mock`: Playwright against **mock** with **Redis service container** optional; **remove unnecessary skip** for webhook URL when using mock.
   - `visual`: `pnpm run test:visual` on `main` + PR labels (expensive); cache Playwright browsers.
   - `storybook`: build + `pnpm run test:storybook` nightly or on `components/**` changes.

2. **Artifacts**: Playwright HTML report, `test-results/`, visual diffs per `VISUAL_TESTING.md`.

3. **Branch protection**: Require `check` + `unit` + lightweight Playwright; visual optional or scheduled.

4. **LCP job**: Run on dedicated runner; **fix hardcoded** `localhost:5674` in `lcp.spec.ts` to use `baseURL` or `PORT` for consistency with integration.

---

## 10. Entry / exit criteria

### Entry

- [ ] Feature merged behind flag or on branch with dev server reproducible.
- [ ] `pnpm run check` passes.
- [ ] For visual changes: baselines updated intentionally (`UPDATE_SNAPSHOTS=1` where appropriate).

### Exit (release candidate)

- [ ] All **HIGH** scenarios for implemented features pass.
- [ ] No open **P1** defects on checkout API or catalog SSR.
- [ ] Visual regression green or waivers documented with design sign-off.
- [ ] LCP smoke within threshold on reference hardware (document variance).

---

## 11. Risk assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| Integration tests skipped in default mock CI | False confidence | Refactor skips; run mock API tests without production webhook |
| PRD describes DB + cart not in code | Wasted test effort | Use gap matrix; prioritize API + visual until flows land |
| Visual flake (fonts, subpixel) | Noise | Thresholds per context; retry policy already in CI config |
| Bitrix production drift | Order/catalog breaks | Contract tests + staging smoke; monitor SDK errors |
| LCP test timing | Flake | Use PerformanceObserver wait; longer timeout; median of N runs |

---

## 12. Implementation roadmap

### Priority 1 (immediate)

1. **Unblock CI integration**: API tests that run with `BITRIX24_MODE=mock` only (no `BITRIX24_WEBHOOK_URL` requirement unless calling real Bitrix).
2. **Checkout API**: Expand Vitest or Playwright with invalid `items[].` cases, large body, malformed JSON.
3. **Align LCP test** with configurable base URL.

### Priority 2 (short term)

4. **E2E smoke**: `/` → `/catalog` → `/product/[id]` with snapshot or soft assertions on title/price.
5. **Redis**: Docker Compose for CI + webhook invalidation test in default pipeline.
6. **Consolidate** obsolete `cycle*` / `p0*` specs into regression or delete per project rule (delete unused).

### Priority 3 (when cart ships)

7. Full **TC101–TC105** journey + idempotency / Bitrix failure cases.
8. **Search** tests once API + UI exist.

### Effort estimate

| Item | Owner | Estimate |
|------|-------|----------|
| Mock-only integration refactor | Backend | 1–2 d |
| Checkout API matrix | Backend | 1 d |
| E2E catalog smoke | QA / FE | 2 d |
| CI workflow (GitHub Actions) | DevOps | 1–2 d |
| Cart E2E (when ready) | Full stack | 1 wk |

---

## 13. Sign-off

- [ ] Engineering: CI jobs match sections 9–12.
- [ ] Design: Figma validation thresholds acceptable for release.
- [ ] Product: Critical journeys marked implemented vs deferred align with roadmap.

---

## 14. Note on planning commands

For **product implementation plans** (not QA test plans), use the **superpowers `writing-plans`** skill. The Cursor **`write-plan` command is deprecated** and scheduled for removal in a future major release.
