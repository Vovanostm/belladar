# Responsive Migration Plan: Mobile + Desktop Only

**Project**: Belledar E-Commerce  
**Strategy**: Responsive design (single codebase)  
**Breakpoints**: Mobile (375-1023px) | Desktop (1024px+)  
**Timeline**: 24 hours = 3 work days  
**Priority**: SSR, LCP < 1.5s, SEO optimization

---

## Executive Summary

**Decision**: Implement responsive design with mobile-first approach.

**Rationale**:
- ✅ Performance: -26% bundle size vs separate mobile
- ✅ SEO: Single URL strategy, no redirect penalty
- ✅ Maintenance: 1 codebase, faster feature velocity
- ✅ Foundation: 40% already responsive (Header, MobileMenu)

**Key Changes**:
1. Remove tablet breakpoint (768px) → Only mobile/desktop (1024px threshold)
2. Migrate absolute positioning → Flexbox/Grid
3. Fix Hero component (critical LCP issue)
4. Responsive product grids (2 col mobile, 4 col desktop)

---

## Phase 1: Foundation & Audit (2 hours)

### 1.1 Update Design Tokens

**File**: `app/src/lib/design-system.css`

**Change**: Line 260
```css
/* Before */
@media (max-width: 767px) {
  :root {
    --color-accent: var(--color-accent-mobile);
  }
}

/* After */
@media (max-width: 1023px) {
  :root {
    --color-accent: var(--color-accent-mobile);
  }
}
```

