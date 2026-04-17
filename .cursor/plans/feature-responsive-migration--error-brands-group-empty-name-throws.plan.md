---
name: Brands load — TypeError when brand.name is empty
overview: "Harden brands +page.server load: replace b.name.trim() with safe optional chaining so nullish name cannot throw; optional brands.ts search guards; tests via $lib helper or brands.test.ts."
branch: feature/responsive-migration
created: 2026-04-16
version: 2
complexity: S
confidence: 88
confidenceSources:
  - Read app/src/routes/brands/+page.server.ts (filter + letter branch + reduce)
  - Read app/src/lib/server/bitrix24/brands.ts filterBrandsBySearch
  - Read app/src/lib/server/bitrix24/types.ts Brand
confidenceGaps:
  - Whether to fix data at source (brands slice / mapper) vs route-only.
impactScore: Low
impactScoreValue: 6
riskLevel: Low
isProject: false
assumptions:
  - getBrands may eventually return incomplete rows from real Bitrix or bad cache payloads despite Brand.name: string.
reflections:
  - .cursor/reflections/feature-responsive-migration--review-2026-04-16-brands-empty-name.reflection.md
todos:
  - id: filter-empty-names
    content: Filter !brand.name?.trim() before reduce and letter filter; optional log at warn level
    status: pending
    dependencies: []
  - id: test-brands-load-edge
    content: Vitest for grouping or normalizeBrandName with '' and nullish name fixture
    status: pending
    dependencies: [filter-empty-names]
---

## Version History

### v2 — 2026-04-16

- Reconciled with repo: initial filter after `getBrands` already uses `b.name.trim().length > 0`; remaining risk is **nullish** `name` (`b.name.trim()` throws).
- Clarified tests: no existing `+page.server` Vitest files; prefer pure helper test or brands slice test.
- Noted optional upstream hardening: `filterBrandsBySearch` uses `b.name.toLowerCase()` without `?.`.

### v1 — 2026-04-16

## Goal

Prevent **500** / unhandled **TypeError** when a brand row has **missing/nullish** `name` or non-string runtime value. Empty string after trim is already dropped in `+page.server.ts`; optional chaining closes the nullish gap.

## Business Context

Defensive coding keeps the brands page resilient during data migrations.

## File Changes

### `app/src/routes/brands/+page.server.ts`

**Where:** Replace the existing post-`getBrands` filter (currently `b.name.trim().length > 0`) and any other `b.name.trim()` / `brand.name.trim()` uses in this file.

**What:** Use `b.name?.trim()` (or a one-line `const label = b.name?.trim() ?? ''` helper) so the filter is `label.length > 0`; keep letter filter and `reduce` using the same safe label.

**Why:** `b.name.trim()` throws if `name` is undefined at runtime.

**Pattern:** Optional chaining on optional API fields; matches AGENTS.md defensive Bitrix mapping stance (no FSD import groups in this repo).

### Optional — `app/src/lib/server/bitrix24/brands.ts` (same ticket or follow-up)

**What:** In `filterBrandsBySearch`, guard `b.name` / `b.description` / `b.slug` with `?.` or pre-filter empty names so search cannot throw on malformed rows.

## Commits

### Commit 1: [frontend] Защитил группировку брендов от пустого имени

- filter-empty-names

## Verification

- `cd app && pnpm run check`
- Vitest: either (a) unit-test an extracted `groupBrandsByFirstLetter` / `normalizeBrandName` in `$lib`, or (b) extend `app/src/lib/server/bitrix24/brands.test.ts` if hardening the slice; cast fixture as `Brand` with `name: '' as unknown as string` only if testing runtime shape — prefer `as Brand` plus a separate type test or `satisfies` partial only where Vitest allows.

## Risk Mitigation

- If logging dropped rows, use existing server logger pattern in `app/src/lib/server/` (warn, include count or slug only; mask secrets).
- Cap log noise: one warn per request when `filteredCount > 0`, not per row.

## Import / architecture note (Belledar)

`AGENTS.md` does not define React FSD six-group imports or `madge`; this change stays within route + optional `$lib` helper. No new circular dependency risk.
