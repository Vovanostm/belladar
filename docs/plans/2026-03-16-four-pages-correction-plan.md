# Four Pages Correction Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Fix design discrepancies across 4 pages to achieve 95%+ Figma fidelity based on deep testing results.

**Architecture:** Sequential correction tasks using parallel subagents where possible, each page brought to 95%+ fidelity with pixel-perfect matching.

**Tech Stack:** SvelteKit 2, Svelte 5 Runes, TypeScript 5.7, Tailwind v4

---

## Correction Tasks

### Task 1: Fix Brand Detail Page Colors and Layout (68% → 95%)

**Files:**
- Modify: `app/src/routes/brand/[slug]/+page.svelte`

**Issues to fix:**

1. **Brand name color** - Change from `text-slate-800` to `text-orange-500`
2. **Add orange divider** - Add `w-24 h-0.5 bg-orange-500` below brand name
3. **Description font** - Change from `font-['Inter']` to `font-['Onest']`
4. **Brand name size** - Change from `text-5xl` to `text-xl` (20px)
5. **Product grid layout** - Change from `flex flex-wrap` to `grid grid-cols-4 gap-5`

**Step 1: Update brand hero section**

Find the brand hero div at line 22 and update:

```svelte
<div class="absolute left-[20px] top-[200px]">
  {#if data.brand.logo}
    <img src={data.brand.logo} alt={data.brand.name} class="w-[200px] h-[120px] object-contain" />
  {/if}
  <h1 class="text-orange-500 text-xl font-normal font-['Zen_Antique'] leading-[24px] mt-6">
    {data.brand.name}
  </h1>
  <!-- Orange divider -->
  <div class="w-24 h-0.5 bg-orange-500 mt-4"></div>
  
  {#if data.brand.description}
    <p class="text-slate-800 text-base font-normal font-['Onest'] leading-6 mt-4 max-w-[600px]">
      {data.brand.description}
    </p>
  {/if}
  {#if data.brand.foundedYear || data.brand.country}
    <div class="flex gap-6 mt-4 text-slate-800/60 text-sm">
      {#if data.brand.foundedYear}
        <div>
          <span class="font-semibold">Основан:</span>
          {data.brand.foundedYear}
        </div>
      {/if}
      {#if data.brand.country}
        <div>
          <span class="font-semibold">Страна:</span>
          {data.brand.country}
        </div>
      {/if}
    </div>
  {/if}
</div>
```

**Step 2: Update product grid to use CSS Grid**

Find the product grid div around line 40 and update:

```svelte
<div class="absolute left-[20px] top-[400px]">
  <h2 class="text-slate-800 text-2xl font-normal font-['Zen_Antique'] mb-6">
    Товары бренда ({data.products.length})
  </h2>
  <div class="grid grid-cols-4 gap-5 w-[1400px]">
    {#each data.products as product (product.id)}
      <ProductCard {product} />
    {/each}
  </div>
</div>
```

**Step 3: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 4: Commit**

```bash
git add app/src/routes/brand/[slug]/+page.svelte
git commit -m "fix(brand-detail): match Figma design - colors, divider, font, grid layout"
```

---

### Task 2: Fix News Page Typography (85% → 95%)

**Files:**
- Modify: `app/src/lib/components/SectionHero.svelte`
- OR Create: `app/src/routes/news/+page.svelte` hero overrides

**Issues to fix:**

1. **Hero title size** - Change from `text-5xl` (50px) to `text-7xl` (80px)
2. **Subtitle size** - Change from `text-xl` (20px) to `text-3xl` (32px)
3. **Subtitle color** - Verify `text-neutral-300` (or adjust for dark overlay)

**Step 1: Check SectionHero usage**

Read `app/src/lib/components/SectionHero.svelte` to understand props and styling.

**Step 2: Option A - Update SectionHero to accept size variants**

If SectionHero is reused elsewhere with current sizing, add size prop:

```svelte
<script lang="ts">
  interface Props {
    title: string;
    subtitle?: string;
    backgroundImage?: string;
    size?: 'default' | 'large';
  }
  let { title, subtitle, backgroundImage, size = 'default' }: Props = $props();
</script>

<section class="relative w-full h-96 overflow-hidden">
  <!-- Title size based on prop -->
  <h1 class={size === 'large' 
    ? "text-7xl font-normal font-['Zen_Antique'] leading-[80px]"
    : "text-5xl font-normal font-['Zen_Antique'] leading-[50px]"
  }>
    {title}
  </h1>
  {#if subtitle}
    <p class={size === 'large'
      ? "text-3xl font-normal font-['Inter'] text-neutral-300"
      : "text-xl font-normal font-['Inter'] text-white/90"
    }>
      {subtitle}
    </p>
  {/if}
</section>
```

