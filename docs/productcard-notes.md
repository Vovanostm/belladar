# ProductCard.svelte Analysis

**Current Props:**
- `product: Product` (type from `$lib/types/product`)

**Current Structure:**
- **Container**: `<a>` tag with fixed `w-[335px]` (line 16) - NOT RESPONSIVE
- **Image Container**: `size-[335px]` (335×335px square) (line 17) - Fixed size
- **Typography**: 
  - Price: `text-base` (16px) - Static size
  - Name: `text-base` (16px) - Static size
  - Category/Article: `text-xs` (12px) - Static size

**Issues Found:**
- ✅ **Fixed width**: YES, `w-[335px]` on line 16 - breaks in 2-col grid on 375px mobile (requires ~157px per card)
- ✅ **Absolute positioning**: NO - uses flexbox
- ✅ **Non-responsive typography**: YES - text-base and text-xs don't scale
- ✅ **Fixed image dimensions**: YES - size-[335px] needs aspect ratio approach

**Responsive Changes Needed:**
1. Remove `w-[335px]` → `w-full min-w-0` (let grid control width)
2. Image: `size-[335px]` → `aspect-square` (mobile keeps 1:1, desktop can adjust)
3. Price: `text-base` → `text-[clamp(12px,3vw,24px)]` for fluid scaling
4. Name: `text-base` → `text-[clamp(14px,2vw,16px)]`
5. Category: `text-xs` → `text-[10px] lg:text-xs`

**Parent Grids:**
- Catalog: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-5` (line 50)
- Novinki: `flex-wrap` with `w-[calc(50%-10px)] lg:w-[452px]` (line 65)
- Decor: `grid-cols-2 lg:grid-cols-4` (line 67)

**Key Insight:** ProductCard needs to be grid-aware (w-full) instead of fixed width. Parent components already use responsive grids.

**Test Strategy:**
- Unit test: Props rendering, price formatting
- Storybook: Container widths (171px mobile 2-col, 280px 3-col, 335px 5-col desktop)
- Visual: In-grid placement with actual parent grids
- Verify image maintains aspect ratio at all sizes
- Check line-clamp-2 for long product names

**Mobile Grid Math:**
- 375px viewport - 40px padding (20px each side) - 20px gap = 315px
- 315px / 2 columns = 157.5px per card
- ProductCard must fit in ~157px width on mobile

**Desktop Grid Math (5-col):**
- 1400px container - (4 gaps × 20px) = 1320px
- 1320px / 5 columns = 264px per card minimum
- Catalog shows 5-col at lg: breakpoint (1024px+)
