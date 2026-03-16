# Four Pages Implementation Design

**Date:** 2026-03-16  
**Status:** Approved  
**Approach:** Parallel Multi-Agent with Smart Batching (Approach B)

## Overview

Implement 4 missing pages from Figma exports with 1:1 design fidelity using parallel subagent orchestration. All pages integrate with Bitrix24 mock server for data loading.

## Pages to Implement

1. **Brands** (`/brands`) - Brand directory with search
2. **Selected Brand** (`/brand/[slug]`) - Individual brand page with products
3. **News** (`/news`) - Blog article listing with pagination
4. **Complectation** (`/complectation`) - Static service/portfolio showcase

## Architecture

### Bitrix24 Data Layer

**New API Module:** `app/src/lib/server/bitrix24/brands.ts`

```typescript
export async function getBrands(): Promise<Brand[]>
export async function getBrandBySlug(slug: string): Promise<Brand | null>
export async function getProductsByBrand(brandSlug: string, options?: GetProductsOptions): Promise<Product[]>
```

**Existing API Module:** `app/src/lib/server/bitrix24/blog.ts` (verify)

```typescript
export async function getBlogPosts(options?: { limit?: number; offset?: number }): Promise<BlogPost[]>
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null>
```

**New Mock Fixtures:** `app/src/lib/server/bitrix24/mock/fixtures/brands.ts`

- 8-10 brands with realistic data
- Fields: id, slug, name, description, logo, foundedYear, country, featured, active
- Linked to existing products via `PROPERTY_BRAND` field

**New Type:** `app/src/lib/server/bitrix24/types.ts`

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

### Route Structure

```
app/src/routes/
├── brands/
│   ├── +page.server.ts        # SSR: getBrands() with search filter
│   └── +page.svelte           # Grid layout, search input
├── brand/[slug]/
│   ├── +page.server.ts        # SSR: getBrandBySlug(), getProductsByBrand()
│   ├── +page.svelte           # Brand hero + product grid
│   └── +error.svelte          # 404 handling
├── news/
│   ├── +page.server.ts        # SSR: getBlogPosts() with pagination
│   └── +page.svelte           # Article grid, pagination UI
└── complectation/
    └── +page.svelte           # Static content only
```

## Page Designs

### 1. Brands Page (`/brands`)

**Figma:** `brands.html` (1440×2091px)

**Layout:**
- Header (reuse existing `Header.svelte`)
- Hero section (top: 158px):
  - Title: "Бренды" (text-7xl, Zen Antique)
  - Search input with icon
- Brand grid (top: 400px):
  - 3 columns, gap-5
  - BrandCard components
- Contacts section (top: 1148px, reuse existing)
- Footer (top: 1671px)

**New Component:** `BrandCard.svelte`
- Brand logo (if available)
- Brand name
- Product count
- Link to `/brand/[slug]`

**Data Loading (+page.server.ts):**
```typescript
export const load = async ({ url }) => {
  const searchQuery = url.searchParams.get('q') || '';
  let brands = await getBrands();
  
  if (searchQuery) {
    brands = brands.filter(b => 
      b.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }
  
  return { brands, searchQuery };
};
```

---

### 2. Brand Detail Page (`/brand/[slug]`)

**Figma:** `selected-brand.html` (1440×580px)

**Layout:**
- Header
- Brand hero (top: 200px):
  - Brand logo (if available)
  - Brand name (text-7xl)
  - Description paragraph
  - Metadata: Founded year, country
- Product grid (top: 400px):
  - 4 columns, reuse existing `ProductCard.svelte`
  - Show 12 products max
- Footer

**No new components** - reuses `ProductCard.svelte`

**Data Loading (+page.server.ts):**
```typescript
export const load = async ({ params }) => {
  const brand = await getBrandBySlug(params.slug);
  if (!brand || !brand.active) {
    throw error(404, 'Бренд не найден');
  }
  
  const products = await getProductsByBrand(params.slug, { 
    limit: 12,
    activeOnly: true 
  });
  
  return { brand, products };
};
```

