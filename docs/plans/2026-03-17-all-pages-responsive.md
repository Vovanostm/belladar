# All Pages Responsive Migration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Make all remaining pages (catalog, product detail, about, contacts, news, brands) fully responsive using patterns proven successful on homepage migration.

**Architecture:** Extend homepage responsive patterns (mobile-first CSS, single 1024px breakpoint, flexbox/grid replacing absolute positioning, fluid typography) to all application pages. Prioritize by complexity: easy pages first (about, contacts, news), then medium (brands), then hard (catalog, product detail with heavy absolute positioning).

**Tech Stack:** SvelteKit 2, Svelte 5 Runes, Tailwind v4, Playwright visual testing, existing design-system.css tokens

---

## Phase 1: Easy Pages (Already Mostly Responsive) - 2 hours

### Task 1.1: /about Page - Typography & Spacing

**Current State:** Already uses flexbox, has `flex-col lg:flex-row` - minimal work needed

**Files:**
- Modify: `app/src/routes/about/+page.svelte`
- Test: Manual visual test at 375px/1440px

**Changes:**
1. Heading: `text-4xl` → `text-[clamp(32px,8vw,72px)]`
2. CTA button: Already responsive
3. Contacts section heading: `text-7xl` → `text-[clamp(40px,10vw,80px)]`
4. Phone label text: `text-3xl` → `text-base lg:text-[32px]`
5. Add responsive padding: `px-[var(--container-padding-x)]` → `px-5 lg:px-[var(--container-padding-x)]`

**Test:** Load at 375px and 1440px, verify no horizontal scroll

**Commit:**
```bash
git add app/src/routes/about/+page.svelte
git commit -m "feat: /about responsive typography and spacing"
```

### Task 1.2: /contacts Page - Already Responsive Check

**Files:**
- Read: `app/src/routes/contacts/+page.svelte`
- Test: Manual visual test at 375px/1440px

**Action:** Verify contacts page uses Contacts component (already responsive from homepage work). If it does, mark as complete. If not, apply same responsive patterns.

**Commit:** Only if changes needed

### Task 1.3: /news Page - List Layout

**Files:**
- Read: `app/src/routes/news/+page.svelte`
- Modify: `app/src/routes/news/+page.svelte` (if needed)
- Test: Manual visual test at 375px/1440px

