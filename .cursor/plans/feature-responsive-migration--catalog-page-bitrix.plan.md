---
name: Catalog page contrast and Bitrix categories
overview: Fix invisible header text on /catalog (Header theme on white background), restore or harden category data from Bitrix24, and wire the category filter UI to the same source as the carousel. Blueprint only; implement via /custom/develop.
branch: feature/responsive-migration
created: 2026-04-10
version: 1
complexity: M
confidence: 88
confidenceSources:
  - Read app/src/routes/catalog/+page.svelte (Header without theme; main bg-white)
  - Read app/src/lib/components/Header.svelte lines 18-48 (theme default transparent → text-white)
  - Grep routes Header usage (about/privacy use theme="light"; catalog uses default)
  - Read app/src/lib/server/bitrix24/catalog.ts getCategories filter vs getProducts (active vs ACTIVE)
  - Read Bitrix24 catalog.section.list docs (response.sections; filter iblockId required; pagination 50)
  - Read app/src/lib/components/CatalogFilters.svelte lines 52-59 (category select disabled, placeholder only)
impactScore: Medium
impactScoreValue: 10
riskLevel: Moderate
isProject: false
assumptions:
  - White-on-white is primarily Header on light main; fix is theme="light" matching privacy/about (verified pattern).
  - If categories array is empty in production, cause is either REST response shape mismatch vs code expecting result.sections, filter field mismatch, wrong iblockId, permissions, or stale Redis — normalize + document verification.
reflections: []
todos:
  - id: catalog-header-light-theme
    content: Set Header theme="light" on catalog +page.svelte for readable nav on white main
    status: pending
    dependencies: []
  - id: bitrix-getcategories-normalize
    content: Harden getCategories — unify section list filter with product list; parse sections from API
    status: pending
    dependencies: []
  - id: catalog-filters-category-select
    content: Pass categories into CatalogFilters; enable category select; sync with ?category=
    status: pending
    dependencies: [bitrix-getcategories-normalize]
  - id: tests-and-verify-catalog
    content: Extend catalog tests for section response variants; run pnpm run check from app/
    status: pending
    dependencies: [bitrix-getcategories-normalize, catalog-filters-category-select]
---

## Version History

### v1 — 2026-04-10

Initial plan. Complements `.cursor/plans/feature-responsive-migration--catalog-bitrix-images.plan.md` (homepage tile images); this file targets `/catalog` UX and category pipeline.

## Goal

1. **Contrast**: Navigation and header chrome on `http://localhost:5674/catalog` must not use white text on a white page background.
2. **Categories**: Category carousel and category-driven filtering must reflect Bitrix24 catalog sections and behave consistently (URL `?category=`, `/catalog/[slug]` redirect already maps slug → id in `app/src/routes/catalog/[slug]/+page.server.ts`).
3. **Operations**: Document what is required for full production parity with Bitrix24.

## Business Context

Users cannot navigate or trust the catalog if the header is unreadable and if category filters do not reflect CRM inventory.

## Impact Analysis

| Dimension | Score (1-4) | Notes |
|-----------|-------------|--------|
| User | 4 | Direct visibility and navigation |
| Business | 3 | Catalog is core funnel; requires stakeholder metrics for conversion |
| Technical | 3 | Localized to catalog load, Header, filters, Bitrix adapter |
| Team | 2 | Standard Svelte + existing Bitrix client |

Composite: **Medium** (stakeholder KPIs for business impact not provided).

## Decisions

1. **Header**: Use `theme="light"` on `app/src/routes/catalog/+page.svelte` — same pattern as `app/src/routes/about/+page.svelte` line 13 and `app/src/routes/privacy/+page.svelte` line 13.
2. **Bitrix adapter**: Align `catalog.section.list` **filter** with the working `catalog.product.list` pattern in `app/src/lib/server/bitrix24/catalog.ts` (line 64 uses `ACTIVE: 'Y'`); today `getCategories` uses `active: 'Y'` (line 144) — verify against live API and normalize parsing so `sections` is never dropped due to SDK wrapper shape.
3. **CatalogFilters**: Replace disabled “Мебель” placeholder with a real `<select>` over `data.categories`, value from `activeFilters.category`, `onchange` → `updateFilter('category', value)`.
4. **Pagination**: Official docs: 50 sections per request; if tenant has more than 50 sections, implement `start` loop in `getCategories` (out of scope for mock-only verification; note in Verification).

## Architecture

```mermaid
flowchart TB
  subgraph page [Catalog route]
    L["+page.server.ts load"]
    P["+page.svelte"]
    H["Header theme=light"]
    CF["CatalogFilters"]
    CT["CategoryTile carousel"]
  end
  subgraph bx [Bitrix24]
    SL["catalog.section.list"]
  end
  L --> SL
  L --> P
  P --> H
  P --> CF
  P --> CT
  CF -->|"?category="| L
```