**Error Handling (+error.svelte):**
```svelte
<Header />
<main class="w-[1440px] mx-auto py-40 text-center">
  <h1>Бренд не найден</h1>
  <p>К сожалению, бренд с таким названием не существует.</p>
  <a href="/brands">Вернуться к брендам</a>
</main>
<Footer />
```

---

### 3. News Page (`/news`)

**Figma:** `news.html` (1440×2189px)

**Layout:**
- Header
- Hero section (top: 158px):
  - Title: "Новости" (text-7xl, Zen Antique)
  - Subtitle: "блог" (text-3xl, neutral-300)
- Article grid (top: 400px):
  - 3 columns, gap-5
  - Reuse existing `BlogCard.svelte` from molecules
  - 12 articles per page
- Pagination controls (if needed)
- Contacts section
- Footer (top: 1769px)

**Reuses Component:** `app/src/lib/components/molecules/BlogCard.svelte`

**Data Loading (+page.server.ts):**
```typescript
export const load = async ({ url }) => {
  const page = parseInt(url.searchParams.get('page') || '1');
  const limit = 12;
  
  const allPosts = await getBlogPosts();
  const totalPosts = allPosts.length;
  const totalPages = Math.ceil(totalPosts / limit);
  
  const posts = allPosts.slice((page - 1) * limit, page * limit);
  
  return { 
    posts, 
    currentPage: page,
    totalPages
  };
};
```

---

### 4. Complectation Page (`/complectation`)

**Figma:** `complectation.html` (1440×4607px)

**Layout:**
- Header
- Service hero (top: 899px):
  - Left column: Title "Комплектация объектов под ключ" + description
  - Right column: Image (572×495px)
- Portfolio showcase section (top: 1532px):
  - Title: "Наши проекты"
  - Subtitle: "портфолио"
  - 3 project cards (horizontal layout):
    - Image left (690×400px)
    - Content right: title, description, "Посмотреть проект" link, arrow icon
  - Dividers between cards
- Contacts section
- Footer (top: 4187px)

**Static content** - no server data loading, all copy from Figma

**Implementation notes:**
- Extract all text content from `complectation.html`
- Use absolute positioning for 1:1 fidelity
- Reuse existing arrow icon (`ArrowUpRightDiagonal.svelte`)
- Images are placeholders (can be replaced with real portfolio images)

## Component Inventory

### New Components

1. **BrandCard.svelte** (molecule)
   - Props: `brand: Brand`
   - Features: Logo, name, product count, hover state
   - Link wrapper to `/brand/[slug]`

### Reused Components

- `Header.svelte` (all pages)
- `Footer.svelte` (all pages)
- `ProductCard.svelte` (brand detail page)
- `BlogCard.svelte` (news page)
- Existing icons (Search, ArrowUpRightDiagonal)

## Implementation Strategy: Parallel Multi-Agent Orchestration

### Phase 1: Main Agent - Shared Infrastructure (5 min)

**Main agent tasks:**
1. Create `Brand` type in `types.ts`
2. Implement `brands.ts` API module with 3 methods
3. Create `brands.ts` mock fixtures (8-10 brands)
4. Update `client.ts` to export brand methods
5. Verify blog API methods exist and work correctly

**Deliverables:**
- `app/src/lib/server/bitrix24/types.ts` (updated)
- `app/src/lib/server/bitrix24/brands.ts` (new)
- `app/src/lib/server/bitrix24/mock/fixtures/brands.ts` (new)
- `app/src/lib/server/bitrix24/client.ts` (updated exports)

---

### Phase 2: Parallel Subagent Implementation (15 min, 4 agents)

**Agent 1 - Brands Page:**
- Route: `/brands`
- Tasks:
  1. Create `+page.server.ts` with search logic
  2. Create `+page.svelte` with grid layout and search input
  3. Create `BrandCard.svelte` component
  4. Create `BrandCard.stories.svelte`
