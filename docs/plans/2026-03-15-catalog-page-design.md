# Catalog Page Design

**Date**: 2026-03-15  
**Project**: Belledar Marketplace  
**Feature**: Full Catalog Page with Filters (1:1 Figma Implementation)

---

## Overview

Implement a complete catalog page (`/catalog`) matching Figma design pixel-perfectly. The page will display products from Bitrix24 API with server-side rendering, URL-based filtering, and full progressive enhancement.

**User Goals**:
1. Browse all products in a grid layout
2. Filter by brand, category, color, tags, and sort order
3. Navigate via breadcrumb and category carousel
4. View product details (future: link to product page)

**Technical Approach**: Full SSR with URL parameters (Approach 1 from design brainstorm)

---

## Design Decisions

### 1. Routing Structure

**Chosen**: Single route `/catalog` with URL query parameters

**URL Examples**:
- Base: `/catalog` (all products)
- Filtered: `/catalog?category=11&brand=vittorio&color=red&sort=popularity`
- Shareable and SEO-friendly

**Alternative Rejected**: Separate routes per category (`/catalog/[category]`)
- **Why rejected**: More complex routing, harder to combine filters

---

### 2. Filter Interaction Pattern

**Chosen**: Native `<form method="GET">` with full page reload

**Why**:
- ✅ Progressive enhancement (works without JS)
- ✅ SEO-friendly (search engines see filtered results)
- ✅ Shareable URLs (copy/paste filter combinations)
- ✅ Matches SvelteKit SSR philosophy
- ✅ Browser back/forward work natively

**Trade-off**: Full page reload slower than client-side filtering (acceptable for v1.0)

**Future Enhancement**: Add `use:enhance` for optimistic UI updates

---

### 3. Bitrix24 API Extension

**Chosen**: Extend mock data with brand, color, tags properties

**New Product Fields**:
```typescript
PROPERTY_BRAND?: string;        // "Vittorio Grifoni", "IKEA"
PROPERTY_COLOR?: string;        // "Бежевый", "Коричневый", "Белый"
PROPERTY_TAGS?: string[];       // ["Новинка", "Скидка", "Хит"]
SORT?: number;                  // Popularity score for sorting
```

**Why**: Real Bitrix24 supports custom properties via `PROPERTY_*` fields. This matches the actual API structure.

**Note**: When connecting to real Bitrix24, verify custom property names (may differ: `PROPERTY_BRAND_VALUE`, etc.)

---

### 4. Component Architecture

**Hierarchy**:
```
+page.svelte (orchestrator)
├── Header (reused)
├── CatalogBreadcrumb (new)
├── CategoryCarousel (new)
│   └── CategoryTile (new, reusable)
├── CatalogFilters (new)
│   └── FilterDropdown (new, reusable)
└── ProductGrid (new)
    └── ProductCard (new, reusable)
└── Footer (reused)
```

**Why this structure**:
- CategoryTile: Reusable for other carousels
- FilterDropdown: Standardize filter UI
- ProductCard: Reusable for search results, related products

---

### 5. Pixel-Perfect Fidelity

**Approach**: Exact Tailwind utilities from Figma export

**Key Specifications**:
- Page width: `1440px` fixed (desktop-only for v1.0)
- Title: `text-5xl`, `font-['Zen_Antique']`, centered at `left-[624px] top-[176px]`
- Product card: `335x335px` image, `gap-2.5` below, `gap-4` between text elements
- Filters: `px-6 py-4 border-b border-slate-800/20`
- Category tiles: `96x96px`, `gap-5` spacing, `text-[10px]` labels
- Active states: `text-orange-600` (filters), `text-orange-500` (categories)

**No Responsive** (v1.0): Desktop-only to match Figma exactly. Mobile design TBD.

---

## Data Flow

### Load Function (`+page.server.ts`)
```typescript
export const load = async ({ url }) => {
  // Extract filters from URL
  const filters = {
    category: url.searchParams.get('category'),
    brand: url.searchParams.get('brand'),
    color: url.searchParams.get('color'),
    tags: url.searchParams.get('tags'),
    sort: url.searchParams.get('sort') || 'popularity'
  };
  
  // Fetch data (cached in Redis for 15min)
  const [products, categories] = await Promise.all([
    bitrix.getProducts({ ...filters, page: 1, limit: 50 }),
    bitrix.getCategories()
  ]);
  
  return { products, categories, activeFilters: filters };
};
```

### Caching Strategy
- **Redis TTL**: 15 minutes for product lists (acceptable staleness)
- **Cache Key**: `products:list:${JSON.stringify(filters)}`
- **Invalidation**: Time-based only (no webhook invalidation in v1.0)

### Performance Targets
- **SSR Time**: < 300ms (cached), < 1000ms (cold)
- **Bitrix API Calls**: Max 2 per page load (products + categories)
- **Bundle Size**: < 10KB additional JS (mostly markup)

---

## UI Specifications (1:1 Figma)

### Title
```css
Position: left-[624px] top-[176px] (centered)
Text: "Каталог"
Font: Zen_Antique 48px, leading-[50px]
Color: #1e293b (slate-800)
```

### Breadcrumb
```css
Position: left-[20px] top-[238px]
Text: "Каталог / Мебель / Этажерки" (dynamic)
Font: Inter 16px, leading-4
Color: rgba(30,41,59,0.5) (slate-800/50)
```

