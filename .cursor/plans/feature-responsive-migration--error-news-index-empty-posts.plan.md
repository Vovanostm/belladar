---
name: News index empty — posts array always empty in UI
overview: "/news renders hero + contacts but zero cards when getBlogPosts returns [] or load catches and returns empty. Fix configuration, error handling, or data so active posts appear when Bitrix blog is intended to be on."
branch: feature/responsive-migration
created: 2026-04-16
version: 1
complexity: S
confidence: 87
confidenceSources:
  - Read app/src/routes/news/+page.server.ts catch returns posts []
  - Explore subagent trace blog.ts resolveRestBlogSlice / empty slice when env gates fail
  - Read .cursor/plans/feature-responsive-migration--production-blog-news.plan.md
confidenceGaps:
  - Target environment (mock vs production) for acceptance test.
impactScore: Medium
impactScoreValue: 9
riskLevel: Low
isProject: false
assumptions:
  - Empty grid is undesired when homepage Blog section shows articles (inconsistent UX).
  - Blog fixtures or iblock should back /news in dev.
reflections: []
todos:
  - id: diagnose-empty-source
    content: Log or trace whether empty is from catch, empty iblock, or env creating createEmptyBlogSlice
    status: completed
    dependencies: []
  - id: fix-config-or-loader
    content: Set BITRIX24_BLOG_SOURCE + BITRIX24_NEWS_IBLOCK_ID or fix mock/fixtures so getBlogPosts returns rows
    status: completed
    dependencies: [diagnose-empty-source]
  - id: optional-empty-state-ui
    content: If no blog configured by design show explicit empty state vs blank grid
    status: completed
    dependencies: [diagnose-empty-source]
---

## Version History

### v1 — 2026-04-16

## Goal

Ensure `/news` lists **at least one** post when backend is configured to serve news, and make misconfiguration **visible** instead of a silent empty grid.

## Business Context

News index is linked as “Блог”; empty content contradicts homepage blog cards and SEO expectations.

## Impact Analysis

| Dimension | Score | Note |
|-----------|-------|------|
| User | 3 | Confusing empty page |
| Business | 3 | Content marketing invisible |
| Technical | 2 | Env + loader |
| Team | 2 | Overlaps production-blog-news plan |

## Decisions

- Align with `feature-responsive-migration--production-blog-news.plan.md` for iblock wiring; this atomic plan covers **empty list** symptom only.

## File Changes

### `app/src/routes/news/+page.server.ts`

**Where:** `try/catch` block (lines 10–32).

**What:** Optionally surface degraded state (e.g. `loadError: true`) or rethrow in dev; ensure production uses correct env so `catch` is not the **normal** path.

**Why:** Silent `posts: []` hides webhook/scope failures.

**Pattern:** Match `api/bitrix/blog-posts` error contract if adding structured error info.

### `app/src/lib/server/bitrix24/blog.ts`

**Where:** `resolveRestBlogSlice`, `normalizeBlogSource`, `parsePositiveIblockId`.

**What:** Verify gates for `createIblockBlogSlice`; document required env in `.env.template`.

**Why:** Empty slice when blog explicitly off, invalid source, `bitrix` without iblock id, or neither iblock id nor bitrix source (see `resolveRestBlogEnv`).

### `app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts`

**Where:** Active posts.

**What:** Ensure mock mode returns non-empty `active` posts for local QA.

**Why:** Predictable Storybook/e2e.

## Commits

### Commit 1: [frontend] Включил данные блога для списка новостей

- fix-config-or-loader

### Commit 2: [frontend] Уточнил пустое состояние /news

- optional-empty-state-ui

## Verification

- `/news` shows card grid with expected slugs in mock mode.
- With production env + iblock: posts from portal appear; no silent empty when API errors (log/metric).

## Risk Mitigation

- Do not log PII; mask webhook in logs per AGENTS.md.

## Final validation

- All todos completed. `pnpm run check`: 0 errors. Vitest: `blog.test.ts` passed.

## Issues

- [brands.test] Duplicate keys in `product()` helper broke `pnpm run check`; fixed by single spread merge (unrelated to news; required for gate).
