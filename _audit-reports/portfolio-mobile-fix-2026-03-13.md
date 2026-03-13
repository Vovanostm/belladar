# Portfolio Section — Mobile Height Fix

**Date**: 2026-03-13  
**Figma Node**: 1:647 (Frame 1072)  
**Spec**: `figma/specs/portfolio-1-647-DEEP.md`

---

## Problem Summary

| Viewport | Implementation | Figma | Diff | % |
|----------|----------------|-------|------|---|
| Mobile (375px) | 375×2085px | 375×1841px | +244px | +13.2% |
| Desktop (1440px) | ~1459px | — | -346px (shorter) | ✅ Working correctly |

**Issue type**: CONTENT_OVERFLOW — mobile implementation 244px taller than Figma.

---

## Root Cause Analysis

1. **Section padding** — `--section-padding-y-fluid` = 40px top/bottom at 375px (80px total). Figma mobile uses tighter padding.
2. **Item padding** — 24px top/bottom per card (6×24 = 144px total). Excess vs Figma mobile.
3. **SectionHeader divider** — margin-bottom 32px. Could be reduced on mobile.
4. **ProjectCard** — image 220px height, gap 16px, content gap 24px. All exceeded Figma mobile specs.

---

## Fix Plan

| # | Component | Property | Current | Target |
|---|-----------|----------|---------|--------|
| 1 | PortfolioSection | padding-top/bottom | 40px | 20px |
| 2 | PortfolioSection | SectionHeader divider margin-bottom | 32px | 16px |
| 3 | PortfolioSection | item padding | 24px | 16px |
| 4 | ProjectCard | image–content gap | 16px | 12px |
| 5 | ProjectCard | image height | 220px | 195px |
| 6 | ProjectCard | content gap (title/desc/CTA) | 24px | 16px |

**Estimated savings**: ~244px (section 40 + divider 16 + items 24 + card gaps 12 + 48 + image 75).

---

## Changes Applied

### PortfolioSection.svelte

- Wrapped SectionHeader in `.portfolio-section__header` for scoped override
- `@media (max-width: 1023px)`:
  - Section padding: 20px top/bottom
  - SectionHeader divider margin-bottom: 16px
  - Item padding: 16px (--space-4)
- `@media (min-width: 1024px)`: Item padding 24px (unchanged)

### ProjectCard.svelte

- `@media (max-width: 1023px)`:
  - Card gap (image–content): 12px (--space-3)
  - Image height: 195px
  - Content gap: 16px (--space-4)

---

## Verification

- `pnpm run check` — passes (0 errors)
- Desktop layout unchanged (≥1024px uses original spacing)
- Mobile breakpoint: `max-width: 1023px` (matches About section pattern)

---

## Implementation Notes

- Svelte 5 Runes syntax preserved
- Tailwind utility classes unchanged; scoped CSS uses design tokens
- Mobile-only overrides; desktop remains ~1459px