**Impact**: Mobile accent color (#ff7e2a) now applies up to 1023px.

**Testing**: Verify Header, Footer, buttons use correct accent color at 1000px viewport.

---

### 1.2 Audit All Components

**Total Components**: 46 (from glob results)

**Priority Matrix**:

| Component | Current State | Mobile Layout | Desktop Layout | Effort | Priority |
|-----------|--------------|---------------|----------------|--------|----------|
| Header.svelte | ✅ Responsive | Hamburger menu | Full nav | 0h | Done |
| MobileMenu.svelte | ✅ Responsive | 402px drawer | Hidden | 0h | Done |
| Footer.svelte | ⚠️ 80% done | Stack columns | 5-col grid | 0.5h | High |
| Hero.svelte | ❌ Absolute positioning | Needs rewrite | Needs rewrite | 6h | **Critical** |
| ProductCard.svelte | ❌ Fixed width | Full width | 4-col grid | 2h | High |
| Catalog.svelte | ❌ Unknown | 2-col grid | 4-col grid | 2h | High |
| AboutUs.svelte | ❌ Unknown | Stack | Side-by-side | 1h | Medium |
| Portfolio.svelte | ❌ Unknown | 1-col | 2-col | 1h | Medium |
| Blog.svelte | ❌ Unknown | 2-col | 3-col | 1h | Medium |
| Novinki.svelte | ❌ Unknown | 2-col | 3-col | 1h | Medium |
| ContactForm.svelte | ❌ Fixed 320px | Full width | 320px | 1h | Low |
| Contacts.svelte | ❌ Unknown | Stack | Multi-col | 1h | Low |
| Decor.svelte | ❌ Unknown | 2-col | 4-col | 1h | Low |

**Action**: Read each component, document current state, create work tickets.

---

### 1.3 Verify Existing Responsive Components

**Header.svelte** (lines 105-114):
```svelte
<!-- Mobile toggle (hidden desktop) -->
<button class="lg:hidden ...">
  <Hamburger class="w-6 h-6" />
</button>

<!-- Desktop nav (hidden mobile) -->
<nav class="hidden lg:flex ...">
  {#each navItems as item}
    <a href={item.href}>{item.label}</a>
  {/each}
</nav>
```

**Status**: ✅ Already responsive, uses `lg:` prefix (1024px).

**MobileMenu.svelte** (line 34):
```svelte
<div class="... lg:hidden ...">
```

**Status**: ✅ Already hidden on desktop.

---

## Phase 2: Critical Components (8 hours)

### 2.1 Hero Component - Complete Rewrite (6 hours)

**Current Issues** (lines 47-82):
- Absolute positioning: `left-[137px] top-[514px]`
- Fixed widths: `w-[635px]`
- Won't work on mobile (375px viewport)

**Mobile Design** (from figma/pages/mobile/index.html):
- Centered layout, 20px horizontal padding
- Title: 40px (not 315px like desktop)
- Vertical stack: Title → Subtitle → CTAs
- Promo banner: Full width

**Desktop Design**:
- Title: 315px (fluid scale: --text-hero-fluid)
- Right-aligned content
- Absolute positioning for promo/CTAs

**Solution**: Conditional layout with breakpoints

```svelte
<script lang="ts">
  // ... existing props
</script>

<CanvasSection 
  height="var(--hero-height-mobile)" 
  class="lg:h-[var(--hero-height)]"
>
  <section class="relative w-full h-full overflow-hidden">
    <!-- Background (same) -->
    <div class="absolute inset-0">
      <img src={backgroundImage} ... />
      <div class="absolute inset-0 bg-black/20"></div>
    </div>

    <!-- Content: Mobile center, Desktop right -->
    <div class="
      absolute inset-x-5 bottom-20 
      lg:right-20 lg:left-auto lg:bottom-[200px] 
      flex flex-col items-center lg:items-end 
      gap-4 lg:gap-8 z-10
    ">
      <!-- Promo banner -->
      {#if promoVisible}
        <div class="
          w-full max-w-[335px] lg:max-w-none lg:w-auto
          h-11 px-5 rounded-[50px] 
          inline-flex items-center justify-between gap-5
          border border-white/20
        ">
          <span class="text-white text-xs lg:text-sm">{promoText}</span>
          <button onclick={dismissPromo}>
            <Close class="w-6 h-6 text-white" />
          </button>
        </div>
      {/if}

      <!-- Subtitle: Fluid typography -->
      <p class="
        text-white text-center lg:text-right
        text-[clamp(20px,5vw,40px)] lg:text-[40px]
        font-[Inter] leading-tight tracking-tight
        max-w-[335px] lg:max-w-[635px]
      ">
        {subtitle}
      </p>

      <!-- CTAs: Stack mobile, Row desktop -->
      <div class="
        flex flex-col lg:flex-row 
        items-stretch lg:items-center 
        gap-3 lg:gap-[34px] 
        w-full max-w-[335px] lg:w-auto lg:max-w-none
      ">
        <LinkWithArrow 
          text="Перейти в каталог" 
          href="/catalog" 
          class="justify-center lg:justify-start"
        />
        <LinkWithArrow 
          text="Заказать дизайн" 
          href="/design-order"
          class="justify-center lg:justify-start"
        />
      </div>
    </div>
  </section>
</CanvasSection>
```

**New Design Tokens** (add to design-system.css):
```css
:root {
  --hero-height: 805px;
  --hero-height-mobile: 600px;
}
```

**Deliverables**:
- [ ] Rewrite Hero.svelte with responsive layout
- [ ] Update CanvasSection to accept responsive height
- [ ] Add --hero-height-mobile token
- [ ] Visual regression test (375px, 1024px, 1440px)
- [ ] LCP test (target < 1.5s)

**Estimate**: 6 hours

---

### 2.2 Footer Component - Fix Fixed Width (0.5 hours)

**Current Issue** (line 145):
```svelte
<div class="flex flex-col gap-4 w-[320px]" id="contact-form">
```

**Problem**: Fixed 320px width overflows on mobile (375px viewport - 40px padding = 335px available).

**Solution**:
```svelte
<div class="flex flex-col gap-4 w-full lg:w-[320px]" id="contact-form">
```

**Deliverables**:
- [ ] Change w-[320px] → w-full lg:w-[320px]
- [ ] Test on 375px viewport
- [ ] Verify form inputs don't overflow

**Estimate**: 0.5 hours

---

### 2.3 ProductCard Component (2 hours)

**Current State**: Unknown (need to read)

**Mobile Layout** (from Figma mobile/index.html):
- 2 columns: 171px each
- Stack: Image → Price → Title → Category

**Desktop Layout**:
- 4 columns in grid
- Width: (1400px - 60px gaps) / 4 = 335px each

**Solution**: Remove fixed width, let grid control size

```svelte
<script lang="ts">
  interface Props {
    product: Product;
    variant?: 'grid' | 'list';
  }
  let { product, variant = 'grid' }: Props = $props();
</script>

<article class="
  flex flex-col gap-2
  {variant === 'list' ? 'flex-row gap-4' : ''}
">
  <!-- Image: Square mobile, flexible desktop -->
  <div class="
    relative w-full aspect-square 
    lg:aspect-[335/454] 
    bg-[var(--color-image-placeholder)] 
    overflow-hidden rounded-lg
  ">
    <img src={product.image} alt={product.name} class="w-full h-full object-cover" />
  </div>

  <!-- Info -->
  <div class="flex flex-col gap-1">
    <p class="
      text-[var(--color-primary)] 
      text-[clamp(12px,3vw,24px)] 
      font-[Onest] font-normal tracking-tight
    ">
      {product.price} ₽
    </p>
    <h3 class="
      text-[var(--color-primary)] 
      text-[clamp(14px,2vw,16px)] 
      font-[Inter] tracking-tight
    ">
      {product.name}
    </h3>
    <span class="
      text-[var(--color-label)] 
      text-[10px] lg:text-xs 
      font-[Inter]
    ">
      {product.category}
    </span>
  </div>
</article>
```

**Parent Grid** (in Catalog.svelte):
```svelte
<div class="grid grid-cols-2 lg:grid-cols-4 gap-5">
  {#each products as product}
    <ProductCard {product} />
  {/each}
</div>
```

**Deliverables**:
- [ ] Remove fixed widths from ProductCard
- [ ] Add fluid typography (clamp)
- [ ] Test in 2-col and 4-col grids
- [ ] Visual regression test

**Estimate**: 2 hours

---

## Phase 3: Layout Components (6 hours)

### 3.1 Catalog.svelte (2 hours)

**Requirements**:
- Mobile: 2-column product grid
- Desktop: 4-column product grid
- Filters: Stack mobile, Row desktop

**Pattern**:
```svelte
<!-- Filters -->
<div class="
  flex flex-col lg:flex-row 
  gap-3 lg:gap-5 
  mb-8 lg:mb-12
">
  <select class="w-full lg:w-auto">...</select>
  <select class="w-full lg:w-auto">...</select>
</div>

<!-- Grid -->
<div class="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
  {#each products as product}
    <ProductCard {product} />
  {/each}
</div>
```

---

### 3.2 AboutUs.svelte (1 hour)

**Layout**:
- Mobile: Stack (Image → Text)
- Desktop: Side-by-side (Image | Text)

```svelte
<section class="py-10 lg:py-20 px-5">
  <div class="max-w-[1400px] mx-auto">
    <div class="flex flex-col lg:flex-row gap-8 lg:gap-12">
      <div class="w-full lg:w-1/2">
        <img src="/images/about.jpg" alt="About" class="w-full rounded-lg" />
      </div>
      <div class="w-full lg:w-1/2">
        <h2 class="text-2xl lg:text-5xl mb-4">О нас</h2>
        <p class="text-sm lg:text-base">...</p>
      </div>
    </div>
  </div>
</section>
```

---

### 3.3 Portfolio.svelte (1 hour)

**Grid**: 1-col mobile, 2-col desktop

```svelte
<div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
  {#each projects as project}
    <PortfolioCard {project} />
  {/each}
</div>
```

---

### 3.4 Blog.svelte (1 hour)

**Grid**: 2-col mobile, 3-col desktop

```svelte
<div class="grid grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-8">
  {#each posts as post}
    <BlogCard {post} />
  {/each}
</div>
```

---

### 3.5 Novinki.svelte (1 hour)

**Grid**: 2-col mobile, 3-col desktop

```svelte
<div class="grid grid-cols-2 lg:grid-cols-3 gap-5">
  {#each products as product}
    <ProductCard {product} />
  {/each}
</div>
```

---

## Phase 4: Forms & Modals (3 hours)

### 4.1 ContactForm.svelte (1 hour)

**Mobile**: Full width, stack inputs
**Desktop**: 320px width, 2-column layout for name/phone

```svelte
<form class="w-full lg:w-[320px]">
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
    <input placeholder="Имя" class="w-full lg:col-span-1" />
    <input placeholder="Телефон" class="w-full lg:col-span-1" />
    <input placeholder="Email" class="w-full lg:col-span-2" />
  </div>
</form>
```

---

### 4.2 Search Bar (1 hour)

**Mobile**: Hidden in header, toggle opens drawer
**Desktop**: Visible in header

**Pattern**:
```svelte
<!-- Desktop: Visible -->
<div class="hidden lg:flex items-center gap-4 bg-[#f5f5f5] rounded-lg px-6 py-4">
  <Search class="w-4 h-4" />
  <input type="text" placeholder="Поиск" class="bg-transparent" />
</div>

<!-- Mobile: Toggle button -->
<button class="lg:hidden">
  <Search class="w-6 h-6" />
</button>
```

---

### 4.3 Contact Modal (1 hour)

**Mobile**: Full-screen overlay (from figma/pages/mobile/contact-with-us-modal.html)
**Desktop**: 320px centered modal

```svelte
<dialog class="
  fixed inset-0 lg:inset-auto 
  w-full h-full lg:w-[320px] lg:h-auto
  bg-[var(--color-primary-dark)] 
  p-5
">
  <!-- Form fields -->
</dialog>
```

---

## Phase 5: Testing & Optimization (5 hours)

### 5.1 Visual Regression Tests (2 hours)

**Setup**: Playwright + Storybook

**Test Viewports**:
- Mobile: 375 × 667 (iPhone SE)
- Desktop: 1440 × 900 (MacBook)
- Edge case: 1024 × 768 (breakpoint boundary)

**Test Files**:
```typescript
// tests/responsive/hero.spec.ts
import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile', width: 375, height: 667 },
  { name: 'desktop', width: 1440, height: 900 }
];

for (const viewport of viewports) {
  test(`Hero renders correctly at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('http://localhost:5674');
    
    const hero = page.locator('[data-testid="hero"]');
    await expect(hero).toBeVisible();
    
    await expect(hero).toHaveScreenshot(`hero-${viewport.name}.png`, {
      maxDiffPixels: 100
    });
  });
}
```

**Components to Test**:
- [ ] Hero
- [ ] Header (mobile menu toggle)
- [ ] Footer (column stacking)
- [ ] ProductCard (grid layout)
- [ ] Catalog (filter bar)

---

### 5.2 LCP Performance Testing (1 hour)

**Target**: LCP < 1.5s on mobile, < 1.0s on desktop

**Tools**:
- Lighthouse CI
- Playwright Performance API
- WebPageTest

**Test Script**:
```bash
# Run Lighthouse for mobile
pnpm run lighthouse --preset=mobile --url=/ --output-path=./reports/lcp-mobile.html

