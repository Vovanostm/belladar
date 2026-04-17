---
name: E2E and screenshot tests
overview: Bitrix-backed surface inventory; route-level E2E already broad; extend Figma and regression coverage to all public pages and 375/1024/1440 policy; stabilize visual selectors for dynamic Bitrix data.
branch: feature/responsive-migration
created: 2026-04-15
updated: 2026-04-15
version: 3
complexity: L
confidence: 92
confidenceSources:
  - Phase 0 read feature-responsive-migration--e2e-and-screenshot-tests v1
  - app/src/lib/server/bitrix24/repository-types.ts BitrixRepository contract
  - app/tests/e2e/every-page.spec.ts route matrix
  - app/tests/visual/utils/visual-test.ts PAGE_SELECTORS
  - app/playwright.config.ts projects viewports
  - User request full pages + Figma screenshots
  - User P0 2026-04-15 1024 third project yes
  - figma/specs/FIGMA_ANALYZER_SUMMARY.md node 1-247 scope
  - prd/VISUAL_TESTING.md fixture viewports
  - app/tests/functional/qa-manual.spec.ts manual scope
impactScore: High
impactScoreValue: 13
riskLevel: High
isProject: false
assumptions:
  - Figma exports exist or are generated per route; thresholds stay 0.05% regression / 0.5% Figma unless SDD overrides.
  - Staging secrets and BASE_URL supplied by CI or runbook; never committed.
  - 1024 snapshot projects run the same figma-validation and regression suites as 375/1440 (full matrix); CI time grows ~1.5× vs two viewports.
  - Routes without a dedicated Figma frame in the analyzer export rely on design tokens + manual QA per prd/VISUAL_TESTING.md until frames exist.
reflections: []
todos:
  - id: verify-e2e-check-visual
    content: Run pnpm check, test:e2e (mock), test:visual; document staging smoke optional
    status: pending
    dependencies: []
  - id: bitrix-pages-route-matrix
    content: Align 20 +page routes with e2e STATIC/dynamic coverage; list gaps (e.g. blog vs news)
    status: pending
    dependencies: []
  - id: viewport-1024-policy
    content: Add figma-validation-lg + regression-lg 1024×900; wire fixtures figma/lg; extend Viewport type
    status: pending
    dependencies: []
  - id: visual-selectors-dynamic
    content: Replace hardcoded PAGE_SELECTORS URLs with API-resolved slug/id (mirror every-page pattern)
    status: pending
    dependencies:
      - bitrix-pages-route-matrix
  - id: figma-route-coverage
    content: Add tests/figma-validation/pages (or extend visual/pages) for listing+detail routes missing fixtures
    status: pending
    dependencies:
      - visual-selectors-dynamic
  - id: regression-route-coverage
    content: Add tests/regression/pages snapshots for key routes or defer with Issues entries
    status: pending
    dependencies:
      - figma-route-coverage
---

# Plan: E2E and screenshot tests

## Version history

### v3 — 2026-04-15

- **Changes**: Stakeholder Q&A locked; route tiers from `figma/specs/FIGMA_ANALYZER_SUMMARY.md`, `prd/VISUAL_TESTING.md`, `qa-manual.spec.ts`; 1024 implementation scope = **full** third project (not doc-only deferral).
- **Reason**: User confirmed 1024; secondary routes Figma vs manual cross-checked against specs.

### v2 — 2026-04-15

- **Changes**: Bitrix inventory; scope full public pages vs current section-only Figma tests; viewport 1024 gap; dynamic `PAGE_SELECTORS`; new pending todos; removed completed v1 todos from frontmatter.
- **Reason**: User request for full page testing including Figma-aligned screenshots; analysis of repo vs AGENTS viewport rule.
- **Reflection path**: —
- **Deleted todos (from v1 frontmatter)**: e2e-blog-contract, e2e-integration-dynamic-id, e2e-staging-script, prod-config-links, screenshot-matrix, screenshot-coverage-gap, verify-all (superseded by verify-e2e-check-visual).

### v1 — 2026-04-15

- Initial e2e + screenshot plan (see Issues below for carried forward gaps).

