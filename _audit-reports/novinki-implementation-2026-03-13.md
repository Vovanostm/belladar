# Novinki (New Arrivals) Section — Implementation Report

**Date:** 2026-03-13  
**Figma node:** 1:717  
**Spec:** `figma/specs/novinki-1-717-DEEP.md`

---

## Summary

| Item | Status |
|------|--------|
| NewArrivalsSection.svelte exists | ✅ |
| TypeScript check | ✅ Pass (0 errors) |
| data-testid | ✅ `data-testid="novinki"` |
| 3-column desktop / 1-column mobile | ✅ |
| ProductCard (blocks) | ✅ Used with variant="large" |
| Section header (brand + title) | ✅ LinkWithArrow + SectionHeader |
| Vittorio Grifoni brand link | ✅ Default `/brands/vittorio-grifoni` |

---

## Changes Made

### 1. NewArrivalsSection.svelte

- **data-testid**: Added `data-testid="novinki"` to Section for test targeting.
- **linkHref default**: Updated from `/catalog/vittorio-grifoni` to `/brands/vittorio-grifoni` per spec.
- **Grid preset**: Switched from `products-3` to `decor-novinky`:
  - Mobile: 1 column
  - sm: 2 columns
  - lg: 3 columns, gap 20px (`--decor-novinky-gap`)

### 2. blocks/ProductCard.svelte

- **Typography colors**: Price, name, category use `--color-primary-dark` (#191e39) per spec.
- **Article color**: Meta (article) uses `--color-label` (#a5a5a5).
- **Meta row gap**: Category↔article gap set to 10px (`--space-2-5`) per spec.

---

## Spec Compliance

| Spec item | Implementation |
|-----------|----------------|
| Section title "Новинки" | SectionHeader, Zen Antique 80px fluid |
| Brand link "Мебель VITTORIO GRIFONI" | LinkWithArrow variant="brand", Inter 32px, #d3d3d3 |
| Divider | SectionHeader showDivider, 1px full width |
| Cards 452×683px | blocks/ProductCard variant="large" |
| Image 452×587px | --dim-product-card-large-image-h |
| Gap between cards 20px | decor-novinky preset |
| Price Inter Semi_Bold 16px | --text-product-price-fluid, font-semibold |
| Title Inter Regular 16px | --text-product-name-fluid |
| Category #191e39, Article #a5a5a5 | product-card__meta-category, product-card__meta-article |
| Gap category↔article 10px | --space-2-5 |

---

## Files Modified

- `app/src/lib/components/sections/NewArrivalsSection.svelte`
- `app/src/lib/components/blocks/ProductCard.svelte`

---

## Verification

```bash
cd app && pnpm run check
# svelte-check found 0 errors and 19 warnings
```

Warnings are pre-existing (unused CSS selectors in other components), not from this implementation.