### Category Carousel
```css
Position: left-[-27px] top-[281px] (negative left for scroll effect)
Layout: horizontal flex, gap-5
Tiles: 13 × 96px width each
Scroll: horizontal overflow (CSS: overflow-x-auto)
```

**Category Tile**:
- Image box: `96x96px`, `bg-zinc-100`
- Label: Inter 10px, center-aligned
- Active: `text-orange-500`, Normal: `text-slate-800`

**13 Categories** (from Figma):
Библиотеки, Кровати, Письменные столы, Торшер, **Этажерки** (active), Книжные шкафы, Шкафы, Буфеты, Бары, Витрины, Гостиные, Диваны, Зеркала

### Filters Bar
```css
Position: left-[20px] top-[419px]
Layout: flex gap-5, horizontal
```

**5 Dropdowns** (`px-6 py-4 border-b border-slate-800/20`):
1. **Бренд** + ArrowDropDown icon
2. **Мебель** (active: `text-orange-600`) + ArrowDropDown icon
3. **Цвет** + ArrowDropDown icon
4. **Метки** + ArrowDropDown icon
5. **По популярности** + Sort icon (different)

**Clear Filters**:
```css
px-6 py-4 bg-neutral-100
Text: "Очистить фильтры"
Icon: FilterAlt
Action: Navigate to /catalog (removes all params)
```

### Product Grid
```css
Row 1: left-[20px] top-[501px]
Row 2: left-[20px] top-[970px]
Layout: flex gap-5 (20px between cards)
Grid: 4 columns × N rows
```

**Product Card** (335px width):
```
┌─ Image (335×335px) ──────────┐
│ From Bitrix: DETAIL_PICTURE  │
├──────────────────────────────┤
│ 40 000 ₽  (font-semibold)    │ gap-4
│ Кресло фабрика Vittorio...   │ gap-4
│ Кресла · арт.2061             │ gap-2.5
└──────────────────────────────┘
```

**Card Spacing**:
- Image → Content: `10px` (gap-2.5)
- Price → Title: `16px` (gap-4)
- Title → Metadata: `16px` (gap-4)

---

## Color Reference

| Element | Hex | Tailwind |
|---------|-----|----------|
| Primary text | `#1e293b` | `text-slate-800` |
| Active filter | `#ea580c` | `text-orange-600` |
| Active category | `#f97316` | `text-orange-500` |
| Breadcrumb | `rgba(30,41,59,0.5)` | `text-slate-800/50` |
| Article number | `#a3a3a3` | `text-neutral-400` |
| Filter border | `rgba(25,30,57,0.2)` | `border-slate-800/20` |
| Clear button | `#f5f5f5` | `bg-neutral-100` |
| Category tile | `#f4f4f5` | `bg-zinc-100` |

---

## Icons Required

Material Design 24×24 (already available in project):
- **ArrowDropDown**: For filter dropdowns
- **Sort**: For sort filter
- **FilterAlt**: For clear filters button

---

## Future Enhancements (Not v1.0)

1. **Pagination**: Show 8 products per page, add page selector
2. **Mobile Responsive**: Adapt to 375px-1440px (2-col grid, stacked filters)
3. **Client-side Optimization**: Add `use:enhance` for instant filter feedback
4. **Filter Dropdowns**: Make them functional (currently static)
5. **Product Details Page**: Link cards to `/catalog/[productId]`
6. **Favorite/Compare**: Add wishlist and comparison features
7. **Search Integration**: Filter by search query
8. **Infinite Scroll**: Alternative to pagination

---

## Testing Checklist

**Functional**:
- [ ] /catalog loads with all products
- [ ] URL params filter correctly: ?category=11 shows only chairs
- [ ] Multiple filters combine: ?category=11&brand=vittorio
- [ ] Clear filters button resets to /catalog
- [ ] Breadcrumb updates based on active category
- [ ] Category carousel highlights active item

**Visual (1:1 Figma)**:
- [ ] Title centered at 624px from left
- [ ] Category tiles exactly 96×96px
- [ ] Product cards exactly 335×335px
- [ ] Filters use correct orange (#ea580c)
- [ ] All spacing matches Figma (gap-5, gap-4, gap-2.5)

**Performance**:
- [ ] Page loads in < 1s (cached)
- [ ] Bitrix API calls < 3 per load
- [ ] Redis caching working

**SEO**:
- [ ] Meta title: "Каталог - Belledar"
- [ ] Product cards visible in HTML source
- [ ] Filtered URLs crawlable

---

## Success Criteria

1. **Pixel-Perfect**: Visual diff < 2% vs Figma design
2. **Functional Filters**: All 5 filters work via URL params
3. **SSR Performance**: < 1s page load (cached)
4. **SEO-Ready**: All content in initial HTML
5. **Type-Safe**: Zero TypeScript errors
6. **Progressive Enhancement**: Works without JavaScript

---

## References

- [ARCHITECTURE.md](../../prd/ARCHITECTURE.md) - SSR patterns, load functions
- [Figma Export](../../figma/pages/desktop/catalog.html) - Original design
- [Bitrix24 Types](../../app/src/lib/server/bitrix24/types.ts) - API types