## Goal

1. **Bitrix**: Single repository contract (catalog, blog, brands, orders, leads) behind `createBitrixRepository`; public HTTP surface under `/api/bitrix/*` for catalog and content feeds.
2. **E2E**: Keep **mock** CI stable; **every-page** already walks static routes, listings, and all Bitrix-driven slugs/ids where data exists.
3. **Screenshots**: **Full route** Figma validation and regression, not only homepage **sections**; align with **375 / 1024 / 1440** policy where feasible.

## Bitrix surface (code inventory)

| Slice | Methods (summary) | HTTP (storefront) |
|--------|-------------------|-------------------|
| catalog | products, product by id/slug, categories | `/api/bitrix/products`, `/api/bitrix/product/[id]`, `/api/bitrix/categories` |
| blog | posts, count, by slug | `/api/bitrix/blog-posts` |
| brands | list, counts, by slug, products by brand | `/api/bitrix/brands` |
| orders | create, status | checkout `/api/checkout` (server uses slice) |
| leads | create | contact/lead server paths |

**Runtime**: `hooks.server.ts` sets `event.locals.bitrix` from `createBitrixRepository(env)`; mode `mock` vs `production` from `BITRIX24_MODE`.

## Route vs test coverage (high level)

- **+page routes**: 20 files under `app/src/routes/**/+page.svelte`.
- **E2E** (`tests/e2e/every-page.spec.ts`): static paths (incl. `/blog`), projects slugs, `/products`, `/catalog`, `/news`, `/brands`, every category/brand/post (if posts exist)/product slug and legacy id, `/catalog/new` redirect.
- **Figma validation** (`tests/figma-validation/sections/*`): homepage sections only; viewports **375 and 1440** via `figma-validation-mobile` / `figma-validation-desktop` — **no 1024 project**.
- **Page-level visual** (`tests/visual/pages/*.spec.ts`): uses `PAGE_SELECTORS` with **hardcoded** URLs (e.g. `/product/101`, `/brand/belledar`, `/catalog/комоды`); **not** all routes; **not** wired into `pnpm run test:visual` (that runs `tests/regression` + `tests/figma-validation` only).

## Stakeholder decisions (2026-04-15)

| Question | Answer |
|----------|--------|
| Add **1024** as third Playwright project for Figma/regression? | **Yes** — implement `figma-validation-lg` and `regression-lg` at **1024×900** for the **same** section and page specs (full matrix). |
| Figma for `/blog`, `/complectation`, `/design-order`, `/payment`, `/privacy`, etc.? | **Yes in principle**; **specs/manual check**: `FIGMA_ANALYZER_SUMMARY` maps **homepage** node `1:247` (sections incl. Blog block `1:946`), not separate full-page frames for every marketing route. `prd/VISUAL_TESTING.md` documents **375 + 1440** fixtures today; `qa-manual.spec.ts` is **homepage-focused** smoke. **Tier C** routes (below) use **tokens + E2E + manual** until Figma exports exist; add page-level Figma tests when frames are added. |

## Route tiers (spec-backed)

| Tier | Routes / scope | Figma source | Tests |
|------|----------------|--------------|--------|
| **A** | Homepage sections (header, hero, about, catalog, portfolio, novinki, decor, contacts, blog section, footer) | `figma/specs/FIGMA_ANALYZER_SUMMARY.md` node IDs | Existing `tests/figma-validation/sections` + 1024 project |
| **B** | `/catalog`, `/catalog/[slug]`, `/products`, `/products/[slug]`, `/product/[id]`, `/brands`, `/brand/[slug]`, `/news`, `/news/[slug]` | `figma/specs/*-DEEP.md`, product-detail JSON, catalog specs | `tests/visual/pages`, new `tests/figma-validation/pages`; dynamic URLs |
| **C** | `/blog`, `/projects`, `/projects/[slug]`, `/about`, `/contacts`, `/complectation`, `/design-order`, `/delivery`, `/payment`, `/privacy` | No dedicated rows in `1:247` analyzer table for standalone legal/marketing pages | E2E + Storybook where applicable; **manual** checklist per `VISUAL_TESTING.md`; add Figma baselines when design provides exports |

