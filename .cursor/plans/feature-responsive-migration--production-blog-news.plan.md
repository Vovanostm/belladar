---
name: Production blog /news without 500
overview: Choose data source (Bitrix REST, static, CMS, or empty slice); implement blog slice for REST repo; guarantee HTTP 200 on /news and /news/[slug] in production.
branch: feature/responsive-migration
created: 2026-04-13
updated: 2026-04-15
version: 1
complexity: M
confidence: 88
confidenceSources:
  - Read blog.ts createUnavailableBlogSlice throws (lines 51-66)
  - Read rest-bitrix-repository.ts uses createUnavailableBlogSlice (line 19)
  - Read news/+page.server.ts uncaught Promise from blog methods (lines 10-13)
  - Read types.ts BlogPost contract (lines 52-63)
  - follow-up Phase B options table
impactScore: Medium
impactScoreValue: 10
riskLevel: Moderate
isProject: false
assumptions:
  - Short-term acceptable fix is B4 (empty slice) until portal iblock is confirmed; product may mandate B1 immediately.
  - No change to mock repository behavior beyond shared mapping helpers if extracted.
reflections: []
todos:
  - id: decide-source
    content: Document chosen strategy (B1/B3/B4) and env vars in docs/bitrix/blog.md
    status: completed
    dependencies: []
  - id: implement-slice
    content: createRestBlogSlice OR createEmptyBlogSlice OR static slice + mappers to BlogPost
    status: completed
    dependencies:
      - decide-source
  - id: wire-rest-repo
    content: rest-bitrix-repository uses new slice; optional env gate BITRIX24_BLOG_SOURCE
    status: completed
    dependencies:
      - implement-slice
  - id: routes-and-api
    content: Harden news loaders + api/blog-posts for never-500; optional PageData flag
    status: completed
    dependencies:
      - wire-rest-repo
  - id: tests-env
    content: Vitest for slice; .env.template; smoke checklist
    status: completed
    dependencies:
      - routes-and-api
---

# Production blog: `/news` without 500

## Goal

In `BITRIX24_MODE=production`, **`GET /news`** and **`GET /news/[slug]`** must return **200** with real data, static data, or an **intentional empty state** — blog slice does not throw for “not configured”; routes and API are hardened for transport failures.

Align **`GET /api/bitrix/blog-posts`** with the same behavior (JSON **200** with `{ posts: [], total: 0 }` or data, not **500** for “not configured”).

## Business context

News listing and article pages are part of the public site; production smoke and SEO expect **200**. Throwing from the repository violates the repository pattern (failures should be handled at route or mapped to domain results).

## Strategy options (pick one; combine B4 + B1 in phases allowed)

| ID | Approach | When to use | Outcome |
|----|-----------|---------------|---------|
| **B1** | **Bitrix REST** — list/detail for an **iblock** or **lists** entity on the same portal | Portal has (or will add) a news iblock; webhook has scopes | Full parity with mock shape `BlogPost` |
| **B2** | **CRM / lists** REST (`crm.item.*`, `lists.element.*`) | News stored as CRM/list, not iblock | Map fields to `BlogPost` |
| **B3** | **Static** — committed JSON/MD under `app/src/lib/data/` or `content/` | Marketing controls content in Git | No Bitrix dependency for copy |
| **B4** | **Empty slice** — `getBlogPosts` → `[]`, `getBlogPostsCount` → `0`, `getBlogPostBySlug` → `null` | Fast unblock; Bitrix news later | **200** everywhere; empty UI |

**Recommendation:** Ship **B4** first (same sprint as wiring), then **B1** behind `BITRIX24_NEWS_IBLOCK_ID` (or similar) once discovered via `catalog.catalog.list` / portal admin / `bitrix:test` scripts — document in `docs/bitrix/blog.md`.

## Architecture

```mermaid
flowchart TB
  subgraph prod [Production]
    R[createRestBitrixRepository]
    BS[Blog slice]
    R --> BS
  end
  subgraph sources [Data sources - one active]
    B1[Bitrix iblock/list REST]
    B3[Static module]
    B4[Empty/no-op]
  end
  BS --> sources
  subgraph routes [Routes]
    NL["/news"]
    ND["/news/slug"]
    API["/api/bitrix/blog-posts"]
  end
  BS --> NL
  BS --> ND
  BS --> API
```

## Decisions (record in `docs/bitrix/blog.md` when implementing)

| Topic | Decision space |
|-------|----------------|
| `simulateDelay` in production | Ignore or no-op in REST/empty slice (mock-only UX). |
| Unknown slug | Already **404** in `news/[slug]/+page.server.ts` when `null` — keep. |
| API errors | Prefer returning `{ posts: [], total: 0 }` for config-off empty mode; use **500** only for unexpected transport errors after retries. |

## Assumptions

- `BlogPost` in `app/src/lib/server/bitrix24/types.ts` remains the contract; mappers normalize Bitrix camelCase fields.
- Webhook scopes for B1 may require portal operator to enable **iblock** or **lists** — out of code scope; document checklist.

## Implementation context

