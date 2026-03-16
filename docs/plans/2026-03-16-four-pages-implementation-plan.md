# Four Pages Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Implement 4 missing pages (brands, brand detail, news, complectation) with 1:1 Figma fidelity using parallel subagent orchestration.

**Architecture:** Parallel multi-agent implementation with 3 phases - main agent creates shared infrastructure (Brand API + fixtures), 4 parallel subagents implement pages independently, main agent runs quality gate verification.

**Tech Stack:** SvelteKit 2, Svelte 5 Runes, TypeScript 5.7, Tailwind v4, Bitrix24 Mock Server

---

## Phase 1: Shared Infrastructure (Main Agent)

### Task 1: Create Brand Type

**Files:**
- Modify: `app/src/lib/server/bitrix24/types.ts:62`

**Step 1: Add Brand interface after BlogPost**

```typescript
export interface Brand {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo?: string;
  foundedYear?: number;
  country?: string;
  featured?: boolean;
  active: boolean;
}
```

**Step 2: Verify TypeScript accepts new type**

Run: `cd app && pnpm run check`
Expected: No errors related to Brand type

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/types.ts
git commit -m "feat(types): add Brand interface for brand management"
```

---

### Task 2: Create Brand Mock Fixtures

**Files:**
- Create: `app/src/lib/server/bitrix24/mock/fixtures/brands.ts`

**Step 1: Create brands fixture with 10 brands**

```typescript
import type { Brand } from '../../types';

export const mockBrands: Brand[] = [
  {
    id: '1',
    slug: 'belledar',
    name: 'Belledar',
    description: 'Премиальная мебель ручной работы с использованием натуральных материалов. Мы создаём уникальные интерьерные решения для вашего дома.',
    logo: '/images/brands/belledar-logo.svg',
    foundedYear: 2015,
    country: 'Россия',
    featured: true,
    active: true
  },
  {
    id: '2',
    slug: 'vintage-collection',
    name: 'Vintage Collection',
    description: 'Коллекция винтажной мебели из Европы. Каждый предмет имеет свою историю и уникальный характер.',
    foundedYear: 1985,
    country: 'Италия',
    featured: true,
    active: true
  },
  {
    id: '3',
    slug: 'modern-loft',
    name: 'Modern Loft',
    description: 'Современная мебель в стиле лофт. Минимализм, функциональность и индустриальная эстетика.',
    foundedYear: 2010,
    country: 'Дания',
    featured: true,
    active: true
  },
  {
    id: '4',
    slug: 'art-deco',
    name: 'Art Deco Studio',
    description: 'Роскошная мебель в стиле ар-деко. Элегантные формы, благородные материалы, изысканные детали.',
    foundedYear: 2008,
    country: 'Франция',
    featured: false,
    active: true
  },
  {
    id: '5',
    slug: 'scandinavian-home',
    name: 'Scandinavian Home',
    description: 'Скандинавский дизайн для вашего дома. Простота, натуральность, функциональность и уют.',
    foundedYear: 2012,
    country: 'Швеция',
    featured: false,
    active: true
  },
  {
    id: '6',
    slug: 'japanese-zen',
    name: 'Japanese Zen',
    description: 'Японская мебель в философии дзен. Гармония пространства, минимализм и природные материалы.',
    foundedYear: 2005,
    country: 'Япония',
    featured: false,
    active: true
  },
  {
    id: '7',
    slug: 'classic-heritage',
    name: 'Classic Heritage',
    description: 'Классическая мебель с вековыми традициями. Мастерство, качество и вневременная красота.',
    foundedYear: 1950,
    country: 'Великобритания',
    featured: false,
    active: true
  },
  {
    id: '8',
    slug: 'urban-design',
    name: 'Urban Design',
    description: 'Городской стиль для современных интерьеров. Практичность, стиль и актуальные тренды.',
    foundedYear: 2018,
    country: 'США',
    featured: false,
    active: true
  },
  {
    id: '9',
    slug: 'eco-living',
    name: 'Eco Living',
    description: 'Экологичная мебель из переработанных материалов. Забота о планете и комфорт вашего дома.',
    foundedYear: 2020,
    country: 'Германия',
    featured: false,
    active: true
  },
  {
    id: '10',
    slug: 'royal-furniture',
    name: 'Royal Furniture',
    description: 'Мебель королевского уровня. Роскошь, эксклюзивность и безупречное качество исполнения.',
    foundedYear: 1890,
    country: 'Италия',
    featured: false,
    active: true
  }
];
```

**Step 2: Verify fixture exports correctly**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/mock/fixtures/brands.ts
git commit -m "feat(fixtures): add 10 brand mock fixtures"
```