**Expected Pattern:** News cards in grid, similar to Blog component pattern
- Grid: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5`
- Heading: Fluid typography `text-[clamp(40px,10vw,80px)]`
- Padding: `px-5 lg:px-[30px]`

**Commit:**
```bash
git add app/src/routes/news/+page.svelte
git commit -m "feat: /news responsive grid layout"
```

### Task 1.4: /news/[slug] Page - Article Detail

**Files:**
- Read: `app/src/routes/news/[slug]/+page.svelte`
- Modify: `app/src/routes/news/[slug]/+page.svelte` (if needed)
- Test: Manual visual test at 375px/1440px

**Pattern:** Article content container
- Container: `max-w-[800px] mx-auto px-5 lg:px-8`
- Heading: `text-[clamp(32px,6vw,48px)]`
- Content: `prose prose-slate max-w-none` (if using Tailwind typography)

**Commit:**
```bash
git add app/src/routes/news/[slug]/+page.svelte
git commit -m "feat: /news/[slug] responsive article layout"
```

---

## Phase 2: Medium Complexity Pages - 3 hours

### Task 2.1: /brands Page - Brand Listing

**Files:**
- Read: `app/src/routes/brands/+page.svelte`
- Modify: `app/src/routes/brands/+page.svelte`
- Test: Create `app/tests/responsive/brands.spec.ts`

**Expected Changes:**
1. Replace any absolute positioning with flexbox/grid
2. Brand cards grid: `grid grid-cols-2 lg:grid-cols-4 gap-5`
3. Heading: `text-[clamp(40px,10vw,80px)]`
4. Responsive padding: `px-5 lg:px-[30px]`

**Test:**
```typescript
test('Brands uses 2-col grid on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:5674/brands');
  
  const grid = page.locator('[data-testid="brands-grid"]');
  const columns = await grid.evaluate((el) => 
    window.getComputedStyle(el).gridTemplateColumns
  );
  
  const columnCount = columns.split(' ').length;
  expect(columnCount).toBe(2);
});
```

**Commit:**
```bash
git add app/src/routes/brands/+page.svelte app/tests/responsive/brands.spec.ts
git commit -m "feat: /brands responsive grid layout"
```

### Task 2.2: /brand/[slug] Page - Brand Detail

**Files:**
- Read: `app/src/routes/brand/[slug]/+page.svelte`
- Read: `figma/pages/mobile/selected-brand.html` (mobile design reference)
- Modify: `app/src/routes/brand/[slug]/+page.svelte`
- Test: Create `app/tests/responsive/brand-detail.spec.ts`

**Expected Structure:**
- Hero image: Full width with responsive height
- Brand info: Stack mobile, side-by-side desktop
- Product grid: 2-col mobile, 4-col desktop (reuse ProductCard pattern)

**Pattern:**
```svelte
<section class="w-full">
  <!-- Brand Hero -->
  <div class="relative w-full h-[300px] lg:h-[500px]">
    <img src={brand.image} class="w-full h-full object-cover" />
  </div>
  
  <!-- Brand Info -->
  <div class="max-w-[1400px] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
    <div class="flex flex-col lg:flex-row gap-8 lg:gap-12">
      <div class="w-full lg:w-1/2">
        <h1 class="text-[clamp(40px,10vw,80px)]">{brand.name}</h1>
        <p class="text-base lg:text-lg">{brand.description}</p>
      </div>
      <div class="w-full lg:w-1/2">
        <!-- Brand details -->
      </div>
    </div>
    
    <!-- Products Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
      {#each products as product}
        <ProductCard {product} />
      {/each}
    </div>
  </div>
</section>
```

**Commit:**
```bash
git add app/src/routes/brand/[slug]/+page.svelte app/tests/responsive/brand-detail.spec.ts
git commit -m "feat: /brand/[slug] responsive layout"
```

---

## Phase 3: High Complexity Pages (Absolute Positioning Rewrites) - 5 hours

### Task 3.1: /catalog Page - Complete Rewrite

**Current Problem:** Everything absolutely positioned in 1440px fixed container

**Files:**
- Backup: `app/src/routes/catalog/+page.svelte` → `app/src/routes/catalog/+page.svelte.bak`
- Modify: `app/src/routes/catalog/+page.svelte`
- Read: `figma/pages/mobile/catalog.html` (mobile design reference)
- Test: Create `app/tests/responsive/catalog-page.spec.ts`

**New Structure:**
```svelte
<main class="min-h-screen" data-testid="catalog-page">
  <div class="max-w-[1451px] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
    
    <!-- Title & Breadcrumb -->
    <div class="mb-6">
      <div class="text-slate-800/50 text-sm mb-2">{breadcrumb}</div>
      <h1 class="text-[clamp(40px,10vw,80px)] font-display"Каталог</h1>
    </div>
    
    <!-- Category Carousel (horizontal scroll mobile, grid desktop) -->
    <div class="mb-8 overflow-x-auto lg:overflow-visible scrollbar-hide">
      <div class="flex lg:grid lg:grid-cols-5 gap-5 pb-4">
        {#each categories as category}
          <div class="shrink-0 lg:shrink">
            <CategoryTile {category} />
          </div>
        {/each}
      </div>
    </div>
    
    <!-- Filters -->
    <div class="mb-8">
      <CatalogFilters {activeFilters} {brands} {colors} {tagsList} />
    </div>
    
    <!-- Product Grid -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
      {#each products as product}
        <ProductCard {product} />
      {/each}
    </div>
    
    <!-- Load More / Pagination -->
    {#if hasMore}
      <div class="flex justify-center mt-12">
        <button class="btn-primary">Показать ещё</button>
      </div>
    {/if}
  </div>
</main>
```

**Test:**
```typescript
test('Catalog page has no horizontal scroll on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:5674/catalog');
  
  const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

test('Catalog uses 2-col grid on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:5674/catalog');
  
  const grid = page.locator('[data-testid="product-grid"]');
  const columns = await grid.evaluate((el) => 
    window.getComputedStyle(el).gridTemplateColumns
  );
  
  expect(columns.split(' ').length).toBe(2);
});

test('Catalog uses 4-col grid on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5674/catalog');
  
  const grid = page.locator('[data-testid="product-grid"]');
  const columns = await grid.evaluate((el) => 
    window.getComputedStyle(el).gridTemplateColumns
  );
  
  expect(columns.split(' ').length).toBe(4);
});
```

**Commit:**
```bash
git add app/src/routes/catalog/+page.svelte app/tests/responsive/catalog-page.spec.ts
git commit -m "feat: /catalog complete responsive rewrite (absolute → flexbox/grid)"
```

### Task 3.2: /product/[id] Page - Product Detail Rewrite

**Current Problem:** All content absolutely positioned in 1440px container

**Files:**
- Backup: `app/src/routes/product/[id]/+page.svelte` → `app/src/routes/product/[id]/+page.svelte.bak`
- Modify: `app/src/routes/product/[id]/+page.svelte`
- Read: `figma/pages/mobile/catalog-item.html` (mobile design reference)
- Test: Create `app/tests/responsive/product-detail.spec.ts`

**New Structure:**
```svelte
<main class="min-h-screen" data-testid="product-detail-page">
  <div class="max-w-[1400px] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
    
    <!-- Breadcrumb -->
    <div class="text-slate-800/50 text-sm mb-6">{breadcrumb}</div>
    
    <!-- Product Hero: Image + Info -->
    <div class="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-12">
      
      <!-- Product Image Gallery -->
      <div class="w-full lg:w-[690px] lg:shrink-0">
        <ProductImage images={product.images} productName={product.name} />
      </div>
      
      <!-- Product Info -->
      <div class="w-full">
        <ProductInfo {product} />
        
        <!-- Product Tabs (Description, Specs) - Below info on mobile, inline on desktop -->
        <div class="mt-8">
          <ProductTabs 
            description={product.description}
            specs={product.specs}
            colors={product.colors}
            brand={product.brand}
            article={product.article}
            tags={product.tags}
          />
        </div>
      </div>
    </div>
    
    <!-- Full Description (if long) -->
    {#if product.description}
      <div class="prose prose-slate max-w-none mb-12">
        <p>{product.description}</p>
      </div>
    {/if}
    
    <!-- Related Products -->
    <div class="mt-16">
      <h2 class="text-[clamp(32px,6vw,48px)] font-display mb-8">Похожие товары</h2>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {#each relatedProducts as product}
          <ProductCard {product} />
        {/each}
      </div>
    </div>
  </div>
</main>
```

**Test:**
```typescript
test('Product detail has no horizontal scroll on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:5674/product/1');
  
  const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(375);
});