## Decisions

- Treat **functional full-site** coverage as **e2e** (already extensive); treat **Figma alignment** as **incremental page-level** specs + fixtures under `tests/visual/fixtures/figma/{mobile,lg,desktop}` once 1024 lands.
- Resolve **dynamic** PDP/category/brand URLs in visual tests via the same API helpers pattern as e2e to avoid mock/production drift.
- **prd/VISUAL_TESTING.md** will need a follow-up edit listing **lg** baselines and three viewport rows when implementation ships (develop step, not this plan file only).

## File changes (execution — for /custom/develop)

| Where | What | Why |
|--------|------|-----|
| `app/playwright.config.ts` | **`figma-validation-lg` + `regression-lg`** at 1024×900 (required) | Stakeholder yes; AGENTS.md `lg:` boundary |
| `app/tests/visual/utils/visual-test.ts` | `Viewport` includes `lg`; `fixtures/figma/lg/`; API-driven URL builder for page captures | Remove hardcoded Bitrix ids/slugs |
| `prd/VISUAL_TESTING.md` | Add `lg` row to Figma baseline table | Align docs with three viewports |
| `app/tests/figma-validation/pages/*.spec.ts` (TO CREATE) | Tier **B** first; Tier **C** as exports appear | User intent + tier table |
| `app/tests/regression/pages/*.spec.ts` (TO CREATE) | Dev baseline snapshots for same routes | Regression matrix parity |
| `app/tests/visual/fixtures/figma/**` | New PNGs from Figma exports per route | Baselines |
| `README.md` or `prd/SDD_BITRIX24_PRODUCTION_TESTING.md` | Document ordering: `figma:download` → `test:figma-validation` | Operator clarity |

## Commits

### Commit 1: [frontend] Зафиксировал матрицу маршрутов и динамические селекторы визуальных тестов

- visual-selectors-dynamic
- bitrix-pages-route-matrix

### Commit 2: [frontend] Добавил проект Playwright 1024 и политику viewport

- viewport-1024-policy

### Commit 3: [frontend] Добавил Figma-валидацию и регрессию для недостающих страниц

- figma-route-coverage
- regression-route-coverage

### Commit 4: [frontend] Обновил документацию прогона check e2e visual

- verify-e2e-check-visual

## Verification

```bash
cd app && pnpm run check
cd app && pnpm run test:e2e
cd app && pnpm run test:visual
# Optional: UPDATE_SNAPSHOTS=1 for new baselines only after review
```

## Issues (carried from v1 + v2)

- Route-level regression under `tests/regression/sections` is **homepage-only**; listing/detail pages need `tests/regression/pages` or explicit deferral.
- `test:visual:update` targets `tests/visual/sections|pages|components` but **not** `tests/figma-validation` — document separate update path for Figma page tests.
- **Blog** route `/blog` in e2e allows minimal content; **news** uses Bitrix posts — clarify product expectation for `/blog` vs `/news` in docs if stakeholders require parity.

## Risks

| Risk | Mitigation |
|------|------------|
| Figma asset lag vs code | Version fixtures; gate on optional CI job |
| Flaky full-page shots | Mask timestamps; stable `data-testid` roots; network idle + font wait (existing helper) |
| 1024 tripling snapshot count | Accepted: full matrix per stakeholder; optional CI sharding later |

## References

- [prd/SDD_BITRIX24_PRODUCTION_TESTING.md](../../prd/SDD_BITRIX24_PRODUCTION_TESTING.md)
- [prd/VISUAL_TESTING.md](../../prd/VISUAL_TESTING.md) — fixtures, manual copy path
- [figma/specs/FIGMA_ANALYZER_SUMMARY.md](../../figma/specs/FIGMA_ANALYZER_SUMMARY.md) — node `1:247` section scope
- [app/tests/functional/qa-manual.spec.ts](../../app/tests/functional/qa-manual.spec.ts) — manual QA smoke
- [AGENTS.md](../../AGENTS.md) — viewports, `test:visual`
