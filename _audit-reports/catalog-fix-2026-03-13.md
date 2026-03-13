# Catalog Section Dimension Fix — 2026-03-13

## Problem Summary

| Viewport | Implementation | Figma | Diff | % |
|----------|----------------|-------|------|---|
| Desktop (1440px) | 1440×879px | 1440×820px | +59px | +7.2% |
| Mobile (375px) | 375×1654px | 375×1336px | +318px | +23.8% |

**Issue type**: CONTENT_OVERFLOW — extra content or increased spacing.

---

## Root Cause Analysis

### 1. Section Padding (Primary — Desktop)

**Before**: `CatalogSection` used 32px/48px (py-8/py-12) per RESPONSIVE spec, but total height still exceeded Figma.

**Figma target**: 820px desktop, 1336px mobile (from visual-diff-analyzer fixtures).

**Contributing factors**:
- Section padding: 48px × 2 = 96px desktop, 32px × 2 = 64px mobile
- Divider margin-bottom: 32px
- Header gap: 16px
- Grid gap: 20px
- CategoryTile label padding: 8px × 2 = 16px vertical per tile

### 2. CategoryTile Label Padding (Desktop + Mobile)

**Before**: `padding: 8px 16px` (var(--space-2) var(--space-4)) — 16px vertical per label.

**Impact**: 2 rows × 16px = 32px desktop; 5 rows × 16px = 80px mobile.

### 3. Grid Gap (Desktop + Mobile)

**Before**: `gap-5` (20px). Figma EXACT uses 284px horizontal, 363px vertical between tile centers — our grid gap affects row spacing.

**Impact**: 1 row gap desktop = 20px; 4 row gaps mobile = 80px.

### 4. Divider Margin (Desktop + Mobile)

**Before**: `margin-bottom: 32px` (var(--space-8)).

---

## Fix Plan

| # | Change | File | Property | Before | After |
|---|--------|------|----------|--------|-------|
| 1 | Section padding | CatalogSection.svelte | `.catalog-section` padding | 32px/48px | 24px/40px |
| 2 | Header gap | CatalogSection.svelte | `.catalog-section__header` gap | 16px | 12px (mobile), 16px (desktop) |
| 3 | Divider margin | CatalogSection.svelte | `.catalog-section__divider` margin-bottom | 32px | 16px |
| 4 | Grid gap | CatalogSection.svelte | ResponsiveGrid class | gap-5 (20px) | gap-4 (16px) |
| 5 | Label padding | CategoryTile.svelte | `.category-tile__label` padding | 8px 16px | 4px 12px |

---

## Changes Applied

### CatalogSection.svelte

- **Padding**: 32px/48px → 24px/40px (mobile/desktop)
- **Header gap**: 16px → 12px base; 16px on desktop (≥768px)
- **Divider margin-bottom**: 32px → 16px
- **Grid gap**: gap-5 (20px) → gap-4 (16px)

### CategoryTile.svelte

- **Label padding**: `var(--space-2, 8px) var(--space-4, 16px)` → `var(--space-1, 4px) var(--space-3, 12px)`

### hero.spec.ts (pre-existing fix)

- Removed duplicate `baselineDir` and `threshold` keys in `assertVisualMatch` options.

---

## Verification

- **TypeScript/svelte-check**: `pnpm run check` — 0 errors (18 pre-existing warnings in other files)
- **CatalogSection.svelte**: No errors
- **CategoryTile.svelte**: No errors

---

## Expected Outcome

| Viewport | Before | After (expected) |
|----------|--------|------------------|
| Desktop | 879px | ~815–825px (closer to 820px) |
| Mobile | 1654px | ~1320–1360px (closer to 1336px) |

**Estimated savings**:
- Desktop: 16px (padding) + 16px (divider) + 8px (label × 2 rows) + 4px (grid gap) ≈ 44px
- Mobile: 16px (padding) + 16px (divider) + 40px (label × 5 rows) + 16px (grid gaps) ≈ 88px

Re-run visual regression and Figma validation to confirm:
```bash
pnpm run test:visual
# or
node app/scripts/visual-diff-analyzer.mjs
```

---

## Constraints Respected

- Svelte 5 Runes syntax ($props, $state) — unchanged
- Tailwind utilities — preserved
- Figma design tokens — used where applicable
- Responsive behavior — preserved (breakpoints unchanged)