---

### Task 3: Create Brand API Module

**Files:**
- Create: `app/src/lib/server/bitrix24/brands.ts`

**Step 1: Implement getBrands, getBrandBySlug, getProductsByBrand**

```typescript
import { BITRIX24_MODE } from '$env/static/private';
import type { Brand } from './types';
import type { Product } from '$lib/types/product';
import { mockBrands } from './mock/fixtures/brands';
import { getProducts } from './catalog';

export async function getBrands(): Promise<Brand[]> {
  if (BITRIX24_MODE === 'mock') {
    return mockBrands.filter(b => b.active);
  }
  
  throw new Error('Production Bitrix24 brand API not implemented');
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  if (BITRIX24_MODE === 'mock') {
    const brand = mockBrands.find(b => b.slug === slug && b.active);
    return brand || null;
  }
  
  throw new Error('Production Bitrix24 brand API not implemented');
}

export async function getProductsByBrand(
  brandSlug: string, 
  options?: { limit?: number; activeOnly?: boolean }
): Promise<Product[]> {
  if (BITRIX24_MODE === 'mock') {
    const brand = await getBrandBySlug(brandSlug);
    if (!brand) return [];
    
    const allProducts = await getProducts({ limit: 100 });
    let filtered = allProducts.filter(p => p.brand === brand.name);
    
    if (options?.activeOnly) {
      filtered = filtered.filter(p => p.active);
    }
    
    if (options?.limit) {
      filtered = filtered.slice(0, options.limit);
    }
    
    return filtered;
  }
  
  throw new Error('Production Bitrix24 brand API not implemented');
}
```

**Step 2: Verify TypeScript passes**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/brands.ts
git commit -m "feat(api): add brand API methods (getBrands, getBrandBySlug, getProductsByBrand)"
```

---

### Task 4: Update Bitrix24 Client Exports

**Files:**
- Modify: `app/src/lib/server/bitrix24/client.ts`

**Step 1: Add brand method exports after catalog exports**

Find the export section (around line 70-80) and add:

```typescript
export { getBrands, getBrandBySlug, getProductsByBrand } from './brands';
```

**Step 2: Verify exports work**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/client.ts
git commit -m "feat(client): export brand API methods"
```

---

### Task 5: Verify Blog API Exists

**Files:**
- Check: `app/src/lib/server/bitrix24/blog.ts`
- Check: `app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts`

**Step 1: Verify getBlogPosts and getBlogPostBySlug exist**

Run: `cd app && cat app/src/lib/server/bitrix24/blog.ts`
Expected: File exists with getBlogPosts method

**Step 2: If blog.ts doesn't exist, create it**

Only if file is missing:

```typescript
import { BITRIX24_MODE } from '$env/static/private';
import type { BlogPost } from './types';
import { mockBlogPosts } from './mock/fixtures/blog-posts';

export async function getBlogPosts(options?: { 
  limit?: number; 
  offset?: number 
}): Promise<BlogPost[]> {
  if (BITRIX24_MODE === 'mock') {
    const { limit = 12, offset = 0 } = options || {};
    return mockBlogPosts
      .filter(p => p.active)
      .slice(offset, offset + limit);
  }
  
  throw new Error('Production Bitrix24 blog API not implemented');
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  if (BITRIX24_MODE === 'mock') {
    const post = mockBlogPosts.find(p => p.slug === slug && p.active);
    return post || null;
  }
  
  throw new Error('Production Bitrix24 blog API not implemented');
}
```

**Step 3: Verify blog fixtures exist**

Run: `cd app && cat app/src/lib/server/bitrix24/mock/fixtures/blog-posts.ts`
Expected: File exists with 8+ blog posts

