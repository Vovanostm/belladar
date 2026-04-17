---
name: Production Bitrix24 data for catalog and homepage
overview: Ensure the dev server with BITRIX24_MODE=production loads real catalog products and sections so /catalog and the homepage «Каталог» block are populated. Blueprint only; implement via /custom/develop.
branch: feature/responsive-migration
created: 2026-04-12
updated: 2026-04-12
version: 3
subagentExecution:
  agent: .cursor/agents/svelte-developer.md
  started: 2026-04-12
  progressLog:
    - 2026-04-12 — Implemented catalog iblock from env, normalizeBitrixProductRow for list/get, aligned bitrix-test-connection.mjs, camelCase unit test, AGENTS Redis flush note, plan v3.
    - 2026-04-12 — Parent added optional BITRIX24_CATALOG_IBLOCK_ID to repo root .env.template.
complexity: M
confidence: 90
confidenceSources:
  - Read app/src/routes/catalog/+page.server.ts (getProducts + getCategories)
  - Read app/src/routes/+page.server.ts lines 12-31 (parent categories + getProducts for tiles)
  - Read app/src/lib/server/bitrix24/catalog.ts getProducts filter iblockId 14; result array vs result.products
  - Read app/scripts/utils/bitrix-test-connection.mjs (live list uses result.products, lowercase select)
  - Read app/src/lib/server/bitrix24/catalog.test.ts lines 77-117 (result.products already tested for UPPER fields)
  - Observed /api/bitrix/products returns [] with production .env when adapter/tenant mismatch
  - Review v2 2026-04-12 — parallel explore subagents verified paths and line numbers; madge circular on bitrix24 (pre-existing)
impactScore: Medium
impactScoreValue: 10
riskLevel: Moderate
isProject: false
assumptions:
  - Webhook in app/.env has rights for catalog.product.list and catalog.section.list (see docs/bitrix/SETUP.md).
  - Tenant catalog may use an iblock id other than 14; plan adds configurability or explicit verification step before hardcoding.
  - @bitrix24/b24jssdk may return camelCase property names in product rows while transformProduct in catalog.ts lines 9-27 expects BitrixProduct UPPER_CASE; if rows parse but map to empty ids, fix is normalization — if API returns zero rows, fix is filter/iblock/data in Bitrix.
reflections:
  - .cursor/reflections/feature-responsive-migration--review-2026-04-12.reflection.md
todos:
  - id: bx-diagnose-product-list
    content: Capture production catalog.product.list shape (result vs products; field casing) via bitrix-test-connection.mjs or masked logging
    status: completed
    dependencies: []
  - id: bx-config-catalog-iblock
    content: Make catalog iblock id configurable (env e.g. BITRIX24_CATALOG_IBLOCK_ID); use in getProducts/getCategories filters
    status: completed
    dependencies: [bx-diagnose-product-list]
  - id: bx-normalize-product-api-row
    content: Map SDK/REST product objects to BitrixProduct before transformProduct (id/ID, name/NAME, sectionId, detailPicture, etc.)
    status: completed
    dependencies: [bx-diagnose-product-list]
  - id: bx-homepage-catalog-verify
    content: After list fix, confirm +page.server.ts tile path gets non-empty products and Catalog.svelte renders up to 9 category tiles
    status: pending
    dependencies: [bx-normalize-product-api-row, bx-config-catalog-iblock]
  - id: bx-tests-live-shapes
    content: Extend catalog tests for camelCase product rows inside result.products; optional getCategories variant
    status: completed
    dependencies: [bx-normalize-product-api-row]
  - id: bx-redis-empty-cache
    content: Document pnpm run cache:clear when REDIS_URL set; note full Redis flush
    status: completed
    dependencies: []
  - id: bx-align-bitrix-test-script
    content: bitrix-test-connection.mjs read same catalog iblock env as catalog.ts (fallback 14)
    status: completed
    dependencies: [bx-config-catalog-iblock]
---

## Version History

### v3 — 2026-04-12

Implemented `BITRIX24_CATALOG_IBLOCK_ID` via `$env/dynamic/private` (default 14) in `catalog.ts` filters; `normalizeBitrixProductRow` before `transformProduct` for list and `getProductById` (incl. `result.product` unwrap); `bitrix-test-connection.mjs` uses same env; Vitest camelCase `result.products` case; root `AGENTS.md` Redis **Full flush** bullet for `pnpm run cache:clear`; `.env.template` optional iblock comment. **Remaining:** manual `bx-homepage-catalog-verify` against live portal.

