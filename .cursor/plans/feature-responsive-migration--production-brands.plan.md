---
name: Production brands from catalog or Bitrix entity
overview: Replace REST brand stubs with catalog-derived brands (minimum) or iblock/highload REST (full); /brands and /brand/[slug] return 200 in production.
branch: feature/responsive-migration
created: 2026-04-13
updated: 2026-04-13
version: 1
complexity: M
confidence: 90
confidenceSources:
  - brands.ts createRestBrandsSlice throws on getBrands/getBrandBySlug/getProductsByBrand (lines 67-88)
  - getProductCountsByBrand already uses catalog getProducts (lines 73-81)
  - routes brands/+page.server.ts and brand/[slug] depend on full slice
  - types.Brand and mockBrands fixture define contract
impactScore: Medium
impactScoreValue: 9
riskLevel: Moderate
isProject: false
assumptions:
  - Phase 1 ships catalog-derived brands so production matches mock UX shape without new Bitrix lists.
  - Optional Phase 2 adds BITRIX24_BRANDS_IBLOCK_ID when portal exposes a dedicated brand directory.
reflections: []
todos:
  - id: strategy-doc
    content: Record decision catalog-derived vs iblock in docs/bitrix/brands.md
    status: pending
    dependencies: []
  - id: derive-helpers
    content: Build Brand[] from distinct product PROPERTY_BRAND + slugify + collision rules
    status: pending
    dependencies:
      - strategy-doc
  - id: rest-brands-slice
    content: Replace createRestBrandsSlice stubs with derived impl; keep getProductCountsByBrand DRY
    status: pending
    dependencies:
      - derive-helpers
  - id: optional-iblock
    content: If env BITRIX24_BRANDS_IBLOCK_ID set, merge or override with REST list (optional phase)
    status: pending
    dependencies:
      - rest-brands-slice
  - id: tests-template
    content: Vitest for derived brands; .env.template; smoke /brands /brand/slug
    status: pending
    dependencies:
      - rest-brands-slice
---

# Production brands: catalog-derived or Bitrix entity

## Goal

With `BITRIX24_MODE=production`, **`GET /brands`**, **`GET /brand/[slug]`**, and **`GET /api/bitrix/brands`** must not **500** because `createRestBrandsSlice` throws on `getBrands`, `getBrandBySlug`, or `getProductsByBrand`. Today only `getProductCountsByBrand` works (uses `getProducts`).

## Business context

Brand listing and brand detail pages expect a `Brand[]` with stable **slugs** for URLs and **names** for product filtering (`Product.brand` matches **brand name** in mock path — see ```48:52:app/src/lib/server/bitrix24/brands.ts```).

## Strategy matrix

| Track | Source | Pros | Cons |
|-------|--------|------|------|
| **P1 — Catalog-derived** (recommended v1) | Distinct `PROPERTY_BRAND` from `catalog.getProducts` (large limit) | No new Bitrix structure; fast | Rich fields (`description`, `logo`) minimal or synthetic; slug collisions if names map to same slug |
| **P2 — Bitrix iblock / HL** | `callRestMethod` list/detail for dedicated brands iblock | Full `Brand` metadata | Requires `iblockId`, field mapping, webhook scopes |
| **P3 — Hybrid** | P1 as fallback; P2 enriches when `BITRIX24_BRANDS_IBLOCK_ID` set | Gradual rollout | Two code paths to test |

**Recommendation:** Implement **P1** first in `createRestBrandsSlice`; document **P2** as follow-up with env flag.

## Architecture

```mermaid
flowchart LR
  subgraph rest [REST repository]
    GS[getProducts]
    RBS[createRestBrandsSlice]
    RBS --> GS
  end
  subgraph derived [P1 logic]
    UB[unique brand strings from products]
    MAP[map to Brand id/slug/name]
    UB --> MAP
  end
  GS --> UB
  MAP --> UI["/brands /brand/slug API"]
```

## Decisions

| Topic | Decision |
|-------|----------|
| Brand **id** in P1 | Stable string: e.g. `slug` or `slugify(name)` with numeric suffix on collision |
| **Slug** | `slugify(brandName)` per [`app/src/lib/utils/slug.ts`](../../app/src/lib/utils/slug.ts); resolve collisions (`-2`, `-3`) |
| **Description / logo / year** | Empty defaults or single optional `BITRIX24_BRAND_PLACEHOLDER_DESCRIPTION` — avoid fake marketing copy |
| **Search** (`getBrands(q)`) | Filter derived list by name/slug substring (mock parity) |
| **getProductsByBrand(brandSlug)** | Resolve slug → canonical brand name from derived list, then filter products by `p.brand === name` (same as mock) |

