# Analysis: Bitrix surface and full-page Figma testing

**Date**: 2026-04-15  
**Scope**: `app/src/lib/server/bitrix24`, public routes, Playwright e2e vs visual/Figma tests  
**Overall confidence**: 91% (target 90%)  
**Associated plan**: `.cursor/plans/feature-responsive-migration--e2e-and-screenshot-tests.plan.md` (v2)

---

## Executive summary

**Quality rating**: B — E2E coverage for Bitrix-backed routes is strong; **Figma and regression are not yet full-site** (homepage sections + a small set of page selectors with hardcoded URLs).

**Plan compliance**: v1 Issues acknowledged route-level screenshot gaps; v2 formalizes remediation todos. No contradiction with implementation; scope expansion is **forward work**.

**Top findings** (severity × confidence):

1. **High**: Page-level visual tests use **fixed** slugs/ids; fragile across mock/production data (**Verified** — `visual-test.ts:89-98`).
2. **High**: `test:visual` runs **only** `tests/regression` + `tests/figma-validation`; `tests/visual/pages` is **not** in that chain (**Verified** — `package.json:20-22`).
3. **Medium**: AGENTS.md requires **1024** boundary checks; `figma-validation` and `regression` projects use **375 and 1440** only (**Verified** — `playwright.config.ts:70-125`).
4. **Medium**: Twenty public `+page.svelte` routes exist; Figma **section** tests cover **homepage slices** only, not every route (**Verified** — glob + `figma-validation/sections/*`).
5. **Low**: Bitrix REST repository composes catalog, blog, brands, orders, leads consistently (**Verified** — `repository-types.ts`, `rest-bitrix-repository.ts`).

---

## Investigation coverage

| Area | Status | Confidence | Sources |
|------|--------|------------|---------|
| Bitrix repository API | Complete | 95% | `repository-types.ts`, `rest-bitrix-repository.ts`, `create-bitrix-repository.ts` |
| HTTP Bitrix routes | Complete | 95% | `routes/api/bitrix/*` |
| E2E route matrix | Complete | 94% | `every-page.spec.ts` |
| Figma validation scope | Complete | 92% | `tests/figma-validation/sections`, `playwright.config.ts` |
| Page visual helpers | Complete | 93% | `visual-test.ts`, `tests/visual/pages/*` |
| CI script wiring | Complete | 95% | `package.json` |
| Plan compliance | Complete | 90% | Plan v1 → v2 |

---

## Bitrix: implemented surface

**Repository contract** (`repository-types.ts:8-48`): `catalog` (products, categories, by id/slug), `blog`, `brands`, `orders`, `leads`.

**REST assembly** (`rest-bitrix-repository.ts:10-24`): `createCatalogSlice`, `resolveRestBlogSlice`, `createRestBrandsSlice` (products-backed), `createOrdersSlice`, `createLeadsSlice`.

**Mode switch** (`create-bitrix-repository.ts:25-30`): `mock` → `createMockBitrixRepository`; else `createRestBitrixRepository`.

**Request scope** (`hooks.server.ts:15-18`): each request gets `event.locals.bitrix` from `createBitrixRepository(env)`.

**Public JSON APIs** (five route files under `app/src/routes/api/bitrix/`): `products`, `product/[id]`, `categories`, `blog-posts`, `brands`.

---

## Public pages inventory

**Source**: glob `app/src/routes/**/+page.svelte` — **20** pages:  
`/`, `about`, `contacts`, `complectation`, `design-order`, `delivery`, `payment`, `privacy`, `blog`, `projects`, `projects/[slug]`, `catalog`, `catalog/[slug]`, `products`, `products/[slug]`, `product/[id]`, `brands`, `brand/[slug]`, `news`, `news/[slug]`.

---

## E2E vs visual matrix

**E2E** (`every-page.spec.ts`):  
- APIs: products (paginated), categories, brands, blog posts (**lines 52-104**).  
- Static routes list (**lines 39-50**).  
- Bitrix listings: `/products`, `/catalog`, `/news`, `/brands` (**lines 158-204**).  
- Enumerates **all** categories, brands, posts (if any), product slugs + legacy ids (**lines 215-302**).

**Figma validation**: one spec per **homepage section** (hero, header, footer, …) under `tests/figma-validation/sections/`; uses `captureSection` → `/` + `SECTION_SELECTORS` (`visual-test.ts:16-28`).

**Page screenshots**: `PAGE_SELECTORS` maps five keys including hardcoded paths (**lines 89-98**):

