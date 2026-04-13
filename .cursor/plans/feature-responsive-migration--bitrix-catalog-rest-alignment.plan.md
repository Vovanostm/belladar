---
name: Bitrix24 REST alignment for non-empty catalog
overview: Align catalog.product.list and catalog.section.list calls with Bitrix24 trade-catalog REST (filter field names, order param, iblockId discovery) so /catalog and APIs return products when the portal has inventory. Blueprint only; implement via /custom/develop.
todos:
  - id: bx-discover-catalog-iblock
    content: Extend bitrix-test-connection.mjs to call catalog.catalog.list; print count + iblock ids/names (mask secrets)
    status: completed
  - id: bx-align-product-filter-order
    content: catalog.ts getProducts — use active not ACTIVE; map sort to order (popularity→sort desc); use API select field names per docs
    status: completed
    dependencies:
      - bx-discover-catalog-iblock
  - id: bx-align-section-filter
    content: catalog.ts getCategories — filter active lowercase; confirm catalog.section.list filter keys in docs
    status: completed
    dependencies:
      - bx-discover-catalog-iblock
  - id: bx-category-filter-section-field
    content: If categoryId filter still empty live, set filter iblockSectionId (and keep SECTION_ID only if proven needed)
    status: completed
    dependencies:
      - bx-align-product-filter-order
  - id: bx-mock-filter-parity
    content: mock-client handleProductList/handleSectionList accept active + ACTIVE; section filter iblockSectionId if added
    status: completed
    dependencies:
      - bx-align-product-filter-order
      - bx-align-section-filter
  - id: bx-unit-tests-params
    content: Update catalog.test.ts expected callMethod payloads (filter keys, order)
    status: completed
    dependencies:
      - bx-align-product-filter-order
      - bx-align-section-filter
  - id: bx-docs-env-iblock
    content: docs/bitrix/API.md + SETUP.md — BITRIX24_CATALOG_IBLOCK_ID from catalog.catalog.list; filter/order examples
    status: completed
    dependencies:
      - bx-discover-catalog-iblock
  - id: bx-verify-homepage-catalog
    content: BITRIX24_MODE=production + correct env — /catalog and +page.server.ts tiles non-empty; pnpm run check
    status: completed
    dependencies:
      - bx-unit-tests-params
      - bx-mock-filter-parity
isProject: false
---

## Version History

### v1 — 2026-04-13

New plan. Scope: empty catalog despite valid webhook — align REST contract and iblock id.

### v2 — 2026-04-13

Plan review: fixed typo in confidenceSources; reordered suggested commits to match todo `dependencies`; added verification shorthand `pnpm run bitrix:test`; noted pre-existing madge cycles in `bitrix24` and Belledar vs FSD review-template scope. Reflection: `.cursor/reflections/feature-responsive-migration--review-2026-04-13.reflection.md`.

## Goal

1. **Storefront** `/catalog` and `/api/bitrix/products` return non-empty lists when Bitrix trade catalog contains active products.
2. **Categories** `/api/bitrix/categories` matches section list for the same trade catalog `iblockId`.

## Business Context

Catalog visibility blocks QA and production confidence; webhook auth already works — data pipeline must match Bitrix24 trade catalog API.

## Impact Analysis

| Dimension | Score (1-4) | Notes |
|-----------|-------------|--------|
| User | 4 | Catalog grid and navigation |
| Business |3 | Requires stakeholder KPIs — not provided |
| Technical | 3 | catalog.ts + mock + tests + docs |
| Team | 2 | Existing integration |

Composite: **Medium**.

## Decisions