## Assumptions

- Catalog products in production expose **consistent** `PROPERTY_BRAND` string values (already used for counts).
- Increasing `limit` on `getProducts` for brand discovery is acceptable (e.g. 500–2000) or paginate in a loop with cap — document performance note.

## Implementation context

- **Stubs:** ```67:88:app/src/lib/server/bitrix24/brands.ts```
- **Routes:** `app/src/routes/brands/+page.server.ts`, `app/src/routes/brand/[slug]/+page.server.ts`
- **API:** `app/src/routes/api/bitrix/brands/+server.ts`
- **Type:** `Brand` in `app/src/lib/server/bitrix24/types.ts` (lines 65–75)

## File changes

### Where: `app/src/lib/server/bitrix24/brands.ts`

**What:** Add pure helpers e.g. `buildBrandsFromProducts(products: Product[]): Brand[]` and async `loadDistinctBrandNames(getProducts: GetProductsFn): Promise<Map<string, Brand>>` or equivalent. Replace `createRestBrandsSlice` implementation: **remove** `na` throw functions; implement `getBrands`, `getBrandBySlug`, `getProductsByBrand` using derived data + existing `getProductCountsByBrand` logic reuse.

**Why:** Single module owns REST mock parity.

**Pattern:** Mirror `createMockBrandsSlice` behavior where it filters by `brand.name` — P1 must use **same** name string as on `Product.brand`.

### Where: `app/src/lib/server/bitrix24/rest-bitrix-repository.ts`

**What:** No change if slice API unchanged; if P3 hybrid, pass extra `callRestMethod` + env into `createRestBrandsSlice`.

**Why:** Composition root.

### Where: `docs/bitrix/brands.md` (TO CREATE)

**What:** P1 vs P2; slug rules; env vars for P2; operator checklist.

**Why:** Align with [blog plan](./feature-responsive-migration--production-blog-news.plan.md) documentation style.

### Where: `.env.template`

**What:** Optional `# BITRIX24_BRANDS_IBLOCK_ID=` when P2 implemented.

**Why:** Discoverability.

### Where: `app/src/lib/server/bitrix24/brands.test.ts` (TO CREATE) or extend existing tests

**What:** Unit tests: derived brands from fixture products; slug collision; `getBrandBySlug` / `getProductsByBrand` with mocked `getProducts`.

**Why:** Regression guard.

## P2 optional (separate commit or later plan)

- Call Bitrix `iblock.element.list` / appropriate REST for brands iblock (confirm method names against [Bitrix REST](https://apidocs.bitrix24.com/) and portal version).
- Merge: enrich `Brand` from iblock rows keyed by name or CODE; fallback to P1 for brands missing from iblock.

## Commits

Semantic English per [AGENTS.md](../../AGENTS.md).

### Commit 1: feat: derive REST brands from catalog products

- strategy-doc (minimal inline in PR or `docs/bitrix/brands.md`)
- derive-helpers
- rest-brands-slice

### Commit 2: test: brands slice catalog-derived behavior

- tests-template

### Commit 3 (optional): feat: optional Bitrix brands iblock enrichment

- optional-iblock

## Verification

```bash
cd app && pnpm run check
cd app && pnpm exec vitest run src/lib/server/bitrix24
```

**Manual:** `BITRIX24_MODE=production` — `/brands` **200**, `/brand/{known-slug}` **200** or **404** for unknown slug; `/api/bitrix/brands` **200**.

## Risk mitigation

| Risk | Mitigation |
|------|------------|
| Too few products in first page | Raise limit or dedicated `catalog.product.list` filter by brand property if API supports |
| Cyrillic slug / encoding | Reuse existing `slugify` tests patterns |
| P2 field mismatch | Map in one `mapIblockRowToBrand` with unit tests |

## Relation to other plans

- Phase C in [feature-responsive-migration--bitrix-follow-up-delivery.plan.md](./feature-responsive-migration--bitrix-follow-up-delivery.plan.md) — this file is the **detailed** plan for that phase.
- Production **blog** may still 500 until [production-blog-news.plan.md](./feature-responsive-migration--production-blog-news.plan.md); `/brands` loads blog sidebar — coordinate smoke order.

## Version history

- **v1 — 2026-04-13:** Initial `/custom/plan` (P1 catalog-derived + optional P2 iblock).