test('Product detail stacks image and info on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('http://localhost:5674/product/1');
  
  const container = page.locator('[data-testid="product-hero"]');
  const direction = await container.evaluate((el) => 
    window.getComputedStyle(el).flexDirection
  );
  
  expect(direction).toBe('column');
});

test('Product detail uses row layout on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5674/product/1');
  
  const container = page.locator('[data-testid="product-hero"]');
  const direction = await container.evaluate((el) => 
    window.getComputedStyle(el).flexDirection
  );
  
  expect(direction).toBe('row');
});
```

**Commit:**
```bash
git add app/src/routes/product/[id]/+page.svelte app/tests/responsive/product-detail.spec.ts
git commit -m "feat: /product/[id] complete responsive rewrite (absolute → flexbox)"
```

### Task 3.3: Update ProductImage Component for Responsive

**Files:**
- Read: `app/src/lib/components/ProductImage.svelte`
- Modify: `app/src/lib/components/ProductImage.svelte` (if needed)

**Changes:**
- Main image: `w-[690px] h-[690px]` → `w-full aspect-square`
- Thumbnail grid: Fixed width → `grid grid-cols-4 gap-2 w-full`

**Commit:**
```bash
git add app/src/lib/components/ProductImage.svelte
git commit -m "feat: ProductImage responsive sizing"
```

### Task 3.4: Update ProductInfo Component for Responsive

**Files:**
- Read: `app/src/lib/components/ProductInfo.svelte`
- Modify: `app/src/lib/components/ProductInfo.svelte` (if needed)

**Changes:**
- Container: Remove fixed width, use `w-full`
- Typography: Ensure all text is responsive
- CTA buttons: Stack on mobile, row on desktop

**Commit:**
```bash
git add app/src/lib/components/ProductInfo.svelte
git commit -m "feat: ProductInfo responsive layout"
```

### Task 3.5: Update ProductTabs Component for Responsive

**Files:**
- Read: `app/src/lib/components/ProductTabs.svelte`
- Modify: `app/src/lib/components/ProductTabs.svelte` (if needed)

**Changes:**
- Container: `w-[650px]` → `w-full`
- Tab buttons: Horizontal scroll on mobile if needed
- Content: Full width with proper padding

**Commit:**
```bash
git add app/src/lib/components/ProductTabs.svelte
git commit -m "feat: ProductTabs responsive sizing"
```

---

## Phase 4: Component Updates & Polish - 2 hours

### Task 4.1: Update CatalogFilters for Mobile

**Files:**
- Read: `app/src/lib/components/CatalogFilters.svelte`
- Modify: `app/src/lib/components/CatalogFilters.svelte`

**Changes:**
- Desktop: Horizontal filter bar (current)
- Mobile: Collapsible filter drawer or chips
- Filter buttons: `w-[266px]` → `w-full sm:w-auto`

**Commit:**
```bash
git add app/src/lib/components/CatalogFilters.svelte
git commit -m "feat: CatalogFilters responsive mobile layout"
```

### Task 4.2: Update BrandCard Component

**Files:**
- Read: `app/src/lib/components/BrandCard.svelte`
- Modify: `app/src/lib/components/BrandCard.svelte` (if exists and needed)

**Changes:**
- Ensure brand cards are `w-full` and grid-aware
- Responsive typography

**Commit:**
```bash
git add app/src/lib/components/BrandCard.svelte
git commit -m "feat: BrandCard responsive sizing"
```

---

## Phase 5: Testing & Documentation - 1 hour

### Task 5.1: Run Full Test Suite

**Commands:**
```bash
cd app
pnpm run check
npx playwright test tests/responsive/ --project=desktop
npx playwright test tests/performance/ --project=desktop
```

**Expected:** All tests passing, no TypeScript errors

### Task 5.2: Manual Testing Checklist

Test each page at three viewports:
- [ ] 375px (mobile)
- [ ] 768px (tablet - should work with mobile styles)
- [ ] 1440px (desktop)

Pages to test:
- [ ] /
- [ ] /catalog
- [ ] /product/[id]
- [ ] /about
- [ ] /contacts
- [ ] /news
- [ ] /news/[slug]
- [ ] /brands
- [ ] /brand/[slug]

**Verify:**
- No horizontal scroll
- Content readable
- Images not distorted
- CTAs accessible
- Forms usable

### Task 5.3: Update Documentation

**Files:**
- Create: `docs/reports/all-pages-responsive-report.md`
- Update: `AGENTS.md` (if needed)

**Report Contents:**
- Pages migrated
- Patterns used
- Test results
- Before/after comparisons
- Known issues

**Commit:**
```bash
git add docs/reports/all-pages-responsive-report.md
git commit -m "docs: all pages responsive migration report"
```

### Task 5.4: Create Summary & Next Steps

**Files:**
- Update: `docs/plans/2026-03-17-all-pages-responsive.md` (this file)

Add completion summary:
- Total time spent
- Pages completed
- Test coverage
- Production readiness checklist

---

## Success Criteria

✅ **Functional:**
- All pages render correctly at 375px, 768px, 1440px
- No horizontal scroll on any page at mobile viewport
- All interactive elements (buttons, forms, filters) accessible on mobile
- Images maintain aspect ratios and don't distort

✅ **Performance:**
- LCP < 1.5s on mobile for all pages (production build)
- No layout shifts during page load

✅ **Testing:**
- All Playwright responsive tests passing
- TypeScript strict mode: 0 errors
- Visual regression baselines updated

✅ **Code Quality:**
- Consistent patterns across all pages
- No duplicate responsive code (DRY)
- All components use Svelte 5 Runes
- Tailwind v4 utilities only (no inline styles)

---

## Rollback Plan

If issues arise:
1. Each task commits independently - can cherry-pick revert specific pages
2. Backup files created for complex rewrites (.bak extension)
3. Feature branch: `feature/all-pages-responsive` - can abandon if needed

---

## Estimated Total Time: 13 hours

- Phase 1 (Easy): 2 hours
- Phase 2 (Medium): 3 hours
- Phase 3 (Hard): 5 hours
- Phase 4 (Components): 2 hours
- Phase 5 (Testing/Docs): 1 hour

---

## Notes

**Design References:**
- Mobile designs: `figma/pages/mobile/*.html`
- Desktop: Existing implementation
- Patterns: `docs/reports/responsive-migration-report.md`

**Key Patterns to Reuse:**
- Fluid typography: `text-[clamp(40px,10vw,80px)]`
- Grid layouts: `grid grid-cols-2 lg:grid-cols-4 gap-5`
- Flexbox: `flex flex-col lg:flex-row gap-8`
- Padding: `px-5 lg:px-[30px]`
- Container: `max-w-[1400px] mx-auto`

**Common Issues:**
- Fixed width containers breaking mobile
- Absolute positioning preventing responsive flow
- Non-fluid typography causing overflow
- Fixed image dimensions distorting aspect ratios
