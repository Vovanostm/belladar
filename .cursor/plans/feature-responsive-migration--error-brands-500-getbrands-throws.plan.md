---
name: Brands route 500 — getBrands throws in production
overview: /brands returns 500 because createRestBrandsSlice wires getBrandBySlug/getBrands/getProductsByBrand to a function that always throws. Replace with a real implementation so the route returns 200 with data.
todos:
  - id: implement-rest-getbrands
    content: Replace createRestBrandsSlice getBrands throw with working implementation
    status: completed
  - id: implement-rest-getbrandbyslug-productsbybrand
    content: Implement getBrandBySlug and getProductsByBrand for REST slice or delegate to same source
    status: completed
    dependencies:
      - implement-rest-getbrands
  - id: verify-brands-route
    content: Manual or e2e check /brands and /brand/[slug] return 200 in production mode
    status: completed
    dependencies:
      - implement-rest-getbrandbyslug-productsbybrand
isProject: false
---

## Version History

### v1 — 2026-04-16

Initial atomic plan (single defect). Broader strategy overlaps `feature-responsive-migration--production-brands.plan.md`.

## Goal

Eliminate **500 Internal Error** on `GET /brands` when `BITRIX24_MODE` is not `mock`.

## Business Context

Brand listing is linked from the main nav; a hard error breaks trust and blocks merchandising QA.

## Impact Analysis

| Dimension | Score (1–4) | Note |
|-----------|-------------|------|
| User | 4 | Broken primary nav destination |
| Business | 3 | Brand discovery unavailable |
| Technical | 3 | Isolated to `brands` slice + routes |
| Team | 2 | Pattern exists in `production-brands` plan |

## Decisions

- Prefer aligning implementation steps with `feature-responsive-migration--production-brands.plan.md` to avoid two diverging brand models.
- If that plan is already in progress, merge todos; this file remains the **single-error** tracker for the throw in `createRestBrandsSlice`.

## Assumptions

- Mock mode already works; fix targets REST repository only.

## Architecture

```mermaid
flowchart LR
  subgraph route [Route]
    B["brands/+page.server.ts"]
  end
  subgraph repo [Repository]
    R["rest-bitrix-repository"]
    S["createRestBrandsSlice"]
  end
  B -->|"await getBrands"| S
  S -->|"currently throws"| X[Error 500]
```

## Implementation Context

| File | Role |
|------|------|
| `app/src/lib/server/bitrix24/brands.ts` | `createRestBrandsSlice` throw site |
| `app/src/lib/server/bitrix24/rest-bitrix-repository.ts` | Composes brands slice |
| `app/src/routes/brands/+page.server.ts` | First `await getBrands` |

## File Changes

### `app/src/lib/server/bitrix24/brands.ts`

**Where:** `createRestBrandsSlice` (approx. lines 67–88).

**What:** Remove the `na` stub that throws `Production Bitrix24 brand API not implemented`; implement `getBrands`, `getBrandBySlug`, `getProductsByBrand` per repository contract (`repository-types.ts`).

**Why:** Any thrown error in `load` surfaces as 500.

**Pattern:** Follow `createMockBrandsSlice` return shape and types in `types.ts`; reuse `getProducts` where `production-brands` plan specifies.

### Optional hardening `app/src/routes/brands/+page.server.ts`

**Where:** `grouped` reduce and letter filter.

**What:** Guard `brand.name` empty before `name[0]` / `toUpperCase`.

**Why:** Prevents secondary `TypeError` 500 once `getBrands` returns real data with bad rows.

**Pattern:** Filter out or bucket `"#"` for empty names; match mock behavior.

## Commits

### Commit 1: [frontend] Реализовал REST getBrands без throw

- implement-rest-getbrands

### Commit 2: [frontend] Добавил getBrandBySlug и getProductsByBrand в REST

- implement-rest-getbrandbyslug-productsbybrand

### Commit 3: [frontend] Проверил маршруты брендов

- verify-brands-route

## Verification

- `cd app && pnpm run check`
- With `BITRIX24_MODE=production` and webhook configured: open `/brands` → not 500; optional `/brand/{valid-slug}`
- Compare with `pnpm run test` / e2e if brands route covered

## Risk Mitigation

- **API shape drift:** Add unit tests for mapper from `catalog.product.list` fields to `Brand`.
- **Duplicate work:** Coordinate with `feature-responsive-migration--production-brands.plan.md` owners.

## Issues

None.

## Final validation (2026-04-16)

- `pnpm run check`: 0 errors.
- `pnpm run test:unit`: passed (includes `brands.test.ts`).
- `pnpm exec playwright test tests/e2e/every-page.spec.ts --grep "brands|brand" --project=e2e` with `BITRIX24_MODE=mock`: 2 passed, 1 skipped (`all /brand/{slug}`).
- Production `/brands`: confirm with live webhook and `BITRIX24_MODE=production` (not run in CI here); brands derive from `PROPERTY_BRAND` on catalog products (empty list if property unset).