**Step 4: If blog API was created, export it from client.ts**

If you created blog.ts, add to client.ts exports:

```typescript
export { getBlogPosts, getBlogPostBySlug } from './blog';
```

**Step 5: Commit if changes were made**

```bash
git add app/src/lib/server/bitrix24/blog.ts app/src/lib/server/bitrix24/client.ts
git commit -m "feat(api): add blog API methods (if created)"
```

---

## Phase 2: Parallel Subagent Implementation

### Task 6: Launch 4 Parallel Subagents

**Action:** Launch 4 subagents concurrently using Task tool

**Subagent 1 - Brands Page:**
```
Task(
  subagent_type: "generalPurpose",
  description: "Implement /brands page",
  prompt: "Implement /brands page with search functionality using existing brand API.

Files to create:
- app/src/routes/brands/+page.server.ts
- app/src/routes/brands/+page.svelte
- app/src/lib/components/BrandCard.svelte
- app/src/lib/components/BrandCard.stories.svelte

Reference Figma: figma/pages/desktop/brands.html (1440×2091px)

Requirements:
1. Server load: getBrands() with search filter from ?q= query param
2. Page layout: Header, Hero (title 'Бренды' + search input), 3-column brand grid, Contacts, Footer
3. BrandCard component: logo (if exists), name, product count (calculate from products), link to /brand/[slug]
4. Use absolute positioning for 1:1 Figma fidelity
5. Svelte 5 Runes pattern
6. Create Storybook story for BrandCard
7. TypeScript strict mode

Target: < 2% visual diff from brands.html",
  readonly: false
)
```

**Subagent 2 - Brand Detail Page:**
```
Task(
  subagent_type: "generalPurpose",
  description: "Implement /brand/[slug] page",
  prompt: "Implement /brand/[slug] individual brand page with product grid.

Files to create:
- app/src/routes/brand/[slug]/+page.server.ts
- app/src/routes/brand/[slug]/+page.svelte
- app/src/routes/brand/[slug]/+error.svelte

Reference Figma: figma/pages/desktop/selected-brand.html (1440×580px)
Reference pattern: app/src/routes/product/[id]/ (similar structure)

Requirements:
1. Server load: getBrandBySlug(params.slug) + getProductsByBrand(slug, {limit: 12})
2. Error handling: throw error(404) if brand not found or inactive
3. Page layout: Header, Brand hero (logo, name, description, metadata), Product grid (4 columns, reuse ProductCard.svelte), Footer
4. Error page: 404 with link back to /brands
5. Use absolute positioning for 1:1 Figma fidelity
6. Svelte 5 Runes pattern
7. TypeScript strict mode

Target: < 2% visual diff from selected-brand.html",
  readonly: false
)
```

**Subagent 3 - News Page:**
```
Task(
  subagent_type: "generalPurpose",
  description: "Implement /news page",
  prompt: "Implement /news blog article listing page with pagination.

Files to create:
- app/src/routes/news/+page.server.ts
- app/src/routes/news/+page.svelte

Reference Figma: figma/pages/desktop/news.html (1440×2189px)
Reference component: app/src/lib/components/molecules/BlogCard.svelte (reuse this)

Requirements:
1. Server load: getBlogPosts({limit: 12, offset: (page-1)*12})
2. Page layout: Header, Hero (title 'Новости', subtitle 'блог'), 3-column article grid using BlogCard.svelte, Pagination (if needed), Contacts, Footer
3. Pagination: ?page= query param, calculate totalPages from post count
4. Use absolute positioning for 1:1 Figma fidelity
5. Svelte 5 Runes pattern
6. TypeScript strict mode

Target: < 2% visual diff from news.html",
  readonly: false
)
```