- Reference: `catalog.html` for grid patterns
- Fidelity target: < 2% diff from `brands.html`

**Agent 2 - Brand Detail Page:**
- Route: `/brand/[slug]`
- Tasks:
  1. Create `+page.server.ts` with brand + products loading
  2. Create `+page.svelte` with hero + product grid
  3. Create `+error.svelte` for 404 handling
  4. Create stories for brand detail layout
- Reuses: `ProductCard.svelte` for product grid
- Reference: `product/[id]` page structure
- Fidelity target: < 2% diff from `selected-brand.html`

**Agent 3 - News Page:**
- Route: `/news`
- Tasks:
  1. Create `+page.server.ts` with pagination logic
  2. Create `+page.svelte` with article grid
  3. Add pagination controls if needed
  4. Create stories if needed
- Reuses: `BlogCard.svelte` from molecules
- Reference: Existing blog section patterns
- Fidelity target: < 2% diff from `news.html`

**Agent 4 - Complectation Page:**
- Route: `/complectation`
- Tasks:
  1. Create `+page.svelte` with all static content
  2. Extract all copy from `complectation.html`
  3. Implement absolute positioning for 1:1 layout
  4. Create story for full page
- Static only: No server data loading
- Reference: `about` page for static content patterns
- Fidelity target: < 2% diff from `complectation.html`

**Agent coordination:**
- Agents 1 & 2 depend on brands API (created in Phase 1)
- Agent 3 depends on blog API (already exists)
- Agent 4 is fully independent (static content)
- No inter-agent dependencies

---

### Phase 3: Main Agent - Quality Gate (5 min)

**Verification steps:**

1. **Type Check:**
   ```bash
   cd app && pnpm run check
   ```
   - Must pass with 0 errors
   - Fix any type issues introduced by subagents

2. **Manual Testing:**
   ```bash
   cd app && pnpm run dev
   ```
   - Visit `/brands` - verify search works
   - Visit `/brand/[any-slug]` - verify products load
   - Visit `/news` - verify articles display
   - Visit `/complectation` - verify static content renders
   - Check 404 handling on `/brand/invalid-slug`

3. **Visual Regression:**
   - Compare screenshots against Figma baselines
   - Threshold: < 2% pixel difference
   - Check responsive behavior (if applicable)

4. **Storybook:**
   ```bash
   pnpm run storybook
   ```
   - Verify BrandCard story renders
   - Check all new component stories

5. **Linter:**
   ```bash
   pnpm run lint
   ```
   - Fix any ESLint errors introduced

**Success Criteria:**
- ✅ TypeScript check passes
- ✅ All 4 routes render correctly in browser
- ✅ Visual diff < 2% from Figma exports
- ✅ Storybook stories work
- ✅ Search functionality works on `/brands`
- ✅ Pagination works on `/news` (if implemented)
- ✅ 404 error pages display correctly
- ✅ No console errors in browser
- ✅ All links navigate correctly

## Technical Specifications

### Svelte 5 Runes Pattern

All components use Svelte 5 Runes:
```svelte
<script lang="ts">
  interface Props {
    brand: Brand;
  }
  let { brand }: Props = $props();
</script>
```

### Absolute Positioning (1:1 Fidelity)

Follow product detail page pattern:
```svelte
<main class="w-[1440px] mx-auto relative">
  <div class="absolute left-[20px] top-[158px]">
    <!-- Content -->
  </div>
</main>
```

### SSR Data Loading

All pages use server-side load functions:
```typescript
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url }) => {
  // Data loading logic
  return { data };
};
```

### Error Handling

404 pages follow standard pattern:
```svelte
<script lang="ts">
  import { page } from '$app/stores';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
</script>

<Header />
<main><!-- Error message --></main>
<Footer />
```

### Typography

Use design tokens from existing pages:
- Titles: `text-7xl font-['Zen_Antique'] leading-[80px]`
- Subtitles: `text-3xl font-['Inter'] text-neutral-300`
- Body: `text-base font-['Inter'] leading-6`

