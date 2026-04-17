---
name: Catalog section images from Bitrix24
overview: Replace static Figma PNGs in the homepage Catalog organism and placeholder initials in CategoryTile with image URLs sourced from Bitrix24 (section picture and/or representative product), loaded via SvelteKit server load.
branch: feature/responsive-migration
created: 2026-04-09
version: 1
complexity: M
confidence: 86
confidenceSources:
  - Read app/src/lib/components/Catalog.svelte (defaultCategories static /images/catalog/*.png)
  - Read app/src/routes/+page.svelte (<Catalog /> without load)
  - Read app/src/lib/server/bitrix24/catalog.ts (getCategories omits picture; getProducts maps DETAIL_PICTURE)
  - Read app/src/lib/components/CategoryTile.svelte (no image, letter placeholder)
confidenceGaps:
  - Exact field names returned by production catalog.section.list for section images (picture vs nested object) must be verified against a real Bitrix24 tenant once.
impactScore: Medium
impactScoreValue: 10
riskLevel: Moderate
isProject: false
assumptions:
  - Bitrix catalog iblock 14 remains the source of categories/products.
  - Either sections have a picture in REST, or at least one product per displayed category has DETAIL_PICTURE so a fallback can pick a representative thumbnail.
  - Homepage catalog tiles can be the set of child sections under parent section "Мебель" (id "1" in mock), sorted by SORT/name, instead of the current hardcoded nine Russian labels (which partially mismatch mock slugs, e.g. "Тумбы" absent in mock fixtures).
reflections: []
todos:
  - id: verify-bitrix-section-picture
    content: Confirm catalog.section.list select fields for section image on real Bitrix24
    status: pending
    dependencies: []
  - id: extend-types-category-image
    content: Add optional image URL to Category and BitrixSection; map in transformCategory
    status: pending
    dependencies: [verify-bitrix-section-picture]
  - id: implement-category-image-fallback
    content: If section has no picture, derive first product DETAIL_PICTURE per SECTION_ID from list
    status: pending
    dependencies: [extend-types-category-image]
  - id: update-mock-categories-picture
    content: Add PICTURE/SRC to mock fixtures and mock-client section list response
    status: pending
    dependencies: [extend-types-category-image]
  - id: homepage-load-catalog-categories
    content: Add +page.server.ts; pass categoriesWithImages into Catalog on home
    status: pending
    dependencies: [implement-category-image-fallback, update-mock-categories-picture]
  - id: refactor-catalog-component-props
    content: Drop static default image paths; keep minimal Storybook-only fallback or document args
    status: pending
    dependencies: [homepage-load-catalog-categories]
  - id: category-tile-bitrix-image
    content: Render img when category.image set; keep placeholder if missing
    status: pending
    dependencies: [extend-types-category-image]
  - id: tests-and-check
    content: Update catalog tests; run pnpm run check from app/
    status: pending
    dependencies: [category-tile-bitrix-image, refactor-catalog-component-props]
---

## Version History

### v1 — 2026-04-09
Initial plan. No prior reflection linked.

## Goal

Homepage "Каталог" category tiles (тумбы, столы, диваны, etc.) and catalog page category strip should display images whose URLs come from Bitrix24 data, not bundled `/images/catalog/product-*.png` assets.

## Business Context

Marketing categories in the UI should reflect the same inventory taxonomy as the CRM catalog and stay updated when merchandising changes photos in Bitrix without redeploying static exports.

## Implementation Context

| Location | Current behavior |
|----------|------------------|
| `app/src/lib/components/Catalog.svelte` | `defaultCategories` with `imageSrc` pointing to `/images/catalog/...` |
| `app/src/routes/+page.svelte` | No `+page.server.ts`; `<Catalog />` uses defaults |
| `app/src/lib/server/bitrix24/catalog.ts` | `getCategories()` maps id, name, parentId, slug, active only |
| `app/src/lib/components/CategoryTile.svelte` | Uses `Category` but shows first letter only |

Product lists already map `DETAIL_PICTURE` in `transformProduct` (`app/src/lib/server/bitrix24/catalog.ts` lines 8–26).

## Decisions

1. **Primary image source**: Prefer iblock section picture from `catalog.section.list` when the REST API exposes it; map into `Category.image`.
2. **Fallback**: One `getProducts({ page: 1, limit: 500, sort: 'popularity' })` pass builds a map `sectionId → first seen image`; merge into categories that lack `image`. Use existing `PRODUCT_IMAGE_PLACEHOLDER_SVG` when still missing.
3. **Caching**: Reuse `CACHE_KEYS.categories.tree()`; payload shape change is fine within TTL. Optionally split a dedicated cache key if enrichment adds heavy joins later.
4. **Homepage subset**: Load `getCategories()`, filter `parentId === '1'` (Мебель in mock), sort deterministically, pass as `categories` prop shaped `{ name, slug, imageSrc: image }` or extend `Catalog` to accept `Category[]` and normalize hrefs to `/catalog/{slug}` consistent with `app/src/routes/catalog/[slug]/+page.server.ts`.

## File Changes

### `app/src/lib/server/bitrix24/types.ts`
- **What**: Extend `BitrixSection` with optional picture (`ID`/`SRC` shape aligned with product pictures if API returns nested object). Extend `Category` with optional `image?: string`.
- **Why**: Type-safe propagation to UI.
- **Pattern**: Matches `DETAIL_PICTURE` on `BitrixProduct` (lines 13–16).

### `app/src/lib/server/bitrix24/catalog.ts`
- **What**: Add `picture` (or verified field) to `catalog.section.list` `select`. Update `transformCategory` to set `image`. Add internal `enrichCategoriesWithProductThumbnails(categories)` after section fetch, using existing `getProducts` inside the same cached closure to avoid duplicate Redis round-trips where possible.
- **Why**: Single source for category thumbnails in API layer.
- **Pattern**: Mirrors `transformProduct` image fallback (`catalog.ts` line 13).

### `app/src/lib/server/bitrix24/mock/fixtures/categories.ts` and `mock/mock-client.ts`
- **What**: Provide `PICTURE: { ID, SRC }` on sections for mock mode; SRC can point to existing `/images/products/*.jpg` fixtures.
- **Why**: Parity in mock and Storybook/e2e without production.

### `app/src/routes/+page.server.ts` (create)
- **What**: `export const load` → `getCategories()`, apply `enrich` if not already folded into `getCategories`, filter/sort for homepage tiles, return `{ catalogCategories }`.
- **Why**: SSR data for `Catalog` section.

### `app/src/routes/+page.svelte`
- **What**: Accept `data` prop from load; pass categories into `<Catalog categories={...} />`.
- **Why**: Remove dependency on static defaults in production.

### `app/src/lib/components/Catalog.svelte`
- **What**: Remove or drastically shrink `defaultCategories`; keep optional dev-only fallback or document that Storybook supplies args.
- **Why**: Prevent accidental static images in production.

### `app/src/lib/components/CategoryTile.svelte`
- **What**: If `category.image`, render `<img>` with `object-cover`; else keep current letter placeholder.
- **Why**: Catalog page category row matches Bitrix art.

### `app/src/lib/server/bitrix24/catalog.test.ts`
- **What**: Assert transformed categories include `image` when fixture has picture; assert fallback when section picture absent but product exists.

## Architecture

```mermaid
flowchart LR
  subgraph ssr [SvelteKit SSR]
    H[+page.server.ts home]
    C[Catalog.svelte]
    H --> getCat[getCategories enriched]
    getCat --> C
  end
  subgraph bx [Bitrix24]
    SL[catalog.section.list]
    PL[catalog.product.list]
  end
  getCat --> SL
  getCat --> PL
```

## Commits

### Commit 1: [frontend] Типы и маппинг картинок категорий Bitrix
- extend-types-category-image
- update-mock-categories-picture

### Commit 2: [frontend] Обогатил категории превью из товаров и загрузку главной
- implement-category-image-fallback
- homepage-load-catalog-categories
- refactor-catalog-component-props

### Commit 3: [frontend] Плитка категории с изображением и тесты
- category-tile-bitrix-image
- tests-and-check

## Verification

- `cd app && pnpm run check`
- `BITRIX24_MODE=mock`: open `/` — catalog tiles show mock URLs; open `/catalog` — `CategoryTile` shows images where present.
- Production: confirm one webhook call path and that section `select` does not error; adjust field names per real JSON.

## Risk Mitigation

- **API shape drift**: Guard picture mapping with optional chaining; log masked errors only.
- **Performance**: Enrichment uses one product list per cache period, not N requests per section.
- **Taxonomy mismatch**: Document that homepage list follows Bitrix tree under agreed parent id; change `parentId === '1'` if production root differs.