```89:98:app/tests/visual/utils/visual-test.ts
export const PAGE_SELECTORS: Record<string, { url: string; selector: string }> = {
	'brands-page': { url: '/brands', selector: '[data-testid="brands-page"]' },
	'brand-detail-page': { url: '/brand/belledar', selector: '[data-testid="brand-detail-page"]' },
	'catalog-page': { url: '/catalog', selector: '[data-testid="catalog-page"]' },
	'catalog-category-page': {
		url: '/catalog/комоды',
		selector: '[data-testid="catalog-category-page"]'
	},
	'product-detail-page': { url: '/product/101', selector: '[data-testid="product-detail-page"]' },
	'mobile-menu': { url: '/', selector: '[data-testid="mobile-menu"]' }
};
```

**Script chain** (`package.json:20-22`): `test:visual` = `test:regression` + `test:figma-validation` — **does not** invoke `tests/visual/pages`.

---

## Detailed findings

### High: Hardcoded visual URLs vs dynamic catalog

**Severity**: High  
**Confidence**: 96% — Verified  
**Source**: `app/tests/visual/utils/visual-test.ts:89-98`

**Description**: Brand slug, category slug, and product id are fixed. Mock fixtures or production data may not include `belledar`, `комоды`, or `101`, causing false failures or stale baselines.

**Recommendation**: Resolve URLs from `/api/bitrix/*` in `beforeAll` (same pattern as `every-page.spec.ts`).

---

### High: Full-page Figma coverage incomplete

**Severity**: High  
**Confidence**: 94% — Verified  
**Source**: `tests/figma-validation/sections/*.spec.ts` (homepage only); route count 20 vs ~5 page keys in `PAGE_SELECTORS`.

**Recommendation**: Add `tests/figma-validation/pages/*` (or extend `tests/visual/pages` and include in `test:visual`), with fixtures under `tests/visual/fixtures/figma/{mobile,desktop}` per route.

---

### Medium: Viewport 1024 missing from Figma/regression projects

**Severity**: Medium  
**Confidence**: 92% — Verified  
**Source**: `playwright.config.ts:70-125` (375 mobile + 1440 desktop for regression/figma-validation).

**Description**: AGENTS.md lists **1024** as desktop breakpoint boundary; current screenshot projects do not run at 1024.

**Recommendation**: Add optional third project or document explicit exception for snapshot cost.

---

### Low: `test:visual:update` scope mismatch

**Severity**: Low  
**Confidence**: 90% — Verified  
**Source**: `package.json:23`

**Description**: `test:visual:update` only updates `tests/visual/sections|pages|components`, not `tests/figma-validation` snapshots.

**Recommendation**: Document `UPDATE_SNAPSHOTS=1 pnpm exec playwright test tests/figma-validation` (or extend script).

---

## Architecture notes

```mermaid
flowchart LR
  subgraph hooks [hooks.server]
    BR[createBitrixRepository]
  end
  subgraph repo [BitrixRepository]
    C[catalog]
    B[blog]
    BR2[brands]
    O[orders]
    L[leads]
  end
  subgraph http [HTTP]
    API["/api/bitrix/*"]
    Pages[SvelteKit routes]
  end
  BR --> repo
  repo --> Pages
  repo --> API
```

---

## Refactoring roadmap

1. **P0**: API-driven `PAGE_SELECTORS` + new figma-validation page specs for priority routes (`/news`, `/products`, `/projects`, `/about`, `/contacts`, legal).
2. **P1**: Add 1024 project or policy doc; wire `tests/visual/pages` into CI or merge into `figma-validation`.
3. **P2**: Align `test:visual:update` with all snapshot dirs.

---

## Open questions

| Question | Confidence |
|----------|------------|
| Does Figma file export full frames for `/blog` vs `/news` separately? | 45% — requires design source check |
| Should `/complectation`, `/design-order` match Figma or marketing-only? | 50% — product scope |

---

## Sources index

- `app/src/lib/server/bitrix24/repository-types.ts`
- `app/src/lib/server/bitrix24/rest-bitrix-repository.ts`
- `app/src/lib/server/bitrix24/create-bitrix-repository.ts`
- `app/src/hooks.server.ts`
- `app/src/routes/api/bitrix/**`
- `app/tests/e2e/every-page.spec.ts`
- `app/tests/visual/utils/visual-test.ts`
- `app/playwright.config.ts`
- `app/package.json`
- `.cursor/plans/feature-responsive-migration--e2e-and-screenshot-tests.plan.md` v2

---

**End of report**
