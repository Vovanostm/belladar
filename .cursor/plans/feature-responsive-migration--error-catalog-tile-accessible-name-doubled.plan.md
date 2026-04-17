---
name: Homepage catalog tile — duplicate name in accessible name
overview: "Category links expose img alt text equal to visible category name, so accessibility tree shows doubled name (e.g. Мебель Мебель). Mark image decorative or adjust alt to fix screen reader output without changing visual design."
branch: feature/responsive-migration
created: 2026-04-16
version: 1
complexity: S
confidence: 91
confidenceSources:
  - Read app/src/lib/components/Catalog.svelte lines 40-51 (img alt={category.name} + span text)
  - Chrome DevTools snapshot from QA session (link name duplication)
confidenceGaps:
  - None for decorative image approach.
impactScore: Low
impactScoreValue: 5
riskLevel: Low
isProject: false
assumptions:
  - Category name remains visible in adjacent text; image is illustrative.
reflections: []
todos:
  - id: fix-img-alt-catalog
    content: Set alt=\"\" and aria-hidden on tile image or use single aria-label on link
    status: pending
    dependencies: []
  - id: verify-a11y-snapshot
    content: Re-run a11y snapshot or axe on homepage catalog grid
    status: pending
    dependencies: [fix-img-alt-catalog]
---

## Version History

### v1 — 2026-04-16

## Goal

Ensure each category tile link has a **single** concise accessible name matching visible intent (Figma catalog section `35:1617`).

## Business Context

Improves screen reader experience and Lighthouse accessibility scoring without layout change.

## File Changes

### `app/src/lib/components/Catalog.svelte`

**Where:** `<img>` inside category `<a>` (lines 43–48).

**What:** Use `alt=""` **and** `role="presentation"` or `aria-hidden="true"` on the image if the name is fully conveyed by the `<span>`; **or** set `aria-label` on the `<a>` to `category.name` and make image decorative.

**Why:** Prevents concatenation of duplicate text in accessible name calculation.

**Pattern:** WCAG: redundant images adjacent to text often `alt=""`.

### `app/src/lib/components/CategoryTile.svelte` (if used elsewhere)

**Where:** Image + label pattern.

**What:** Apply same rule for consistency.

**Why:** Single component behavior across routes.

## Commits

### Commit 1: [frontend] Убрал дублирование имени в доступном названии плитки каталога

- fix-img-alt-catalog

## Verification

- DevTools accessibility tree: link accessible name is category name once.
- `pnpm run check`

## Risk Mitigation

- If SEO requires image alt text, prefer `aria-label` on wrapper over redundant alt — confirm with content policy.