### v2 — 2026-04-12

Plan review (`/custom/review-plan`) with parallel subagents: fixed `.env.template` path (repo root, not `app/`); verification uses `pnpm run test:unit` and `pnpm run bitrix:test`; noted `cache:clear` behavior; added todo `bx-align-bitrix-test-script`; optional `getProductById` normalization; AGENTS.md is SvelteKit (not React/FSD template). Reflection: `.cursor/reflections/feature-responsive-migration--review-2026-04-12.reflection.md`.

### v1 — 2026-04-12

Initial plan. Scope: production Bitrix data on dev for `/catalog` and homepage `Catalog` section (`app/src/lib/components/Catalog.svelte`). Does not supersede `feature-responsive-migration--catalog-page-bitrix.plan.md` (Header/filters UX).

## Goal

1. **Catalog page** (`app/src/routes/catalog/+page.server.ts`): `getProducts` and `getCategories` return data from the real Bitrix24 portal when `BITRIX24_MODE=production`, so the product grid and category carousel are not empty (subject to portal inventory).
2. **Homepage «Каталог»** (`app/src/routes/+page.server.ts`): The same `getProducts` path feeds `leafWithProducts` and tile images; fixing the product list pipeline fixes this block without a separate integration.

## Business Context

Local development must mirror production catalog content to validate layout, filters, and navigation; empty grids block design and QA on the active branch.

## Impact Analysis

| Dimension | Score (1-4) | Notes |
|-----------|---------------|--------|
| User | 4 | Visible catalog and homepage categories |
| Business | 3 | Depends on stakeholder KPIs — not provided |
| Technical | 3 | Adapter + env; possible Redis/cache behavior |
| Team | 2 | Existing SvelteKit + Bitrix client |

Composite: **Medium**.

## Decisions

1. **Single pipeline**: Both surfaces use `getProducts` / `getCategories` from `app/src/lib/server/bitrix24/catalog.ts` — no duplicate Bitrix client for the homepage.
2. **Diagnose before mapping**: Confirm whether emptiness is **zero rows from Bitrix** (filter/iblock/permissions) vs **non-empty rows dropped by parsing** (`result` shape, camelCase fields). Use `app/scripts/utils/bitrix-test-connection.mjs` pattern (`result.products`, lowercase `name` in sample output lines 26-28).
3. **Iblock id**: Hardcoded `14` in `catalog.ts` lines 64 and 144 is a primary suspect when the tenant uses another catalog iblock; expose via `process.env` / `$env/dynamic/private` with safe default after stakeholder confirms id.
4. **transformProduct**: Keep as the single domain mapper; feed it a normalized `BitrixProduct` built from raw API/SDK objects in one place (new helper next to `catalog.ts` or inline extraction function).

## Assumptions

- `BITRIX24_WEBHOOK_URL` is set for production mode (`app/src/lib/server/bitrix24/client.ts` lines 7-12).
- Stale **Redis** may serve a previously cached empty array; `app/src/lib/server/cache/redis.ts` `getCached` — developers may unset `REDIS_URL` locally or flush keys matching product list pattern while debugging.

## Architecture

```mermaid
flowchart LR
  subgraph pages [Routes]
    CP["/catalog +page.server.ts"]
    HP["/+page.server.ts"]
    LO["+layout.server.ts"]
  end
  subgraph svc [catalog.ts]
    GP[getProducts]
    GC[getCategories]
  end
  subgraph bx [Bitrix24]
    PL[catalog.product.list]
    SL[catalog.section.list]
  end
  LO --> GC
  CP --> GP
  CP --> GC
  HP --> GC
  HP --> GP
  GP --> PL
  GC --> SL
```

## Implementation Context