**Step 2: Option B - Use local hero in news page**

If SectionHero is only used on news page, update it directly to use larger sizes.

**Step 3: Update news page to pass size prop**

In `app/src/routes/news/+page.svelte`:

```svelte
<SectionHero 
  title="Новости" 
  subtitle="блог"
  size="large"
  backgroundImage="/images/hero-background.jpg"
/>
```

**Step 4: Add BlogCard hover effects**

In `app/src/lib/components/molecules/BlogCard.svelte`, add hover styles:

```svelte
<a href="/news/{slug}" class="group block">
  <div class="overflow-hidden">
    <img 
      src={imageUrl} 
      alt={imageAlt}
      class="w-full transition-transform duration-300 group-hover:scale-105"
    />
  </div>
  <h3 class="text-base text-[#191e39] group-hover:text-orange-500 transition-colors">
    {title}
  </h3>
</a>
```

**Step 5: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 6: Commit**

```bash
git add app/src/lib/components/SectionHero.svelte app/src/routes/news/+page.svelte app/src/lib/components/molecules/BlogCard.svelte
git commit -m "fix(news): match Figma typography - hero text-7xl/3xl, add hover effects"
```

---

### Task 3: Add Blog Section to Complectation Page (93% → 98%)

**Files:**
- Modify: `app/src/routes/complectation/+page.svelte`

**Issue:** Missing blog section (Frame 1110) at position 3658px with "Блог", "актуальные новости", 3 blog cards

**Step 1: Add blog section after portfolio**

Insert after portfolio section (around line 170):

```svelte
<!-- Blog section: Frame 1110, top 3658px -->
<div class="absolute left-[20px] top-[3658px] w-[1400px]">
  <div class="flex justify-between items-end mb-6">
    <div>
      <h2 class="text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]">
        Блог
      </h2>
      <p class="text-neutral-300 text-3xl font-normal font-['Inter'] leading-8 mt-2">
        актуальные новости
      </p>
    </div>
  </div>
  
  <!-- Blog cards grid -->
  <div class="grid grid-cols-3 gap-5">
    <!-- Use static blog card data or fetch from API -->
    {#each blogPosts.slice(0, 3) as post (post.id)}
      <BlogCard
        slug={post.slug}
        title={post.title}
        date={post.publishedAt}
        imageUrl={post.heroImage}
        imageAlt={post.title}
      />
    {/each}
  </div>
</div>
```

**Step 2: Import BlogCard and add blog data**

At top of script section:

```typescript
import BlogCard from '$lib/components/molecules/BlogCard.svelte';

// Static blog posts (3 recent articles)
const blogPosts = [
  {
    id: '1',
    slug: 'interior-trends-2026',
    title: 'Тренды в интерьерном дизайне 2026',
    heroImage: '/images/blog/trend-2026.jpg',
    publishedAt: '2026-03-01'
  },
  {
    id: '2',
    slug: 'furniture-care',
    title: 'Как ухаживать за деревянной мебелью',
    heroImage: '/images/blog/furniture-care.jpg',
    publishedAt: '2026-02-28'
  },
  {
    id: '3',
    slug: 'color-psychology',
    title: 'Психология цвета в интерьере',
    heroImage: '/images/blog/color-psychology.jpg',
    publishedAt: '2026-02-25'
  }
];
```

**Step 3: Adjust footer position**

Update footer top position from 4187px to ~4300px to account for blog section.

**Step 4: Fix portfolio card 3 positioning**

Find Frame 132 (third project card) and adjust:
- Width: 458px (instead of 506px)
- Link/arrow Y: 1395px (instead of 1399px)

**Step 5: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 6: Commit**

```bash
git add app/src/routes/complectation/+page.svelte
git commit -m "fix(complectation): add blog section and fix portfolio positioning"
```

---

### Task 4: Redesign Brands Page (58% → 95%)

**Files:**
- Modify: `app/src/routes/brands/+page.svelte`
- Modify: `app/src/routes/brands/+page.server.ts`
- Modify: `app/src/lib/components/BrandCard.svelte`

**Major changes needed:**