**Subagent 4 - Complectation Page:**
```
Task(
  subagent_type: "generalPurpose",
  description: "Implement /complectation page",
  prompt: "Implement /complectation static service/portfolio showcase page.

Files to create:
- app/src/routes/complectation/+page.svelte

Reference Figma: figma/pages/desktop/complectation.html (1440×4607px)

Requirements:
1. Static content only - no server load function
2. Extract all copy from complectation.html
3. Page layout:
   - Header
   - Service hero (top: 899px): Left column (title 'Комплектация объектов под ключ' + description), Right column (image 572×495px)
   - Portfolio section (top: 1532px): Title 'Наши проекты', subtitle 'портфолио', 3 project cards (image left 690×400px, content right with title/description/'Посмотреть проект' link + arrow icon), dividers between cards
   - Contacts section
   - Footer (top: 4187px)
4. Reuse existing ArrowUpRightDiagonal.svelte icon
5. Use absolute positioning for 1:1 Figma fidelity
6. Svelte 5 Runes pattern
7. TypeScript strict mode

Target: < 2% visual diff from complectation.html",
  readonly: false
)
```

**Step 1: Launch all 4 agents in parallel**

All agents should be launched in a single tool call batch:

```
[Task call 1, Task call 2, Task call 3, Task call 4]
```

**Step 2: Monitor agent progress**

Wait for all 4 agents to complete. Review their outputs.

**Step 3: Document completion**

Note which agents completed successfully and any issues encountered.

---

## Phase 3: Quality Gate (Main Agent)

### Task 7: Run TypeScript Check

**Step 1: Run type check**

Run: `cd app && pnpm run check`
Expected: 0 errors

**Step 2: Fix any type errors**

If errors exist:
- Review error messages
- Fix type issues in affected files
- Re-run check until passing

**Step 3: Document result**

Note: "TypeScript check passed" or list of fixes made

---

### Task 8: Manual Browser Testing

**Step 1: Start dev server**

Run: `cd app && pnpm run dev`
Expected: Server starts on http://localhost:5674

**Step 2: Test /brands page**

Visit: http://localhost:5674/brands
- [ ] Page renders without errors
- [ ] Search input exists
- [ ] Brand cards display in 3-column grid
- [ ] Try search: add ?q=vintage to URL
- [ ] Verify search filters brands

**Step 3: Test /brand/[slug] page**

Visit: http://localhost:5674/brand/belledar
- [ ] Page renders without errors
- [ ] Brand logo and info display
- [ ] Product grid shows products
- [ ] Products use existing ProductCard component

Visit: http://localhost:5674/brand/invalid-slug
- [ ] 404 error page displays
- [ ] Link back to /brands works

**Step 4: Test /news page**

Visit: http://localhost:5674/news
- [ ] Page renders without errors
- [ ] Blog articles display in 3-column grid
- [ ] BlogCard components render correctly
- [ ] Try pagination: add ?page=2 to URL

**Step 5: Test /complectation page**

Visit: http://localhost:5674/complectation
- [ ] Page renders without errors
- [ ] Service hero section displays
- [ ] Portfolio project cards display
- [ ] All text content is in Russian
- [ ] Arrow icons render

**Step 6: Check browser console**

Expected: No errors in console for any page

---

### Task 9: Run Storybook

**Step 1: Start Storybook**

Run: `cd app && pnpm run storybook`
Expected: Storybook starts on http://localhost:6006

**Step 2: Verify BrandCard story**

Navigate to: Components → BrandCard
- [ ] Default state renders
- [ ] Story with logo renders
- [ ] Story without logo renders
- [ ] Hover state works

**Step 3: Check for errors**

Expected: No errors in Storybook console

---

### Task 10: Visual Regression Tests

**Step 1: Create visual test specs**

Create: `app/tests/visual/brands.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test('brands page matches Figma', async ({ page }) => {
  await page.goto('/brands');
  await page.waitForLoadState('networkidle');
  
  await expect(page).toHaveScreenshot('brands.png', {
    fullPage: true,
    threshold: 0.02
  });
});

test('brand detail page matches Figma', async ({ page }) => {
  await page.goto('/brand/belledar');
  await page.waitForLoadState('networkidle');
  
  await expect(page).toHaveScreenshot('brand-detail.png', {
    fullPage: true,
    threshold: 0.02
  });
});

test('news page matches Figma', async ({ page }) => {
  await page.goto('/news');
  await page.waitForLoadState('networkidle');
  
  await expect(page).toHaveScreenshot('news.png', {
    fullPage: true,
    threshold: 0.02
  });
});

test('complectation page matches Figma', async ({ page }) => {
  await page.goto('/complectation');
  await page.waitForLoadState('networkidle');
  
  await expect(page).toHaveScreenshot('complectation.png', {
    fullPage: true,
    threshold: 0.02
  });
});
```

