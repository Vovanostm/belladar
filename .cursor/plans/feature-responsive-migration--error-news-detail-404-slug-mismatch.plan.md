---
name: News detail 404 — slug vs Bitrix CODE mismatch
overview: "Listing maps posts to /news/{slug} but getBlogPostBySlug filters iblock by CODE only; if CODE empty or differs from list slug, detail returns 404 while list shows the article. Align mapping and fetch criteria."
branch: feature/responsive-migration
created: 2026-04-16
version: 1
complexity: M
confidence: 89
confidenceSources:
  - Read app/src/routes/news/[slug]/+page.server.ts (404 when !post)
  - Explore subagent blog.ts mapRowToBlogPost vs getBlogPostBySlug filter
confidenceGaps:
  - Whether to change Bitrix data vs code-only fix (business preference).
impactScore: Medium
impactScoreValue: 10
riskLevel: Moderate
isProject: false
assumptions:
  - Observed 404 for slugs that exist on homepage/blog cards.
reflections: []
todos:
  - id: audit-slug-vs-code
    content: Trace mapRowToBlogPost slug and iblock getBlogPostBySlug filter fields
    status: completed
    dependencies: []
  - id: unify-detail-fetch
    content: Fetch detail by same key as list (CODE OR id fallback) so URL always resolves
    status: completed
    dependencies: [audit-slug-vs-code]
  - id: add-regression-test
    content: Unit or integration test list slug equals detail resolution for mock fixtures
    status: completed
    dependencies: [unify-detail-fetch]
---

## Version History

### v1 — 2026-04-16

## Goal

Eliminate **404** on `/news/[slug]` for slugs that are **linked from the news index or homepage** when the post exists in Bitrix.

## Business Context

Broken article links harm SEO and user trust; list/detail must be consistent.

## Architecture

```mermaid
sequenceDiagram
  participant L as getBlogPosts
  participant D as getBlogPostBySlug
  participant B as Bitrix iblock
  L->>B: list elements
  D->>B: filter CODE=slug
  Note over L,D: Mismatch if slug from name slugify but CODE empty
```

## File Changes

### `app/src/lib/server/bitrix24/blog.ts`

**Where:** `mapRowToBlogPost`, `createIblockBlogSlice` → `getBlogPostBySlug`.

**What:** Ensure `slug` used in URLs is always searchable in detail query (set CODE in Bitrix, or query by `XML_ID`/id when CODE missing, or store canonical slug in a dedicated field).

**Why:** Single source of truth between list URLs and detail fetch.

**Pattern:** Mirror mock `blog-posts.ts` slugs in REST mapper tests.

### `app/src/routes/news/[slug]/+page.server.ts`

**Where:** After `getBlogPostBySlug`.

**What:** Optional secondary lookup by id if slug param is numeric fallback — only if product requires it.

**Why:** Last-resort compatibility.

## Commits

### Commit 1: [frontend] Синхронизировал slug статьи блога с выборкой в Bitrix

- unify-detail-fetch

### Commit 2: [frontend] Добавил тест согласованности списка и детали новости

- add-regression-test

## Verification

- Click each post on `/news` → 200.
- Homepage blog section links → article opens.

## Risk Mitigation

- Changing REST filters may increase API calls; use caching per existing Redis patterns if needed.

## Final validation

- All todos completed. `pnpm run check`: 0 errors. `vitest run src/lib/server/bitrix24/blog.test.ts`: 11 passed. `+page.server.ts`: unchanged (lookup fully handled in `getBlogPostBySlug`).

## Issues

- None.