### Colors

Use existing Tailwind classes:
- Primary text: `text-slate-800`
- Secondary text: `text-slate-800/50` or `text-neutral-300`
- Accent: `text-orange-500`
- Background: `bg-white` or `bg-zinc-100`

## Testing Strategy

### Unit Tests

Not required for this phase (focus on integration + visual tests)

### Visual Regression Tests

Create Playwright tests for each page:
```typescript
// tests/visual/brands.spec.ts
test('brands page matches Figma', async ({ page }) => {
  await page.goto('/brands');
  await expect(page).toHaveScreenshot('brands.png', {
    fullPage: true,
    threshold: 0.02
  });
});
```

Baselines from Figma exports:
- `tests/visual/fixtures/figma/desktop/brands.png`
- `tests/visual/fixtures/figma/desktop/selected-brand.png`
- `tests/visual/fixtures/figma/desktop/news.png`
- `tests/visual/fixtures/figma/desktop/complectation.png`

### Storybook Stories

Required stories:
1. `BrandCard.stories.svelte` - Default, with/without logo, hover state
2. Brand detail page layout (optional)
3. News page layout (optional)
4. Complectation page layout (optional)

## Deliverables

### Routes Created
- ✅ `/brands` - Brand directory with search
- ✅ `/brand/[slug]` - Individual brand page with products
- ✅ `/news` - Blog article listing with pagination
- ✅ `/complectation` - Service/portfolio showcase

### New Infrastructure
- ✅ Brand type definition
- ✅ Brand API module with 3 methods
- ✅ Brand mock fixtures (8-10 brands)
- ✅ 1 new component (`BrandCard.svelte`)
- ✅ 4+ Storybook stories
- ✅ 4 visual regression tests

### Code Quality
- ✅ TypeScript strict mode passes
- ✅ ESLint passes
- ✅ Svelte 5 Runes pattern used consistently
- ✅ 1:1 Figma fidelity (< 2% diff)
- ✅ SSR data loading for all dynamic pages
- ✅ Error handling for 404 cases

## Timeline Estimate

- **Phase 1 (Infrastructure):** 5 min
- **Phase 2 (Parallel Implementation):** 15 min (4 agents)
- **Phase 3 (Quality Gate):** 5 min
- **Total:** ~20-25 min

## Success Metrics

- All 4 routes render without errors
- Visual fidelity < 2% diff from Figma
- TypeScript check passes
- Search works on `/brands`
- Product filtering works on `/brand/[slug]`
- Pagination works on `/news` (if > 12 posts)
- 404 pages display correctly
- All Storybook stories render

## Risks & Mitigations

**Risk 1:** Brand data doesn't exist in mock fixtures yet
- **Mitigation:** Main agent creates brands.ts fixtures first (Phase 1)

**Risk 2:** Blog API methods might not exist
- **Mitigation:** Main agent verifies/creates blog.ts methods in Phase 1

**Risk 3:** Agents might conflict on shared components
- **Mitigation:** Each agent has isolated route scope, only BrandCard is new

**Risk 4:** Visual tests might fail due to font rendering differences
- **Mitigation:** Use generous threshold (2%), focus on layout correctness

## Future Enhancements

Not in scope for this implementation:
- Mobile responsive layouts (Figma only has desktop)
- Advanced search filters on `/brands` (category, country, etc.)
- Blog post detail pages (`/news/[slug]`)
- Infinite scroll on `/news` (using pagination for now)
- Real portfolio images for `/complectation` (using placeholders)
- Brand logo uploads (mock fixtures use static paths)

## References

- Product detail page pattern: `.cursor/plans/product_detail_page_dcf780a0.plan.md`
- Catalog page pattern: `docs/plans/2026-03-15-catalog-page-design.md`
- AGENTS.md: Orchestration rules and patterns
- Bitrix24 research: Information Blocks, REST API structure
