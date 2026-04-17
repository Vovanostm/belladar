---
name: Audit clean code — components, accessibility, and chrome
overview: Fix CatalogFilters navigation and a11y; ensure Header/Footer links respect app base; validate ContactForm submit path; remove redundant accessible names (e.g. ProductCard); align component breakpoints and grid duplication with AGENTS.
branch: TBD
created: 2026-04-16
updated: 2026-04-16
version: 1
---

# Audit clean code — components, accessibility, and chrome

## Objective

Remediate **library components** and **site chrome** for accessibility, correct **SvelteKit navigation** (avoid ad-hoc `window.location` where `goto` + `resolve` is appropriate), **base-aware URLs** for internal links, and **responsive consistency** (`sm`/`md`/`xl` drift vs mobile + `lg:`) within `app/src/lib/components/**`.

## Primary ownership (exclusive for parallel PRs)

- `app/src/lib/components/**/*.svelte`
- When `pnpm run test:storybook` fails on intentional visual changes: update committed snapshots under `app/tests/storybook/` (paths match `playwright-storybook.config.ts` / repo layout).
- **Out of this plan’s primary edits:** `app/src/routes/**/*.svelte`, `app/src/routes/**/*.server.ts`, `app/src/lib/server/**`, `app/src/app.css`, `AGENTS.md`, `app/package.json`

## Out of scope

- Bitrix REST implementation, Redis, API route handlers
- Route-only templates (see sibling plan)
- Figma asset pipeline and new design tokens unless required for a11y contrast fixes

## P0 / P1 tasks (audit themes)

| Priority | Theme | Cited area | Action |
|----------|--------|------------|--------|
| P0 | CatalogFilters | `CatalogFilters.svelte` uses `window.location.search` / `window.location.href` | Prefer SvelteKit **`goto`** from `$app/navigation` with **`resolve`** / `URLSearchParams` from `$page.url` (SSR-safe where applicable); preserve filter query shape; keyboard and focus management for filter controls. |
| P0 | Header / Footer internal hrefs | Links without `base` | Use **`$app/paths`** `base` (or equivalent app pattern) for internal targets so deploys under subpaths do not break chrome links. |
| P0 | ProductCard accessible name | Duplicate **alt** + visible text | Ensure a single concise accessible name (image `alt` vs title; avoid redundant `aria-label` matching visible text). |
| P1 | ContactForm submit | Submit control present | Verify `handleSubmit` performs the intended server/API action; remove dead paths or wire missing `fetch`/form action per existing contacts API patterns. |
| P1 | Breakpoint drift | `sm:`/`md:`/`xl:` across components (e.g. `Catalog.svelte`, `Blog.svelte`, `Portfolio.svelte`, `Decor.svelte`, `molecules/ResponsiveGrid.svelte`) | Converge to **mobile + `lg:`** per AGENTS unless design mandates an exception. |
| P1 | Duplicated grid classes | Repeated `grid grid-cols-2 lg:grid-cols-*` strings | Consolidate via existing `ResponsiveGrid` / shared class maps **within** `lib/components` only; do not move logic to routes in this workstream. |

## Ordered steps

1. **CatalogFilters:** Replace full-page `window.location` navigation with SvelteKit navigation; add a11y attributes (`aria-controls`, live region for result count if filters announce changes).
2. **Header / Footer:** Audit `href`/`goto` targets; prefix with `base` from `$app/paths` where internal.
3. **ProductCard:** Audit `<img alt>` vs adjacent text; fix duplicate announcements (screen reader and axe).
4. **ContactForm:** Trace `handleSubmit` to network or server action; implement or delete unreachable branches; ensure loading/error UI matches repo patterns.
5. **Responsive / grids:** Grep `app/src/lib/components/**/*.svelte` for `sm:`, `md:`, `xl:`; refactor to `lg:` pattern; dedupe grid class strings using existing abstractions.
6. Run verification; when component visuals change intentionally, update snapshots with `cd app && pnpm run test:storybook:update` (or `pnpm run test:storybook -- --update-snapshots`). Do not use `UPDATE_SNAPSHOTS=1` for Storybook — that env applies to `test:visual` / other regression configs, not `playwright-storybook.config.ts`.

## Cross-plan coordination

- **Parallel-safe** with [audit-clean-code--responsive-routes-and-global-css.plan.md](./audit-clean-code--responsive-routes-and-global-css.plan.md) for **file-level** work.
- **Sequential preference:** If [audit-clean-code--responsive-routes-and-global-css.plan.md](./audit-clean-code--responsive-routes-and-global-css.plan.md) changes `app/src/routes/+layout.svelte` to pass link-related props, merge that **before** or **with** Header/Footer changes to avoid conflicting `base` strategies.
- **No conflict** with Bitrix server plan unless touching generated types under `lib/server` (out of scope).

## Verification

- `cd app && pnpm run check`
- `cd app && pnpm run test:storybook` when component markup or styles change
- Targeted a11y: run axe or Playwright a11y snapshot on pages that render `CatalogFilters`, `Footer`, `Header`, `ContactForm`, `ProductCard` (project-specific tests if present)

## Done-when (binary)

- [ ] `CatalogFilters.svelte` does not use `window.location.href` for in-app catalog navigation (SvelteKit navigation used instead).
- [ ] Header and Footer internal links resolve correctly with a non-root `base` path (verified manually or via test).
- [ ] ProductCard has no duplicate accessible name for the primary product title/image pairing (axe-clean for that rule set).
- [ ] ContactForm submit either calls the intended backend path or the dead path is removed with an explicit empty-state/error contract.
- [ ] No edits outside `app/src/lib/components/**/*.svelte` and `app/tests/storybook/**` snapshot updates when baselines must move, except with cross-plan agreement.

## Quality gates

**Hard**

- `pnpm run check` failure → block merge.
- New a11y regressions on owned components (axe critical/serious) → block merge.

**Soft**

- Storybook pixel diffs from intentional responsive changes → update snapshots with PR note.

**Final gate bundle**

- `cd app && pnpm run check`
- `cd app && pnpm run test:storybook` when visuals change

**Escalation**

- After 2 failed storybook snapshot rounds, stop and list component + viewport; avoid silent baseline widen.

## Workstream IDs (audit brainstorm)

- **W2** — `CatalogFilters` `window.location` + filter a11y → this plan.
- **W3** — Header/Footer `href` without `base` → this plan.
- **W4** — ContactForm submit wiring → this plan.
- **W5** — ProductCard duplicate alt + visible text → this plan.
- **W7 (components)** — Duplicated grid classes + component-level breakpoint drift → this plan.

## Context

- [AGENTS.md](../../AGENTS.md) — Responsive patterns, Storybook commands
- Prior footer a11y thread: [.cursor/plans/feature-responsive-migration--error-footer-consent-checkbox-a11y-invalid.plan.md](./feature-responsive-migration--error-footer-consent-checkbox-a11y-invalid.plan.md)
- Catalog tile naming: [.cursor/plans/feature-responsive-migration--error-catalog-tile-accessible-name-doubled.plan.md](./feature-responsive-migration--error-catalog-tile-accessible-name-doubled.plan.md)