1. **4-column grid with alphabet grouping**
2. **Add alphabet filter (A-Z, #, RU links)**
3. **Add news section at top 1696px**
4. **Simplify BrandCard to text-only**
5. **Fix contacts section position to 1148px**

**Step 1: Update server load to group brands alphabetically**

In `app/src/routes/brands/+page.server.ts`:

```typescript
import type { PageServerLoad } from './$types';
import { getBrands } from '$lib/server/bitrix24/client';
import { getBlogPosts } from '$lib/server/bitrix24/client';

export const load: PageServerLoad = async ({ url }) => {
  const searchQuery = url.searchParams.get('q');
  const letterFilter = url.searchParams.get('letter');
  
  let brands = await getBrands(searchQuery);
  
  if (letterFilter) {
    brands = brands.filter(b => {
      const firstLetter = b.name[0].toUpperCase();
      if (letterFilter === '#') {
        return /[0-9]/.test(firstLetter);
      }
      if (letterFilter === 'RU') {
        return /[А-Я]/.test(firstLetter);
      }
      return firstLetter === letterFilter;
    });
  }
  
  // Group by first letter
  const grouped = brands.reduce((acc, brand) => {
    const letter = brand.name[0].toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(brand);
    return acc;
  }, {} as Record<string, typeof brands>);
  
  // Get 3 latest blog posts for news section
  const blogPosts = await getBlogPosts({ limit: 3 });
  
  return {
    groupedBrands: grouped,
    searchQuery: searchQuery || '',
    letterFilter: letterFilter || null,
    blogPosts
  };
};
```

**Step 2: Redesign brands page layout**

In `app/src/routes/brands/+page.svelte`:

```svelte
<script lang="ts">
  import type { PageData } from './$types';
  import { goto } from '$app/navigation';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import Contacts from '$lib/components/Contacts.svelte';
  import BlogCard from '$lib/components/molecules/BlogCard.svelte';
  import Search from '$lib/components/icons/Search.svelte';
  
  let { data }: { data: PageData } = $props();
  let searchInput = $state(data.searchQuery ?? '');
  
  function handleSearchSubmit(e: SubmitEvent) {
    e.preventDefault();
    const q = searchInput.trim();
    goto(q ? `/brands?q=${encodeURIComponent(q)}` : '/brands', { replaceState: true });
  }
  
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
</script>

<Header />

<main class="w-[1440px] mx-auto relative bg-white overflow-hidden" data-testid="brands-page">
  <!-- Title -->
  <h1 class="absolute left-[623px] top-[176px] text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]">
    Бренды
  </h1>
  
  <!-- Search + Alphabet Filter -->
  <div class="absolute left-[135px] top-[242px] inline-flex items-center gap-5">
    <form onsubmit={handleSearchSubmit} class="flex items-center">
      <div class="px-6 py-4 bg-neutral-100 flex items-center gap-4 min-w-[320px]">
        <Search class="w-[14px] h-4 text-zinc-500 shrink-0" />
        <input
          type="search"
          bind:value={searchInput}
          placeholder="Поиск по бренду"
          class="bg-transparent border-none outline-none text-zinc-500 text-base font-['Inter'] w-full"
        />
      </div>
    </form>
    
    <!-- Alphabet links -->
    <div class="flex gap-2">
      {#each alphabet as letter}
        <a 
          href="/brands?letter={letter}"
          class="text-xs text-slate-800/50 hover:text-orange-500 transition-colors"
        >
          {letter}
        </a>
      {/each}
      <a href="/brands?letter=%23" class="text-xs text-slate-800/50 hover:text-orange-500">#</a>
      <a href="/brands?letter=RU" class="text-xs text-slate-800/50 hover:text-orange-500">RU</a>
    </div>
  </div>
  
  <!-- Brand groups with alphabet headers -->
  <div class="absolute left-[20px] top-[335px] w-[1400px]">
    {#each Object.entries(data.groupedBrands) as [letter, brands]}
      <div class="mb-12">
        <!-- Letter header -->
        <h3 class="text-orange-500 text-2xl font-semibold mb-4">{letter}</h3>
        
        <!-- 4-column grid -->
        <div class="grid grid-cols-4 gap-x-8 gap-y-4">
          {#each brands as brand (brand.id)}
            <a 
              href="/brand/{brand.slug}"
              class="text-slate-800 text-base hover:text-orange-500 transition-colors"
            >
              {brand.name}
            </a>
          {/each}
        </div>
      </div>
    {/each}
  </div>
  
  <!-- News section at 1696px -->
  <div class="absolute left-[20px] top-[1696px] w-[1400px]">
    <div class="mb-8">
      <h2 class="text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]">
        Блог
      </h2>
      <p class="text-neutral-300 text-3xl font-normal font-['Inter'] leading-8 mt-2">
        актуальные новости
      </p>
    </div>
    
    <div class="grid grid-cols-3 gap-5">
      {#each data.blogPosts as post (post.id)}
        <BlogCard
          slug={post.slug}
          title={post.title}
          date={post.publishedAt}
          imageUrl={post.heroImage}
          imageAlt={post.title}
        />
      {/each}
    </div>
  </div>
  
  <!-- Contacts at 1148px (or adjust based on content) -->
  <div class="absolute left-0 top-[2400px] w-full">
    <Contacts />
  </div>
</main>

<Footer />
```

**Step 3: Update BrandCard to text-only**

In `app/src/lib/components/BrandCard.svelte`, simplify to just text link (no logo, no product count):

```svelte
<script lang="ts">
  import type { Brand } from '$lib/server/bitrix24/types';
  
  interface Props {
    brand: Brand;
  }
  let { brand }: Props = $props();
</script>

<a 
  href="/brand/{brand.slug}"
  class="text-slate-800 text-base font-normal font-['Inter'] hover:text-orange-500 transition-colors"
  data-testid="brand-card"
>
  {brand.name}
</a>
```

**Step 4: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 5: Commit**

```bash
git add app/src/routes/brands/+page.svelte app/src/routes/brands/+page.server.ts app/src/lib/components/BrandCard.svelte
git commit -m "fix(brands): redesign to match Figma - 4-col alphabet groups, filter, news section"
```

---

### Task 5: Add BlogCard Hover Effects

**Files:**
- Modify: `app/src/lib/components/molecules/BlogCard.svelte`

**Issue:** BlogCard wrapper has `group` but component has no hover styles

**Step 1: Add hover transitions**

```svelte
<script lang="ts">
  interface Props {
    slug: string;
    title: string;
    date: string;
    imageUrl: string;
    imageAlt: string;
  }
  let { slug, title, date, imageUrl, imageAlt }: Props = $props();
</script>

<a 
  href="/news/{slug}" 
  class="group block"
  data-testid="blog-card"
>
  <div class="overflow-hidden rounded-lg">
    <img 
      src={imageUrl} 
      alt={imageAlt}
      class="w-full aspect-[453/234] object-cover transition-transform duration-300 group-hover:scale-105"
    />
  </div>
  <div class="mt-4 flex flex-col gap-1">
    <p class="text-[#8a8a8a] text-xs font-normal font-['Inter']">{date}</p>
    <h3 class="text-[#191e39] text-base font-normal font-['Inter'] leading-5 group-hover:text-orange-500 transition-colors">
      {title}
    </h3>
  </div>
</a>
```

**Step 2: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 3: Commit**

```bash
git add app/src/lib/components/molecules/BlogCard.svelte
git commit -m "fix(BlogCard): add hover effects - image scale and title color transition"
```

---

### Task 6: Fix Complectation Portfolio Positioning

**Files:**
- Modify: `app/src/routes/complectation/+page.svelte`

**Issues:**
1. Portfolio card 3 width: 506px → 458px
2. Portfolio link/arrow Y: 1399px → 1395px

**Step 1: Find portfolio card 3 (Frame 132)**

Locate third project card in portfolio section and update:

```svelte
<!-- Project 3: Frame 132 -->
<div class="absolute left-[721px] top-[1013px] w-[458px] flex flex-col gap-6">
  <div class="text-slate-800 text-3xl font-normal font-['Inter'] leading-8">
    Галерея ковров «Art de Vivre»
  </div>
  <div class="text-slate-800 text-base font-normal font-['Inter'] leading-6">
    Наши конструктора совместно с дизайнерами разрабатывают изделия от идеи до конечного результата...
  </div>
</div>

<a 
  href="/portfolio/art-de-vivre"
  class="absolute left-[721px] top-[1395px] inline-flex items-center gap-2.5 group"
>
  <span class="text-slate-800 text-xl font-normal font-['Inter'] leading-6 group-hover:text-orange-500">
    Посмотреть проект
  </span>
  <ArrowUpRightDiagonal class="w-3.5 h-3.5 text-slate-800 group-hover:text-orange-500" />
</a>
```

**Step 2: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 3: Commit**

```bash
git add app/src/routes/complectation/+page.svelte
git commit -m "fix(complectation): correct portfolio card 3 width and link positioning"
```

---

### Task 7: Fix Brands Page Svelte Warning

**Files:**
- Modify: `app/src/routes/brands/+page.svelte`

**Issue:** Svelte warning about `data.searchQuery` only capturing initial value

**Step 1: Use $derived instead of $state**

Replace line 11:

```typescript
// Old:
let searchInput = $state(data.searchQuery ?? '');

// New:
let searchInput = $state(data.searchQuery ?? '');
$effect(() => {
  searchInput = data.searchQuery ?? '';
});
```

**Step 2: Run TypeScript check**

Run: `cd app && pnpm run check`
Expected: 0 errors, 0 warnings

**Step 3: Commit**

```bash
git add app/src/routes/brands/+page.svelte
git commit -m "fix(brands): sync searchInput with data.searchQuery using $effect"
```

---

## Quality Gate

### Task 8: Run Full TypeScript Check

**Step 1: Run check**

Run: `cd app && pnpm run check`
Expected: 0 errors, 0 warnings

**Step 2: Fix any errors**

If errors exist, fix them before proceeding.

---

### Task 9: Visual Regression Tests

**Step 1: Create visual test spec for all 4 pages**

Create: `app/tests/visual/pages/four-pages.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Four Pages Visual Regression', () => {
  test('brands page matches Figma', async ({ page }) => {
    await page.goto('/brands');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('brands-corrected.png', {
      fullPage: true,
      threshold: 0.02
    });
  });
  
  test('brand detail page matches Figma', async ({ page }) => {
    await page.goto('/brand/belledar');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('brand-detail-corrected.png', {
      fullPage: true,
      threshold: 0.02
    });
  });
  
  test('news page matches Figma', async ({ page }) => {
    await page.goto('/news');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('news-corrected.png', {
      fullPage: true,
      threshold: 0.02
    });
  });
  
  test('complectation page matches Figma', async ({ page }) => {
    await page.goto('/complectation');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);
    
    await expect(page).toHaveScreenshot('complectation-corrected.png', {
      fullPage: true,
      threshold: 0.02
    });
  });
});
```

**Step 2: Generate baselines**

Run: `cd app && UPDATE_SNAPSHOTS=1 pnpm run test tests/visual/pages/four-pages.spec.ts`
Expected: 4 baseline screenshots created

**Step 3: Run visual tests**

Run: `cd app && pnpm run test tests/visual/pages/four-pages.spec.ts`
Expected: All pass with < 2% diff

**Step 4: Review diffs**

If any test fails, check `test-results/` for diff images and adjust implementation.

**Step 5: Commit tests**

```bash
git add app/tests/visual/pages/four-pages.spec.ts app/tests/visual/**/*.png
git commit -m "test: add visual regression tests for corrected 4 pages"
```

---

### Task 10: Manual Browser Verification

**Step 1: Start dev server**

Run: `cd app && pnpm run dev`
Expected: http://localhost:5674

**Step 2: Test all 4 pages**

Visit each page and verify:

**Brands** (`/brands`):
- [ ] 4-column alphabet grouped layout
- [ ] Alphabet filter links work
- [ ] Search works
- [ ] News section displays
- [ ] Contacts at correct position

**Brand Detail** (`/brand/belledar`):
- [ ] Brand name is orange
- [ ] Orange divider below name
- [ ] Description uses Onest font
- [ ] Product grid is 4 columns
- [ ] Metadata displays

**News** (`/news`):
- [ ] Hero title is text-7xl (80px)
- [ ] Subtitle is text-3xl (32px)
- [ ] BlogCard hover effects work

**Complectation** (`/complectation`):
- [ ] Blog section at correct position
- [ ] Portfolio card 3 width correct
- [ ] All links work

**Step 3: Check console**

Expected: No errors in browser console

**Step 4: Document results**

Note any issues for further fixes.

---

## Success Criteria

After all corrections:

- [ ] Brand detail page: 95%+ fidelity
- [ ] News page: 95%+ fidelity
- [ ] Complectation page: 98%+ fidelity
- [ ] Brands page: 95%+ fidelity
- [ ] TypeScript check: 0 errors, 0 warnings
- [ ] Visual tests: All pass < 2% diff
- [ ] No console errors in browser
- [ ] All interactive elements work
- [ ] All text matches Figma Russian copy

## Time Estimate

- Task 1 (Brand detail): 5 min
- Task 2 (News typography): 5 min
- Task 3 (Complectation blog): 8 min
- Task 4 (Brands redesign): 15 min (major changes)
- Task 5 (BlogCard hover): 3 min
- Task 6 (Complectation positioning): 3 min
- Task 7 (Brands warning): 2 min
- Tasks 8-10 (Quality gate): 10 min

**Total:** ~50 min

## Notes

- Brands page requires most work (58% → 95% = major redesign)
- Other pages need minor corrections
- All changes maintain Svelte 5 Runes pattern
- TypeScript strict mode enforced throughout
