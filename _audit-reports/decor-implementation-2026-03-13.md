# New Decor Arrivals Section — Implementation Report

**Date**: 2026-03-13  
**Figma Node**: 1:753 (Frame 1098)  
**Spec**: `figma/specs/novinki-decora-1-753-DEEP.md`  
**Component**: `app/src/lib/components/sections/NewDecorArrivalsSection.svelte`

---

## Summary

| Item | Status |
|------|--------|
| Component exists | ✅ Yes |
| Svelte 5 Runes | ✅ `$props()` |
| 4-column grid (desktop) | ✅ `grid-template-columns: repeat(4, 1fr)` at lg |
| 2-column grid (mobile) | ✅ `grid-template-columns: repeat(2, 1fr)` |
| data-testid | ✅ `data-testid="new-decor"` |
| data-node-id | ✅ `data-node-id="1:753"` |
| ProductCard small variant | ✅ `blocks/ProductCard.svelte` with `variant="small"` |
| Section header + link | ✅ SectionHeader + LinkWithArrow "Декор" |
| TypeScript check | ✅ Passes (`pnpm run check`) |

---

## Implementation Details

### Layout
- **Header**: Title "Новинки декора" (left) + CTA "Декор" with arrow (right) via `SectionHeader` + `LinkWithArrow`
- **Divider**: Full-width line below header
- **Grid**: 4 columns desktop (1024px+), 2 columns mobile
- **Gap**: 20px (`var(--space-5)`) per Figma spec

### ProductCard Integration
- Uses `blocks/ProductCard.svelte` with `variant="small"`
- Card dimensions: 335×527px (image 335×435px) per spec
- Props: `image`, `price`, `name`, `category`, `meta`, `href`

### Design Tokens
- Section padding: `var(--section-padding-y-fluid)`
- Grid gap: `var(--space-5)` (20px)
- ProductCard: `--dim-product-card-decor-*`, `--gap-product-card` from `tokens.css`

---

## Files Touched

1. **NewDecorArrivalsSection.svelte** — Added `data-testid="new-decor"` and `data-node-id="1:753"` to Section

---

## Verification

```bash
cd app && pnpm run check
# Exit code: 0 (0 errors, 19 pre-existing warnings)
```

---

## Done-when Checklist

- [x] NewDecorArrivalsSection.svelte exists
- [x] TypeScript check passes
- [x] Report saved to `_audit-reports/decor-implementation-2026-03-13.md`