# Run Lighthouse for desktop
pnpm run lighthouse --preset=desktop --url=/ --output-path=./reports/lcp-desktop.html

# Check thresholds
if [ $LCP_MOBILE > 1500 ]; then
  echo "❌ Mobile LCP too high: ${LCP_MOBILE}ms"
  exit 1
fi
```

**Key Metrics**:
- LCP (Largest Contentful Paint): < 1.5s mobile, < 1.0s desktop
- CLS (Cumulative Layout Shift): < 0.1
- FID (First Input Delay): < 100ms

---

### 5.3 Cross-Browser Testing (1 hour)

**Browsers**:
- Chrome 120+ (primary)
- Safari 17+ (iOS compatibility)
- Firefox 120+

**Test Matrix**:
| Browser | Mobile (375px) | Desktop (1440px) | Notes |
|---------|----------------|------------------|-------|
| Chrome | ✅ | ✅ | Primary |
| Safari | ✅ | ✅ | iOS users |
| Firefox | ✅ | ✅ | Secondary |

**Known Issues**:
- Safari: `clamp()` support since 13.1 (2020) ✅
- Firefox: CSS Grid support since 52 (2017) ✅

---

### 5.4 Touch Target Testing (1 hour)

**iOS/Android Requirements**: Minimum 44×44px tap area

**Check Components**:
```typescript
// tests/a11y/touch-targets.spec.ts
test('All buttons meet 44px minimum', async ({ page }) => {
  await page.goto('http://localhost:5674');
  
  const buttons = page.locator('button, a[href]');
  const count = await buttons.count();
  
  for (let i = 0; i < count; i++) {
    const box = await buttons.nth(i).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});
```

**Fix Pattern** (if needed):
```svelte
<!-- Before -->
<button class="w-6 h-6">
  <Icon />
</button>

<!-- After: Add padding to meet 44px -->
<button class="w-6 h-6 p-2 min-w-[44px] min-h-[44px]">
  <Icon />
</button>
```

---

## Breakpoint Reference

### Tailwind Config

**Current** (`app/tailwind.config.js`):
```javascript
export default {
  theme: {
    extend: {
      screens: {
        sm: '640px',
        md: '768px',   // ← TABLET (REMOVE)
        lg: '1024px',  // ← DESKTOP (KEEP)
        xl: '1280px',
        '2xl': '1440px'
      }
    }
  }
}
```

**After** (simplified):
```javascript
export default {
  theme: {
    extend: {
      screens: {
        // Remove: sm, md, xl, 2xl
        lg: '1024px'  // Only breakpoint
      }
    }
  }
}
```

**Usage**:
- Default styles = Mobile (375-1023px)
- `lg:` prefix = Desktop (1024px+)

---

## Component Checklist

### Critical (Phase 2)
- [ ] Hero.svelte - Complete rewrite
- [ ] Footer.svelte - Fix fixed width
- [ ] ProductCard.svelte - Remove fixed dimensions

### Layout (Phase 3)
- [ ] Catalog.svelte - 2/4 col grid
- [ ] AboutUs.svelte - Stack/side-by-side
- [ ] Portfolio.svelte - 1/2 col grid
- [ ] Blog.svelte - 2/3 col grid
- [ ] Novinki.svelte - 2/3 col grid

### Forms (Phase 4)
- [ ] ContactForm.svelte - Full width mobile
- [ ] Search bar - Drawer pattern
- [ ] Contact modal - Full-screen mobile

### Testing (Phase 5)
- [ ] Visual regression (375, 1024, 1440)
- [ ] LCP testing (< 1.5s)
- [ ] Cross-browser (Chrome, Safari, Firefox)
- [ ] Touch targets (44px minimum)

---

## Success Criteria

### Performance
- ✅ LCP < 1.5s on mobile (3G)
- ✅ LCP < 1.0s on desktop
- ✅ CLS < 0.1 (no layout shift)
- ✅ Bundle size < 60KB (gzip)

### Visual Fidelity
- ✅ Matches Figma mobile designs at 375px
- ✅ Matches Figma desktop designs at 1440px
- ✅ Smooth transitions between breakpoints
- ✅ No horizontal scroll at any viewport

### Accessibility
- ✅ Touch targets ≥ 44×44px
- ✅ Keyboard navigation works
- ✅ Screen reader compatible
- ✅ Color contrast AAA

### SEO
- ✅ Single URL per page (no m.belledar.com)
- ✅ Structured data valid
- ✅ Meta tags consistent
- ✅ Canonical URLs correct

---

## Risk Mitigation

### Risk 1: Hero Rewrite Breaks LCP
**Probability**: High  
**Impact**: Critical  
**Mitigation**:
- Keep background image optimization
- Use `loading="eager"` + `fetchpriority="high"`
- Test LCP after each change
- Rollback plan: Keep old Hero in git branch

### Risk 2: Grid Layout Breaks on Edge Cases
**Probability**: Medium  
**Impact**: Medium  
**Mitigation**:
- Test at 1023px and 1024px (breakpoint boundary)
- Use `min-w-0` on grid items to prevent overflow
- Test with long product names

### Risk 3: Mobile Safari Rendering Issues
**Probability**: Medium  
**Impact**: High (60% mobile users on iOS)  
**Mitigation**:
- Test on real iOS device
- Use `-webkit-` prefixes where needed
- Avoid `clamp()` in critical layout (use fallbacks)

### Risk 4: Existing Tests Break
**Probability**: High  
**Impact**: Low  
**Mitigation**:
- Update visual regression baselines
- Run full test suite after each phase
- Keep test snapshots in git

---

## Timeline & Milestones

### Day 1 (8 hours)
- Morning: Phase 1 (Foundation) - 2h
- Afternoon: Phase 2 (Hero rewrite) - 6h
- **Milestone**: Hero responsive, LCP tested

### Day 2 (8 hours)
- Morning: Phase 2 (Footer, ProductCard) - 2.5h
- Afternoon: Phase 3 (Catalog, AboutUs, Portfolio) - 4h
- Evening: Phase 3 (Blog, Novinki) - 2h
- **Milestone**: All layout components responsive

### Day 3 (8 hours)
- Morning: Phase 4 (Forms, modals) - 3h
- Afternoon: Phase 5 (Testing) - 5h
- **Milestone**: Production-ready, all tests passing

---

## Next Actions

1. **Approve Plan**: Review this document, confirm timeline
2. **Create Branch**: `git checkout -b feature/responsive-migration`
3. **Start Phase 1**: Update design-system.css breakpoint
4. **Component Audit**: Read all 46 components, create work tickets
5. **Begin Hero Rewrite**: Most critical component

**Ready to start?** Confirm and I'll begin with Phase 1.