- **Throw site:** ```51:66:app/src/lib/server/bitrix24/blog.ts``` (`createUnavailableBlogSlice`).
- **Wiring:** ```17:23:app/src/lib/server/bitrix24/rest-bitrix-repository.ts``` sets `blog: createUnavailableBlogSlice()`.
- **Loaders:** ```10:13:app/src/routes/news/+page.server.ts``` await blog methods without try/catch — throws propagate to **500**.
- **Fixture reference for mapping:** `app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts` (shape + fields).

## File changes

### Where: `app/src/lib/server/bitrix24/blog.ts`

**What:** Add one or more of: `createEmptyBlogSlice()` (returns empty data, never throws); `createRestBlogSlice(deps: { callMethod; iblockId; ... })` for B1/B2 with mappers from API rows → `BlogPost`; `createStaticBlogSlice(posts: BlogPost[])` for B3. Keep `createMockBlogSlice` / `createUnavailableBlogSlice` or remove unused throw path from production wiring only.

**Why:** Centralize behavior; REST repo imports one factory.

**Pattern:** Pure async functions; `callMethod` matches `BitrixCallMethod` from `catalog.ts`.

### Where: `app/src/lib/server/bitrix24/rest-bitrix-repository.ts`

**What:** Replace `createUnavailableBlogSlice()` with chosen slice (empty, static, or REST). Optional: read `env.BITRIX24_BLOG_SOURCE` or `BITRIX24_NEWS_IBLOCK_ID` from `$env/dynamic/private` passed from factory — **if** env is added, extend `createBitrixRepository` env type and `.env.template` only in coordination with [bitrix24-mode-normalization.plan.md](./feature-responsive-migration--bitrix24-mode-normalization.plan.md).

**Why:** Single composition point.

### Where: `app/src/routes/news/+page.server.ts`, `app/src/routes/news/[slug]/+page.server.ts`

**What:** Optional `try/catch` + `error(503, …)` only if external dependency hard-down; for “no content configured” prefer **empty slice (B4)** so default is **200**. Ensure `simulateDelay` does not assume mock.

**Why:** Defense in depth.

### Where: `app/src/routes/api/bitrix/blog-posts/+server.ts`

**What:** On expected empty/config-off, return **200** + `{ posts: [], total: 0 }` instead of **500** when the failure is “blog not configured” (if distinguishable).

**Why:** API consumers see stable contract.

### Where: `docs/bitrix/blog.md` (TO CREATE)

**What:** One page — chosen strategy, env vars, operator steps (iblock id discovery), link to Bitrix REST docs for used methods.

**Why:** Onboarding and audit.

### Where: `.env.template`

**What:** Comment lines for optional `BITRIX24_NEWS_IBLOCK_ID` and/or `BITRIX24_BLOG_SOURCE=empty|bitrix|static` (exact names to match implementation).

**Why:** Discoverability.

### Where: `app/src/lib/server/bitrix24/*.test.ts` (new or extend)

**What:** Tests for empty slice; for REST slice, mock `callMethod` returns shaped payloads; regression: production repo never throws from blog methods for “no config” if B4.

**Why:** Prevents **500** regression.

## Commits

Belledar convention: English semantic messages (`feat:`, `chore:`, `docs:`).

### Commit 1: feat: add production blog slice and wire REST repository

- decide-source (doc stub acceptable in same commit or prior)
- implement-slice
- wire-rest-repo

### Commit 2: fix: harden news routes and blog-posts API for empty state

- routes-and-api

### Commit 3: docs: Bitrix blog operator notes and env template

- tests-env (split if large: `test:` commit for vitest only)

## Verification

```bash
cd app && pnpm run check
cd app && pnpm exec vitest run src/lib/server/bitrix24
```

**Manual / browser:** `BITRIX24_MODE=production` + valid webhook — `/news` **200**; `/news/unknown-slug` **404**; `/api/bitrix/blog-posts` **200** with JSON body.

## Risk mitigation

| Risk | Mitigation |
|------|------------|
| Wrong iblock id wipes content | Staging first; read-only list test |
| Bitrix field names differ | Mapper unit tests with fixture JSON |
| Scope creep to full CMS | Bound to `BlogPost` fields only v1 |

## Relation to other plans

- **Supersedes** Phase B narrative in [feature-responsive-migration--bitrix-follow-up-delivery.plan.md](./feature-responsive-migration--bitrix-follow-up-delivery.plan.md) for blog scope — keep that file for brands/C/D/E or add “see production-blog-news plan” under Phase B.
- [feature-responsive-migration--delivery-quality-gates.plan.md](./feature-responsive-migration--delivery-quality-gates.plan.md) — run G3 on `/news` after implementation.

## Version history

- **v1 — 2026-04-13:** Initial plan from `/custom/plan` (production blog options + no 500).

## Completion (2026-04-15)

All todos completed. `pnpm run check`: 0 errors. Vitest: `pnpm exec vitest run src/lib/server/bitrix24/blog.test.ts src/lib/server/bitrix24/client.test.ts src/lib/server/bitrix24/create-bitrix-repository.test.ts` — passed. Production REST blog: `resolveRestBlogSlice` (default empty slice; optional `BITRIX24_BLOG_SOURCE=bitrix` + `BITRIX24_NEWS_IBLOCK_ID` for `iblock.element.list`). `createUnavailableBlogSlice` removed. News list and API return stable empty payloads on blog failure; article detail returns 503 on blog transport failure after retries; catalog block in article falls back to empty products.

## Issues

None.