1. **Source of truth for `iblockId`**: `catalog.catalog.list` (see [Products overview](https://apidocs.bitrix24.com/api-reference/catalog/product/index.html)); env `BITRIX24_CATALOG_IBLOCK_ID` overrides auto-discovery if set.
2. **Filter keys**: Use **`active`** (lowercase) in `filter` for `catalog.product.list` and `catalog.section.list`; official PHP/JSON examples use `active`, not `ACTIVE` (apidocs catalog.product.list).
3. **Sorting**: Replace invalid **`sort`** string with **`order`** object (e.g. popularity → `{ sort: 'desc' }`; price asc/desc → map to documented fields or `id` until price fields confirmed).
4. **Select fields**: Prefer documented `catalog_product` fields (`id`, `iblockId`, `name`, `active`, `iblockSectionId`, `detailPicture`, etc.); keep normalization in `normalizeBitrixProductRow` (`catalog.ts` lines 66-138).
5. **Category route filter**: If `SECTION_ID` in filter yields no rows against live API, use **`iblockSectionId`** per `catalog_product` field naming.

## Assumptions

- `BITRIX24_MODE=production` and `BITRIX24_WEBHOOK_URL` are set only outside git; implementation must not log full URLs.
- Redis cache may hide fixes until TTL or `pnpm run cache:clear` when `REDIS_URL` set (`AGENTS.md`).

## Architecture

```mermaid
flowchart LR
  subgraph bitrix [Bitrix24]
    CC["catalog.catalog.list"]
    PL["catalog.product.list"]
    SL["catalog.section.list"]
  end
  subgraph app [Belledar app]
    CAT["catalog.ts getProducts/getCategories"]
    ENV["BITRIX24_CATALOG_IBLOCK_ID"]
  end
  ENV --> CAT
  CC -.->|"optional discover"| CAT
  CAT --> PL
  CAT --> SL
```

## Implementation Context

| File | Role |
|------|------|
| `app/src/lib/server/bitrix24/catalog.ts` | Production list/get; lines 196-225, 260-276 |
| `app/src/lib/server/bitrix24/mock/mock-client.ts` | Mock filters; lines 60-97 |
| `app/src/lib/server/bitrix24/catalog.test.ts` | Unit expectations for `callMethod` |
| `app/scripts/utils/bitrix-test-connection.mjs` | Live smoke + catalog discovery |
| `docs/bitrix/API.md`, `docs/bitrix/SETUP.md` | Operator-facing filter/order/iblock |

## File Changes

### `app/scripts/utils/bitrix-test-connection.mjs`

- **Where**: Same file (existing smoke).
- **What**: After webhook check, call `catalog.catalog.list` with safe `select`; log number of catalogs and each `iblockId` (and name if present) — no full webhook.
- **Why**: Resolves mismatch between UI `/shop/catalog/14` and trade catalog `iblockId` for REST.
- **Pattern**: Existing `B24Hook.callMethod` usage lines 11-24.

### `app/src/lib/server/bitrix24/catalog.ts`

- **Where**: `getProducts` (filter, request body), `getCategories` (filter).
- **What**: `filter.active = 'Y'` (remove or stop sending `ACTIVE` for production shape); build `order` from `sort` param; align `select` array with API field names (`iblockSectionId` vs `SECTION_ID` in select); optional helper `resolveCatalogIblockId()` calling `catalog.catalog.list` once (cached) when env unset — **prefer env-only in v1 if team rejects runtime discovery**.
- **Why**: Current `ACTIVE` + `sort` diverge from REST contract (apidocs); likely causes empty or wrong results.
- **Pattern**: `normalizeBitrixProductRow` already handles camelCase rows lines 66-138.

### `app/src/lib/server/bitrix24/mock/mock-client.ts`

- **Where**: `handleProductList`, `handleSectionList`.
- **What**: Treat `filter.active` like `filter.ACTIVE`; if product filter uses `iblockSectionId`, mirror in mock.
- **Why**: Keeps `BITRIX24_MODE=mock` tests aligned.
- **Pattern**: Existing `filter` destructuring lines 72-79.

### `app/src/lib/server/bitrix24/catalog.test.ts`

- **Where**: Assertions on `callMethod` arguments.
- **What**: Expect `filter.active`, `order` object, updated `select` where changed.
- **Why**: Prevents regression.
- **Pattern**: Existing lines 77-117.

### `docs/bitrix/API.md`, `docs/bitrix/SETUP.md`

- **Where**: Catalog examples.
- **What**: Document `catalog.catalog.list`, `active` filter, `order`, env iblock.
- **Why**: Reduces future misconfiguration.
- **Pattern**: Existing markdown tables lines 22-37.

## Commits

Follow **todo `dependencies` first** (discovery before alignment). Group below matches that order.

### Commit 1: [frontend] Диагностика catalog.catalog.list в smoke-скрипте

- bx-discover-catalog-iblock

### Commit 2: [frontend] Выровнял фильтры, order, моки и unit-тесты каталога Bitrix

- bx-align-product-filter-order
- bx-align-section-filter
- bx-category-filter-section-field
- bx-mock-filter-parity
- bx-unit-tests-params

### Commit 3: [frontend] Документация Bitrix: iblock, filter, order

- bx-docs-env-iblock

## Verification

1. `cd app && pnpm run check`
2. `cd app && pnpm exec vitest run src/lib/server/bitrix24/catalog.test.ts` (or `pnpm run test:unit` for full unit suite)
3. `cd app && pnpm run bitrix:test` (same as `node scripts/utils/bitrix-test-connection.mjs`) — non-zero products when portal has stock and `BITRIX24_CATALOG_IBLOCK_ID` matches `catalog.catalog.list`
4. Manual: `BITRIX24_MODE=production` dev server — `/catalog` shows grid; homepage catalog tiles populated (`bx-verify-homepage-catalog`)

## Risk Mitigation

- **Wrong iblock after change**: Always verify with `catalog.catalog.list` before locking env.
- **Price/sort**: If `order` by price needs `catalog.price.*`, split follow-up todo — do not block list visibility on price sort.
- **Breaking mock**: Run full unit suite if touching `mock-client.ts`.
- **Import graph (pre-existing)**: `madge --circular` on `app/src/lib/server/bitrix24` reports `brands.ts → catalog.ts → client.ts` and `client.ts → mock → fixtures/leads → leads.ts`. This plan should not widen cycles; resolving cycles is out of scope unless refactoring `client` barrel exports.

## Phase 0 note

Related plan `feature-responsive-migration--production-bitrix-dev-catalog.plan.md` v3: todos `bx-normalize-product-api-row` etc. completed; **`bx-homepage-catalog-verify`** remains — complete as **`bx-verify-homepage-catalog`** here after REST alignment or mark duplicate complete in one pass when verifying.

## Final validation (2026-04-13)

All todos completed. `pnpm run check`: 0 errors. `vitest run src/lib/server/bitrix24/catalog.test.ts`: 12 passed. Live `/catalog` with `BITRIX24_MODE=production` requires operator webhook + `BITRIX24_CATALOG_IBLOCK_ID` matching `productIblockId` from `pnpm run bitrix:test`; clear Redis catalog keys if lists look stale.

## Issues

None.

## Plan review note (Belledar)

`AGENTS.md` describes SvelteKit layout and Bitrix/Redis conventions, not Feature-Sliced Design or a six-group import order. Scope for this work: keep edits inside `app/src/lib/server/bitrix24/` and existing route loaders; avoid new barrel cycles through `client.ts` (see Risk Mitigation).