- **Stack**: SvelteKit 2, TypeScript, server loads in `+page.server.ts` / `+layout.server.ts` (not React).
- **AGENTS / imports**: Root `AGENTS.md` defines Svelte 5 runes, `$lib`, Atomic Design under `lib/components/` — not React FSD, `keys-shop`, or six-group import order. New server code in `catalog.ts` should match existing import style in that file (`$env/dynamic/private`, `$lib/...`, relative `./client`).
- **Homepage catalog**: `+page.server.ts` calls `parent()` for `categories` from layout, then `getProducts({ limit: 500, sort: 'popularity' })` — lines 14-15. Empty `products` yields empty `tiles` and an empty `Catalog` grid.
- **Catalog page**: `app/src/routes/catalog/+page.server.ts` lines 13-24 — same `getProducts` with filters.
- **Reference tests**: `app/src/lib/server/bitrix24/catalog.test.ts` — extend with camelCase row fixtures.
- **Product detail**: `getProductById` in `catalog.ts` also calls `transformProduct`; if `catalog.product.get` returns camelCase in production, reuse the same normalizer as for list rows.

## File Changes

### `app/src/lib/server/bitrix24/catalog.ts`

- **Where**: `getProducts` internal fetcher (~lines 60-98).
- **What**: Read `iblockId` from env (new constant); normalize raw list payload to an array of `BitrixProduct` (handle `result` array, `result.products`, nested totals); map camelCase keys if present before `transformProduct`.
- **Why**: Production SDK/REST shape and tenant iblock must match or the UI stays empty.
- **Pattern**: Existing branch `Array.isArray(response.result) ? ... : result.products` lines 92-94; extend mapping only after diagnosis todo.

### `.env.template` (repository root)

- **Where**: `/Users/vovanostm/learn/sub-dev/belledar/.env.template` — not under `app/`.
- **What**: Document `BITRIX24_CATALOG_IBLOCK_ID` (optional) next to `BITRIX24_MODE` / webhook vars.
- **Why**: Onboarding and explicit tenant configuration.

### `app/scripts/utils/bitrix-test-connection.mjs`

- **What**: After env exists, read the same catalog iblock id as `catalog.ts` (default `14`) so `pnpm run bitrix:test` diagnoses the same tenant filter as the app.
- **Why**: Script currently hardcodes `iblockId: 14` (lines 18–22); mismatched env would confuse debugging.

### `app/src/lib/server/bitrix24/catalog.test.ts`

- **What**: New test cases: `result.products` with `{ id, name, price, sectionId, active, detailPicture }` style objects; assert transformed `Product` ids and prices.
- **Why**: Prevent regressions when normalizing live shapes.

### `docs/bitrix/` (short note only if repo already documents Bitrix)

- **What**: One subsection «Пустой каталог в dev» — check iblock id, webhook scope, Redis cache, run `node scripts/utils/bitrix-test-connection.mjs` from `app/`.
- **Why**: Reduces repeat incidents. **Skip** if project policy is no doc churn without user request; then fold into todo `bx-redis-empty-cache` as comment in script or AGENTS — prefer minimal surface per user rules.

## Commits

### Commit 1: [frontend] Вынес iblock каталога в env и нормализовал ответ product.list
- bx-config-catalog-iblock
- bx-normalize-product-api-row
- bx-align-bitrix-test-script

### Commit 2: [frontend] Добавил тесты форм ответа Bitrix для каталога
- bx-tests-live-shapes

### Commit 3: [frontend] Зафиксировал отладку кеша Redis для списка товаров
- bx-redis-empty-cache

## Verification

1. `cd app && pnpm run check`
2. `cd app && pnpm run test:unit -- src/lib/server/bitrix24/catalog.test.ts`
3. `cd app && pnpm run bitrix:test` — confirms webhook and `catalog.product.list` with same iblock as app (mask URL in logs)
4. With `BITRIX24_MODE=production` and valid webhook: `GET /api/bitrix/products?limit=5` returns non-empty `products` when portal has stock; open `/catalog` and `/` — homepage «Каталог» shows category tiles when categories have matching products.
5. If lists were cached empty: `cd app && pnpm run cache:clear` (requires `REDIS_URL`; **clears all Redis keys** in that DB).
6. If still empty: re-run diagnosis — Bitrix catalog empty for filter, or `SECTION_ID` / property filters in URL.

## Risk Mitigation

- **Wrong iblock**: Configurable id + verification in Bitrix admin.
- **Breaking mock**: Keep `BITRIX24_MODE=mock` tests passing; all new branches covered in Vitest.
- **PII/secrets**: Never log full webhook URL or tokens; mask in logs per project rules.
- **Circular imports (info)**: `madge --circular` on `app/src/lib/server/bitrix24` reports existing cycles (`brands` ↔ `catalog` ↔ `client`, and mock chain); avoid expanding `client.ts` barrel exports without checking cycles.
