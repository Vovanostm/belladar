---
name: Fixtures and test data
overview: Structure, extend, and maintain Bitrix-facing mock fixtures and shared test factories so mock mode, Vitest, and Playwright stay aligned with production domain types and SDD release gates.
branch: feature/responsive-migration
created: 2026-04-15
updated: 2026-04-15
version: 1
complexity: M
confidence: 82
confidenceSources:
  - app/src/lib/server/bitrix24/mock/fixtures/*.ts
  - repository-types.ts and types.ts contracts
  - prd/SDD_BITRIX24_PRODUCTION_TESTING.md (dynamic ids, empty blog)
impactScore: Medium
impactScoreValue: 8
riskLevel: Moderate
isProject: false
assumptions:
  - Mock remains primary fast path for CI; staging Bitrix is separate (see e2e/screenshot plan).
  - No duplicate “second catalog” in DB; fixtures live in TS modules or JSON imported by TS.
reflections: []
todos:
  - id: inventory-contracts
    content: Map fixture files to domain types (Product, Category, BlogPost, Brand, Lead mocks) and list gaps vs rest slices
    status: completed
    dependencies: []
  - id: normalize-layout
    content: Agree fixture module layout (single index re-export vs per-domain files); document in app/src/lib/server/bitrix24/mock/fixtures/README.md
    status: completed
    dependencies:
      - inventory-contracts
  - id: factories-optional
    content: Add minimal factory helpers (e.g. buildProduct overrides) only where ≥2 tests need variants; avoid empty interfaces
    status: completed
    dependencies:
      - normalize-layout
  - id: parity-checklist
    content: Add checklist row in prd/SDD or docs/testing — when REST mapper changes, which fixtures must update
    status: completed
    dependencies:
      - factories-optional
  - id: verify-vitest
    content: pnpm run test:unit for bitrix24; pnpm run check
    status: completed
    dependencies:
      - parity-checklist
---

# Plan: Fixtures and test data

## Goal

Keep **mock Bitrix data** truthful relative to **`BitrixRepository` contracts** so local development, **Vitest**, and **`BITRIX24_MODE=mock` Playwright** do not drift from production mappers. Support **SDD** scenarios (empty blog, edge catalog rows) without hardcoding portal-specific IDs in shared fixtures.

## Scope

**In scope**

- Files under `app/src/lib/server/bitrix24/mock/fixtures/` and consumers (`mock-client.ts`, `mock-bitrix-repository.ts`, stories).
- Optional thin **builders** for tests (e.g. one-off inactive product, missing image).
- Documentation: fixture ownership and update triggers.

**Out of scope**

- Live Bitrix export pipelines (use `bitrix-test-connection` / operator scripts separately).
- Large binary assets (continue using `app/static/images/`; document size budget elsewhere).

## Current anchors

| Area | Typical path |
|------|----------------|
| Products | `mock/fixtures/products.ts` |
| Categories | `mock/fixtures/categories.ts` |
| Blog | `mock/fixtures/blog-posts.ts` |
| Brands | fixtures + `brands` slice assumptions |
| Types | `app/src/lib/server/bitrix24/types.ts`, `repository-types.ts` |

## Work breakdown

### 1. Inventory contracts (`inventory-contracts`)

- List each fixture array/object and the **server type** it must satisfy after mapping.
- Note **gaps**: e.g. brands count vs e2e expectations, blog posts for news listing, product fields used on PDP but missing in fixtures.
- Cross-check **`mock/mock-client.ts`** method shapes vs REST method names.

### 2. Normalize layout (`normalize-layout`)

- Prefer **explicit exports** from a small `fixtures/index.ts` if it reduces import churn; otherwise document “import from domain file only”.
- Add **`mock/fixtures/README.md`**: purpose, no secrets, how to add a product row, link to `AGENTS.md` Bitrix section.

### 3. Factories (`factories-optional`)

- Introduce helpers only with **concrete call sites** (YAGNI): e.g. `makeBlogPost(overrides: Partial<BlogPost>): BlogPost` if multiple tests need inactive or empty slug.
- Do **not** add speculative empty interfaces.

### 4. Parity checklist (`parity-checklist`)

- In `prd/SDD_BITRIX24_PRODUCTION_TESTING.md` or `docs/testing/` — table: **mapper / slice file** → **fixture file** → **manual verify step** (or Vitest file).

### 5. Verification (`verify-vitest`)

- `cd app && pnpm run check`
- `cd app && pnpm exec vitest run src/lib/server/bitrix24`

## Commits (suggested)

1. `docs: document mock fixtures layout and parity checklist`
2. `chore: align fixtures with catalog/blog/brand contracts` (if code changes)
3. `test: add fixture factories for edge cases` (only if factories land)

## Risks

| Risk | Mitigation |
|------|------------|
| Fixtures grow unbounded | Cap list sizes; document “e2e samples first N only” |
| REST field rename | Parity checklist + single mapper test per entity |

## References

- [prd/SDD_BITRIX24_PRODUCTION_TESTING.md](../../prd/SDD_BITRIX24_PRODUCTION_TESTING.md)
- [AGENTS.md](../../AGENTS.md) — Bitrix mock vs production

## Version history

- **v1 — 2026-04-15:** Initial plan (fixtures + test data).

## Completion (2026-04-15)

All todos completed. **svelte-check:** 0 errors. **Vitest** `pnpm exec vitest run src/lib/server/bitrix24`: 53 tests passed. **Factories:** No new shared factories — Vitest suites use mocked `BitrixCallMethod` or inline objects; `products.ts` already uses an internal `createProduct` for rows (YAGNI).

## Issues

- None.