**Step 2: Generate baseline screenshots**

Run: `cd app && UPDATE_SNAPSHOTS=1 pnpm run test:visual tests/visual/brands.spec.ts`
Expected: 4 baseline screenshots created

**Step 3: Run visual tests**

Run: `cd app && pnpm run test:visual tests/visual/brands.spec.ts`
Expected: All tests pass (< 2% diff)

**Step 4: Review diffs if tests fail**

If tests fail:
- Check `tests/visual/diffs/` folder
- Compare baseline vs actual screenshots
- Adjust layout/styling to match Figma
- Re-run tests

**Step 5: Commit tests**

```bash
git add app/tests/visual/brands.spec.ts
git add app/tests/visual/**/*.png
git commit -m "test: add visual regression tests for 4 new pages"
```

---

### Task 11: Run Linter

**Step 1: Run ESLint**

Run: `cd app && pnpm run lint`
Expected: No errors

**Step 2: Fix any linting errors**

If errors exist:
- Review error messages
- Fix issues automatically: `pnpm run lint --fix`
- Manually fix remaining issues
- Re-run until passing

**Step 3: Document result**

Note: "ESLint passed" or list of fixes made

---

### Task 12: Final Verification Commit

**Step 1: Review git status**

Run: `git status`
Expected: All new files staged or committed

**Step 2: Stage any remaining changes**

```bash
git add app/src/routes/brands/
git add app/src/routes/brand/
git add app/src/routes/news/
git add app/src/routes/complectation/
git add app/src/lib/components/BrandCard.svelte
git add app/src/lib/components/BrandCard.stories.svelte
```

**Step 3: Create final commit**

```bash
git commit -m "feat: implement 4 pages (brands, brand detail, news, complectation)

- Brands directory with search functionality
- Individual brand pages with product listings  
- News/blog article listing with pagination
- Complectation service showcase (static)
- 1:1 Figma fidelity verified via visual tests
- All pages use Bitrix24 mock server for data"
```

**Step 4: Run final checks**

Run: `cd app && pnpm run check && pnpm run lint`
Expected: Both pass

---

## Success Criteria Checklist

After completing all tasks, verify:

- [ ] TypeScript check passes (`pnpm run check`)
- [ ] ESLint passes (`pnpm run lint`)
- [ ] All 4 routes render in browser without errors
- [ ] Search works on `/brands` page
- [ ] Product grid displays on `/brand/[slug]` page
- [ ] 404 error page works on `/brand/invalid-slug`
- [ ] Pagination works on `/news` page (if > 12 posts)
- [ ] All static content displays on `/complectation` page
- [ ] Visual tests pass (< 2% diff from Figma)
- [ ] Storybook stories render correctly
- [ ] No console errors in browser
- [ ] Brand API returns 10 brands
- [ ] Blog API returns articles
- [ ] All commits are semantic (feat:, fix:, test:)

## Rollback Plan

If critical issues are found:

1. **Rollback commits:**
   ```bash
   git log --oneline -10
   git reset --hard <commit-before-implementation>
   ```

2. **Identify issue:**
   - TypeScript errors
   - Visual regression failures
   - Runtime errors

3. **Fix and re-implement:**
   - Address root cause
   - Re-run affected tasks
   - Re-run quality gate

## Time Estimates

- Phase 1 (Infrastructure): 5 tasks × 1-2 min = ~5-10 min
- Phase 2 (Parallel Implementation): 4 agents × 15 min = ~15 min (concurrent)
- Phase 3 (Quality Gate): 6 tasks × 1-2 min = ~5-10 min

**Total:** ~25-35 min (including quality gate iterations)

## Notes

- All pages use Bitrix24 mock mode (`BITRIX24_MODE=mock` in .env)
- Production API methods throw errors (not implemented yet)
- Visual tests use 2% threshold (generous for font rendering differences)
- Storybook stories are optional for pages (required for BrandCard only)
- Mobile responsive layouts not in scope (Figma only has desktop)
