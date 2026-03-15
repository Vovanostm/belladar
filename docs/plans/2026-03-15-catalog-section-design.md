# Catalog Section Refactor - Design Document

**Date:** 2026-03-15  
**Figma Source:** Node 35:1617 (Frame 1184)  
**Current Implementation:** `app/src/lib/components/Catalog.svelte`  
**Approach:** Fluid Grid with Figma-Derived Proportions (Responsive)

---

## 1. Overview

Refactor the Catalog section to match Figma specifications while maintaining responsive grid behavior. Current implementation has dimensional discrepancies (+62px height) and incorrect category data. Goal: 95%+ visual fidelity to Figma at 1440px viewport.

---

## 2. Component Architecture

### Interface
```typescript
interface CategoryTile {
  name: string;      // Category name (Russian)
  slug: string;      // URL slug for /catalog/{slug}
  imageSrc: string;  // Product image path
}

interface Props {
  title?: string;           // Default: "Каталог"
  subtitle?: string;        // Default: "категории"
  categories?: CategoryTile[]; // 9 tiles (10th is CTA)
}
```

### Component Structure
- Self-contained with default props
- Reusable in homepage or standalone catalog route
- 9 category tiles + 1 orange CTA tile (10 total)
- Responsive grid: 2 cols (mobile) → 3 cols (tablet) → 5 cols (desktop)

---

## 3. Layout & Spacing

### Grid System
- **Desktop (lg:)**: 5 columns, `gap-x-5 gap-y-[100px]` (20px × 100px)
  - Horizontal gap: 20px (matches Figma 284px spacing / 264px tile ≈ 20px)
  - Vertical gap: 100px (accommodates tile + label + spacing to next row)
- **Mobile/Tablet**: Flexible gaps with current responsive behavior

### Vertical Spacing
- Header to divider: `mb-[62px]` (was `mb-8`, now 62px to match Figma y:93)
- Divider to grid: `mb-[62px]` (was `mb-8`, first tile at y:155, 155-93=62)
- Section padding: `py-[var(--section-padding-y-fluid)]` (maintains consistency)

### Container
- Max width: `max-w-[1451px]` (matches Figma frame)
- Horizontal padding: `pl-[30px] pr-[30px]` (matches Figma x:30 offset)

### Target Dimensions
- Figma: 1451×818px
- Current: ~1451×880px (+62px)
- After fix: ~1451×818px (±10px tolerance for fluid spacing)

---

## 4. Typography

