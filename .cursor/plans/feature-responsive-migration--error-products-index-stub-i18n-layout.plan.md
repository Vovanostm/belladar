---
name: Products index stub — English title, USD, no site chrome
overview: "/products uses raw English copy, dollar prices, generic border cards, and omits Header/Footer/+layout patterns used elsewhere. Replace with Russian UI, RUB formatting, shared product card organism, and standard layout shell."
branch: feature/responsive-migration
created: 2026-04-16
version: 1
complexity: M
confidence: 94
confidenceSources:
  - Read app/src/routes/products/+page.svelte lines 7-29
  - Read app/src/routes/catalog/+page.svelte pattern via grep (reference)
confidenceGaps:
  - Whether /products should duplicate catalog page or redirect to /catalog.
impactScore: Medium
impactScoreValue: 8
riskLevel: Low
isProject: false
assumptions:
  - Route remains public; SEO title/description in Russian required.
reflections: []
todos:
  - id: align-copy-format
    content: Replace Products/No products found/$ with Russian and formatPrice RUB helper
    status: pending
    dependencies: []
  - id: reuse-product-card-layout
    content: Use ProductCard or catalog grid components + Header Footer SectionHero per Figma catalog template
    status: pending
    dependencies: [align-copy-format]
  - id: wire-layout-server-meta
    content: Add svelte:head title/description; ensure +layout.svelte wraps if missing
    status: pending
    dependencies: [reuse-product-card-layout]
---

## Version History

### v1 — 2026-04-16

## Goal

Remove **inconsistent storefront** on `/products` (wrong language, currency, and chrome) so it matches catalog/product visual system and Figma **catalog desktop** intent (`1:1616`).

## Business Context

Users reaching `/products` (API-driven index) must see the same brand experience as `/catalog`.

## Impact Analysis

| Dimension | Score | Note |
|-----------|-------|------|
| User | 3 | Confusing hybrid page |
| Business | 2 | Niche entry route |
| Technical | 2 | Single route + shared components |
| Team | 2 | Reuse existing atoms |

## Decisions

- If `/products` is redundant with `/catalog`, consider **301 redirect** to `/catalog` as alternative one-liner fix; document in Decision once PM confirms.

## File Changes

### `app/src/routes/products/+page.svelte`

**Where:** Full file.

**What:** Replace English strings; use existing price formatter (grep `formatPrice` / catalog patterns); import `Header`, `Footer`, optional `SectionHero`; render `ProductCard` or shared grid from `Catalog.svelte` / catalog page patterns.

**Why:** Current file is a development stub.

**Pattern:** Match `app/src/routes/catalog/+page.svelte` structure and `app/src/lib/components/ProductCard.svelte` props.

### `app/src/routes/products/+page.server.ts` (if exists)

**Where:** Load function.

**What:** Ensure returned product shape matches `ProductCard`; add `title` metadata source if needed.

**Why:** Type-safe props.

### Styling

**Where:** Tailwind classes in `+page.svelte`.

**What:** Use design tokens via existing Tailwind theme (`text-primary`, `font-display`, spacing from `app/src/app.css` / design-system conventions) — **no new arbitrary hex** unless already in component patterns.

**Why:** Align with AGENTS.md and plan constraints.

## Commits

### Commit 1: [frontend] Локализовал и выровнял сетку /products

- align-copy-format
- reuse-product-card-layout

### Commit 2: [frontend] Добавил метаданные страницы товаров

- wire-layout-server-meta

## Verification

- `pnpm run check`
- Visual: `/products` shows header/footer, RUB prices, Russian strings
- Playwright: update snapshot if route covered

## Risk Mitigation

- Avoid breaking `product.slug` links; keep href `/products/${slug}` stable.