## Implementation Context

| Location | Issue |
|----------|--------|
| `app/src/routes/catalog/+page.svelte` | `<Header />` defaults to transparent → white text on `bg-white` main (lines 32-34 vs 34-35). |
| `app/src/lib/components/Header.svelte` | `textColor` / `linkColor` use white when `theme !== 'light'` (lines 39-42). |
| `app/src/lib/server/bitrix24/catalog.ts` | `getCategories` expects `response.result?.sections`; production SDK may differ; filter uses `active` not `ACTIVE` vs product list. |
| `app/src/lib/components/CatalogFilters.svelte` | Category `<select>` is `disabled` with single option (lines 52-59). |

## File Changes

### `app/src/routes/catalog/+page.svelte`

- **What**: `<Header theme="light" />` (or equivalent prop ensuring `text-[var(--color-primary)]` on nav).
- **Why**: Restores readable chrome on white main; matches established routes pattern.
- **Pattern**: `app/src/routes/about/+page.svelte` — `<Header theme="light" />`.

### `app/src/lib/server/bitrix24/catalog.ts`

- **What**: (1) Align `catalog.section.list` `filter` with documented fields and with `getProducts` (`iblockId`, `ACTIVE` / `active` per verified schema). (2) Normalize response: if `result` is an array, or `result.sections` missing but sections exist at another path, map to `SectionListItem[]`. (3) If total &gt; 50, paginate with `start`.
- **Why**: Empty `categories` breaks carousel and filters; Bitrix docs show root payload `{ sections, total }` ([catalog.section.list](https://apidocs.bitrix24.com/api-reference/catalog/section/catalog-section-list.html)).
- **Pattern**: Existing `getProducts` unwrap at lines 92-95; `catalog.test.ts` lines 177-194 for `result.sections`.

### `app/src/lib/components/CatalogFilters.svelte`

- **What**: Add prop `categories: { id: string; name: string }[]` (or import `Category` type). Enable category `<select>`: options “Все” / all categories; value `activeFilters.category ?? ''`; `onchange` → `updateFilter('category', ...)`.
- **Why**: Category UX currently non-functional beyond carousel links.
- **Pattern**: Same `updateFilter` + `URLSearchParams` as brand/color (lines 26-36).

### `app/src/lib/server/bitrix24/catalog.test.ts`

- **What**: Cases for alternate API shapes; assert non-empty mapping after normalization when mock returns fixtures.
- **Why**: Prevent regressions when switching mock ↔ production.

## Commits

### Commit 1: [frontend] Включил светлую тему шапки на каталоге

- catalog-header-light-theme

### Commit 2: [frontend] Нормализовал ответ и фильтр разделов Bitrix в getCategories

- bitrix-getcategories-normalize

### Commit 3: [frontend] Подключил выбор категории в фильтрах каталога

- catalog-filters-category-select

### Commit 4: [frontend] Добавил тесты каталога и проверку типов

- tests-and-verify-catalog

## Verification

- `cd app && pnpm run check`
- `BITRIX24_MODE=mock`: open `/catalog` — header text dark on white; category row shows mock sections; category filter changes `?category=` and filters products.
- `BITRIX24_MODE=production` + valid webhook: confirm `catalog.section.list` returns sections (admin permission per Bitrix docs); clear Redis key for categories tree if stale empty payload cached (`app/src/lib/server/cache/redis.ts`, `CACHE_KEYS.categories.tree()` in `app/src/lib/server/cache/keys.ts` — verify path via Read during develop).

## Full production operation (Bitrix24)

| Requirement | Purpose |
|-------------|---------|
| `BITRIX24_MODE=production` in `app/.env` | Use real API, not mock |
| `BITRIX24_WEBHOOK_URL` | Inbound REST; required when mode is production (`app/src/lib/server/bitrix24/client.ts` lines 7-10) |
| Webhook scope | User must be allowed to run `catalog.section.list` and `catalog.product.list` (Bitrix: insufficient_scope / admin for sections) |
| Catalog iblock | Code uses `iblockId: 14` — must match the production trade catalog; if not, add config and replace hardcoded `14` in `catalog.ts` |
| Section count | If &gt; 50 sections, implement pagination in `getCategories` |
| Redis | Optional in dev; if used, flush or TTL wait after Bitrix taxonomy changes to avoid stale empty arrays |
| Rate limiting | `BITRIX24_RATE_LIMIT_MS` in client (`app/src/lib/server/bitrix24/client.ts` lines 14-15) |

## Risk Mitigation

- **API shape drift**: Defensive unwrap + unit tests; log errors without secrets.
- **Wrong iblock**: Document env-driven iblock id as follow-up if tenant differs.

## Risk Mitigation (L+)

Not applicable (complexity M).