### Section Title ("Каталог")
- Font: `font-display` (Zen Antique)
- Size: `text-[80px]`
- Color: `text-primary-dark` (#191e39)
- Already correct ✅

### Subtitle ("категории")
- Font: `font-secondary` (Inter)
- Size: `text-[32px]`
- Color: `text-mid-gray` (#d3d3d3)
- Already correct ✅

### Category Labels
- Font: `font-secondary` (Inter)
- Size: `text-[32px]` (was `text-base` 16px) ⚠️ **Update needed**
- Color: `text-[#d3d3d3]` (mid-gray) ⚠️ **Update needed**

### CTA Text
- Font: `font-secondary` (Inter)
- Size: `text-xl` (20px)
- Color: `text-white`
- Already correct ✅

---

## 5. Category Data

### Corrected Categories (9 tiles)

**Row 1:**
1. **Тумбы** (Cabinets) → slug: `tumby`, image: `/images/catalog/product-1.png`
2. **Столы** (Tables) → slug: `stoly`, image: `/images/catalog/product-3.png`
3. **Диваны** (Sofas) → slug: `divany`, image: `/images/catalog/product-5.png`
4. **Шкафы** (Wardrobes) → slug: `shkafy`, image: `/images/catalog/product-1.png`
5. **Стулья** (Chairs) → slug: `stulya`, image: `/images/catalog/product-9.png`

**Row 2:**
6. **Кресла** (Armchairs) → slug: `kresla`, image: `/images/catalog/product-9.png`
7. **Кровати** (Beds) → slug: `krovati`, image: `/images/catalog/product-9.png`
8. **Для ванной** (Bathroom) → slug: `dlya-vannoy`, image: `/images/catalog/product-3.png`
9. **Прочее** (Other) → slug: `prochee`, image: `/images/catalog/product-5.png`

**Position 10:** Orange CTA tile → href: `/catalog`, text: "Каталог" + arrow icon

**Note:** Images reused as placeholders. Future enhancement: category-specific product photos.

---

## 6. Visual Elements

### Tile Backgrounds
- Standard tiles: `bg-gray-200` (#ececec approximation)
- CTA tile: `bg-accent` (#ff7e2a from Figma, but using design token)
- Aspect ratio: `aspect-square` (1:1, matches Figma 264×265)

### CTA Tile
- Background: `bg-accent` (orange)
- Hover: `hover:bg-accent/90` (darkens 10%)
- Layout: Centered flex column with gap
- Content: "Каталог" text + ArrowUpRight icon (white)

### Hover Effects
- Product images: `group-hover:scale-105 transition-transform`
- CTA tile: `hover:bg-accent/90 transition-colors`

---

## 7. Implementation Changes Summary

### Changes Needed
1. **defaultCategories array**: Replace with 9 correct categories (see Section 5)
2. **Grid gaps**: Add `gap-x-5 gap-y-[100px]` on desktop (replace `gap-5`)
3. **Header spacing**: Change `mb-8` → `mb-[62px]` (2 instances)
4. **Category label font size**: Change `text-base` → `text-[32px]`
5. **Category label color**: Change `text-mid-gray` → `text-[#d3d3d3]`
6. **Container max-width**: Add `max-w-[1451px]` (currently unbounded)

### No Changes
- Component interface (Props)
- Responsive breakpoints (2→3→5 cols)
- CTA tile implementation
- Section padding (fluid tokens)

---

## 8. Validation Strategy

### Visual Regression Testing
1. **Storybook story**: Already exists at `Catalog.stories.svelte`
2. **Playwright visual test**: Compare against Figma baseline
   - Desktop viewport: 1440px
   - Threshold: 2% (allows for font rendering differences)
3. **Playwright MCP verification**: 
   - Use `browser_evaluate` to measure grid gaps, tile dimensions
   - Compare computed styles against Figma specs

### Dimensional Validation
- Section height: 818px ±10px
- Tile size: 264×265px (aspect-square ensures 1:1)
- Grid gaps: 20px horizontal, 100px vertical (including labels)
- Category label font: 32px

### Sequential Thinking MCP
- Use for analyzing complex layout discrepancies
- Step-by-step reasoning if visual tests fail

---

## 9. Testing Approach

### Parallel Subagents
1. **Component implementation**: Refactor Catalog.svelte with new data/spacing
2. **Visual validation**: Run Playwright tests against Figma baseline (parallel with implementation)
3. **Responsive testing**: Verify mobile/tablet breakpoints maintain usability

### Orchestration Flow
1. Update component code
2. Run type-check (`pnpm run check`)
3. Launch Storybook + capture screenshot
4. Compare with Figma baseline via Playwright MCP
5. If diff > 2%: Investigate with sequential-thinking MCP
6. Fix discrepancies and re-validate

---

## 10. Success Criteria

- ✅ Section height: 818px ±10px at 1440px viewport
- ✅ All 9 categories present with correct names/slugs
- ✅ Category labels: 32px font size, #d3d3d3 color
- ✅ Grid gaps: 20px horizontal, 100px vertical (visual approximation)
- ✅ Visual regression test: < 2% diff from Figma baseline
- ✅ TypeScript type-check passes
- ✅ Responsive behavior maintained on mobile/tablet

---

## 11. Future Enhancements

### Phase 2 (Post-Implementation)
- Replace placeholder images with category-specific product photos
- Add lazy loading for images (`loading="lazy"`)
- Implement hover effects on category tiles (subtle scale/shadow)
- Add analytics tracking for category clicks

### Phase 3 (Full Catalog)
- Create `/catalog` route with filter/sort functionality
- Build `ProductCard` component for individual products
- Implement pagination or infinite scroll
- Add breadcrumb navigation

---

## 12. Design Tokens Reference

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary-dark` | #191e39 | Section title |
| `--color-accent` | #c78c55 | CTA tile background |
| Mid-gray | #d3d3d3 | Category labels, subtitle |
| Gray-200 | #ececec | Tile backgrounds |
| `--section-padding-y-fluid` | clamp(40px, 3.76vw + 25.9px, 80px) | Section vertical padding |

---

**Approved by:** User (2026-03-15)  
**Next Step:** Create implementation plan with parallel subagent orchestration
