---
name: Audit clean code — responsive routes and global CSS
overview: Align route-level markup with AGENTS.md two-tier breakpoints (default mobile, lg: desktop); remove sm/md/xl drift in owned surfaces; reduce duplicated layout patterns at route scope.
branch: TBD
created: 2026-04-16
updated: 2026-04-16
version: 1
---

# Audit clean code — responsive routes and global CSS

## Objective

Bring **route-level** Svelte templates and **global styles** in line with [AGENTS.md](../../AGENTS.md) responsive rules (mobile default, `lg:` for desktop; no tablet tier). Address **breakpoint drift** (`sm:`, `md:`, `xl:`) and **repeated layout/grid idioms** where they appear in owned files, without changing Bitrix or component-library internals (those live in the sibling audit plan).

## Primary ownership (exclusive for parallel PRs)

- `app/src/routes/**/*.svelte`
- `app/src/app.css`
- **Out of this plan’s primary edits:** `app/src/routes/**/*.server.ts`, `app/src/lib/components/**`, `app/src/lib/server/**`, `app/package.json`, root `AGENTS.md`

## Out of scope

- Bitrix REST, caching, `+page.server.ts` / `+layout.server.ts` data loading
- `app/src/lib/components/**` (including `Catalog.svelte`, `ProductCard.svelte`, `CatalogFilters.svelte`, `Header.svelte`, `Footer.svelte`)
- Playwright baseline updates unless a route-only change forces them (then list in PR notes)

## P0 / P1 tasks (audit themes)

| Priority | Theme | Action |
|----------|--------|--------|
| P0 | Breakpoint drift vs AGENTS | Replace route-level `sm:` / `md:` / `xl:` layout decisions with mobile-first + `lg:` (or documented exceptions with design sign-off). |
| P0 | Duplicated grid / stack patterns | Deduplicate repeated `grid` / `flex` class strings across **route** templates only; prefer shared layout primitives only if they already exist under routes or `app.css` (do not import new component abstractions into `lib` in this workstream without the components plan). |
| P1 | Route composition consistency | Ensure section wrappers match patterns used elsewhere (stack → row at `lg:`) for SEO-visible structure. |

## Ordered steps

1. Inventory `app/src/routes/**/*.svelte` for `sm:`, `md:`, `xl:` and fixed widths that overflow mobile; record files in PR description.
2. For each route template, map breakpoints to **mobile + `lg:`** per AGENTS; preserve visual intent (use `clamp` / fluid utilities where Figma-equivalent).
3. Audit `app/src/app.css` for breakpoint-related tokens or utilities; align with Tailwind v4 usage in repo.
4. Run verification (below); fix any check failures **only** in primary ownership paths.

## Cross-plan coordination

- **Parallel-safe** with [audit-clean-code--components-accessibility-and-chrome.plan.md](./audit-clean-code--components-accessibility-and-chrome.plan.md) and [audit-clean-code--bitrix-server-and-docs-alignment.plan.md](./audit-clean-code--bitrix-server-and-docs-alignment.plan.md) **if** PRs do not edit files outside the primary globs above.
- **Same-file risk:** `app/src/routes/+layout.svelte` is owned here. If the components plan must change layout imports or props for `base`/navigation, **merge this plan’s layout PR first** or combine in one PR to avoid rebase conflicts.

## Verification

- `cd app && pnpm run check`
- If any owned route affects E2E expectations: `cd app && pnpm run test:e2e` (mock)
- Optional: `cd app && npx playwright test tests/performance/lcp.spec.ts` when hero/layout above-the-fold changes

## Done-when (binary)

- [ ] Every `app/src/routes/**/*.svelte` file either uses **only** mobile + `lg:` (plus documented exceptions in PR) or has an explicit follow-up ticket referenced in the PR.
- [ ] `app/src/app.css` changes (if any) are limited to supporting the above and pass `pnpm run check`.
- [ ] No edits under `app/src/lib/components/**` or `**/*.server.ts` in this workstream’s merge.

## Quality gates

**Hard**

- `pnpm run check` fails after changes → stop and fix before merge.
- Edits outside primary ownership globs without documented coordination → reject.

**Soft**

- Residual `sm:`/`md:`/`xl:` in **components** (not routes) → tracked under the components audit plan.

**Final gate bundle**

- `cd app && pnpm run check`
- `cd app && pnpm run test:e2e` when route markup affects navigation or critical paths

**Escalation**

- After 2 correction iterations on layout regressions, pause and attach failing command output + screenshots (no secrets).

## Workstream IDs (audit brainstorm)

- **W1** — Breakpoint drift (`sm`/`md`/`xl` vs mobile + `lg:`) at **route** level → this plan.
- **W7 (routes)** — Duplicated layout/grid patterns in `app/src/routes/**/*.svelte` only → this plan.

## Context

- [AGENTS.md](../../AGENTS.md) — Responsive Design, breakpoints, verification commands
- Related (Bitrix client / rate limit detail): [.cursor/plans/feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md](./feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md)
