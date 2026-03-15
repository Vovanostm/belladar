# Catalog Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement pixel-perfect `/catalog` page with SSR filtering, matching Figma design 1:1.

**Architecture:** SvelteKit 2 SSR with load functions, Bitrix24 API integration, URL-based filters, Redis caching. Desktop-only (1440px fixed width) for v1.0.

**Tech Stack:** SvelteKit 2, Svelte 5 Runes, TypeScript 5.7, Tailwind v4, Bitrix24 REST API (mock mode)

---

## Task 1: Extend Bitrix24 Types with Filter Properties

**Files:**
- Modify: `app/src/lib/server/bitrix24/types.ts`
- Modify: `app/src/lib/server/bitrix24/mock/fixtures/products.ts`

**Step 1: Add filter properties to BitrixProduct type**

In `app/src/lib/server/bitrix24/types.ts`, update interface:

```typescript
export interface BitrixProduct {
	ID: string;
	NAME: string;
	PRICE: string;
	DETAIL_PICTURE?: {
		ID: string;
		SRC: string;
	};
	SECTION_ID: string;
	ACTIVE: 'Y' | 'N';
	DETAIL_TEXT?: string;
	QUANTITY?: string;
	PROPERTY_BRAND?: string;
	PROPERTY_COLOR?: string;
	PROPERTY_TAGS?: string[];
	SORT?: number;
}
```

**Step 2: Add Product type computed field for article number**

In `app/src/lib/server/bitrix24/types.ts`, update Product interface:

```typescript
export interface Product {
	id: string;
	name: string;
	price: number;
	image: string;
	categoryId: string;
	active: boolean;
	slug: string;
	description?: string;
	quantity?: number;
	brand?: string;
	color?: string;
	tags?: string[];
	article?: string;
}
```

**Step 3: Update mock products with filter data**

In `app/src/lib/server/bitrix24/mock/fixtures/products.ts`, update createProduct:

```typescript
const createProduct = (
	id: string,
	name: string,
	price: string,
	sectionId: string,
	imageId: string,
	brand: string = 'Generic',
	color: string = 'Разноцветный',
	tags: string[] = []
): BitrixProduct => ({
	ID: id,
	NAME: name,
	PRICE: price,
	SECTION_ID: sectionId,
	ACTIVE: 'Y',
	DETAIL_PICTURE: {
		ID: imageId,
		SRC: `/images/products/${imageId}.jpg`
	},
	DETAIL_TEXT: `Описание товара: ${name}. Высокое качество, современный дизайн.`,
	QUANTITY: String(Math.floor(Math.random() * 50) + 1),
	PROPERTY_BRAND: brand,
	PROPERTY_COLOR: color,
	PROPERTY_TAGS: tags,
	SORT: Math.floor(Math.random() * 1000)
});
```

**Step 4: Update first 5 mock products with real data**

```typescript
export const mockProducts: BitrixProduct[] = [
	createProduct('101', 'Современный деревянный стул "Скандинавия"', '15000', '11', 'chair-01', 'IKEA', 'Белый', ['Новинка']),
	createProduct('102', 'Металлический барный стул', '12000', '11', 'chair-02', 'Vittorio Grifoni', 'Черный', ['Хит']),
	createProduct('103', 'Офисное кресло с подлокотниками', '28000', '11', 'chair-03', 'Herman Miller', 'Серый', []),
	createProduct('104', 'Складной стул для пикника', '3500', '11', 'chair-04', 'Generic', 'Зеленый', ['Скидка']),
	createProduct('105', 'Стул из ротанга "Тропики"', '18000', '11', 'chair-05', 'Zara Home', 'Бежевый', ['Новинка']),
	// ... rest with brands: IKEA, Vittorio Grifoni, Herman Miller, Zara Home, Generic
];
```

**Step 5: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass with no errors

**Step 6: Commit**

```bash
git add app/src/lib/server/bitrix24/types.ts app/src/lib/server/bitrix24/mock/fixtures/products.ts
git commit -m "feat(bitrix): add brand, color, tags filter properties to products"
```

---

## Task 2: Update Bitrix Catalog Functions to Support Filtering

**Files:**
- Modify: `app/src/lib/server/bitrix24/catalog.ts`
- Modify: `app/src/lib/server/bitrix24/mock/mock-client.ts`

**Step 1: Update transformProduct to include new fields**

In `app/src/lib/server/bitrix24/catalog.ts`:

```typescript
function transformProduct(bitrixProduct: BitrixProduct): Product {
	return {
		id: bitrixProduct.ID,
		name: bitrixProduct.NAME,
		price: parseFloat(bitrixProduct.PRICE || '0'),
		image: bitrixProduct.DETAIL_PICTURE?.SRC || '/images/placeholder.jpg',
		categoryId: bitrixProduct.SECTION_ID,
		active: bitrixProduct.ACTIVE === 'Y',
		slug: slugify(bitrixProduct.NAME),
		description: bitrixProduct.DETAIL_TEXT,
		quantity: bitrixProduct.QUANTITY ? parseInt(bitrixProduct.QUANTITY) : undefined,
		brand: bitrixProduct.PROPERTY_BRAND,
		color: bitrixProduct.PROPERTY_COLOR,
		tags: bitrixProduct.PROPERTY_TAGS,
		article: `арт.${bitrixProduct.ID}`
	};
}
```

**Step 2: Update getProducts params interface**

In `app/src/lib/server/bitrix24/catalog.ts`:

```typescript
export async function getProducts(params: {
	page?: number;
	limit?: number;
	categoryId?: string | null;
	brand?: string | null;
	color?: string | null;
	tags?: string | null;
	sort?: string;
}): Promise<Product[]> {
	const { page = 1, limit = 50, categoryId, brand, color, tags, sort = 'popularity' } = params;
	const cacheKey = CACHE_KEYS.products.list(page, limit, categoryId || undefined);
	// ... rest unchanged
}
```

**Step 3: Update handleProductList in mock client**

In `app/src/lib/server/bitrix24/mock/mock-client.ts`:

```typescript
function handleProductList(params: Record<string, any>): BitrixApiResponse<any[]> {
	const { filter = {}, start = 0, limit = 50 } = params;

	let filtered = mockProducts.filter((p) => {
		if (filter.ACTIVE && p.ACTIVE !== filter.ACTIVE) return false;
		if (filter.SECTION_ID && p.SECTION_ID !== filter.SECTION_ID) return false;
		if (filter.PROPERTY_BRAND && p.PROPERTY_BRAND !== filter.PROPERTY_BRAND) return false;
		if (filter.PROPERTY_COLOR && p.PROPERTY_COLOR !== filter.PROPERTY_COLOR) return false;
		if (filter.PROPERTY_TAGS && p.PROPERTY_TAGS && !p.PROPERTY_TAGS.includes(filter.PROPERTY_TAGS)) return false;
		return true;
	});

	// Sort
	if (params.sort === 'popularity') {
		filtered.sort((a, b) => (b.SORT || 0) - (a.SORT || 0));
	} else if (params.sort === 'price_asc') {
		filtered.sort((a, b) => parseFloat(a.PRICE) - parseFloat(b.PRICE));
	} else if (params.sort === 'price_desc') {
		filtered.sort((a, b) => parseFloat(b.PRICE) - parseFloat(a.PRICE));
	}

	const paginated = filtered.slice(start, start + limit);

	return { result: paginated };
}
```

**Step 4: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 5: Commit**

```bash
git add app/src/lib/server/bitrix24/catalog.ts app/src/lib/server/bitrix24/mock/mock-client.ts
git commit -m "feat(bitrix): add brand, color, tags filtering to catalog API"
```

---

## Task 3: Create Material Design Icons

**Files:**
- Create: `app/src/lib/components/icons/ArrowDropDown.svelte`
- Create: `app/src/lib/components/icons/Sort.svelte`
- Create: `app/src/lib/components/icons/FilterAlt.svelte`

**Step 1: Create ArrowDropDown icon**

In `app/src/lib/components/icons/ArrowDropDown.svelte`:

```svelte
<script lang="ts">
	let { class: className = '' } = $props();
</script>

<svg class={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path d="M7 10L12 15L17 10H7Z" fill="currentColor" />
</svg>
```

**Step 2: Create Sort icon**

In `app/src/lib/components/icons/Sort.svelte`:

```svelte
<script lang="ts">
	let { class: className = '' } = $props();
</script>

<svg class={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path d="M3 18H9V16H3V18ZM3 6V8H21V6H3ZM3 13H15V11H3V13Z" fill="currentColor" />
</svg>
```

**Step 3: Create FilterAlt icon**

In `app/src/lib/components/icons/FilterAlt.svelte`:

```svelte
<script lang="ts">
	let { class: className = '' } = $props();
</script>

<svg class={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path
		d="M6.99969 6H16.9997L11.9897 12.3L6.99969 6ZM4.24969 5.61C6.26969 8.2 9.99969 13 9.99969 13V19C9.99969 19.55 10.4497 20 10.9997 20H12.9997C13.5497 20 13.9997 19.55 13.9997 19V13C13.9997 13 17.7197 8.2 19.7397 5.61C20.2497 4.95 19.7797 4 18.9497 4H5.03969C4.20969 4 3.73969 4.95 4.24969 5.61Z"
		fill="currentColor"
	/>
</svg>
```

**Step 4: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 5: Commit**

```bash
git add app/src/lib/components/icons/
git commit -m "feat(icons): add ArrowDropDown, Sort, FilterAlt icons for catalog"
```

---

## Task 4: Create ProductCard Component

**Files:**
- Create: `app/src/lib/components/ProductCard.svelte`

**Step 1: Create ProductCard component**

In `app/src/lib/components/ProductCard.svelte`:

```svelte
<script lang="ts">
	import type { Product } from '$lib/server/bitrix24/types';

	interface Props {
		product: Product;
	}

	let { product }: Props = $props();

	const formatPrice = (price: number): string => {
		return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
	};
</script>

<a href="/catalog/{product.id}" class="w-[335px] inline-flex flex-col gap-2.5 group">
	<div class="size-[335px] bg-zinc-100 rounded overflow-hidden">
		<img
			src={product.image}
			alt={product.name}
			class="w-full h-full object-cover group-hover:scale-105 transition-transform"
			loading="lazy"
		/>
	</div>
	<div class="flex flex-col gap-4">
		<div class="text-slate-800 text-base font-semibold font-['Inter'] leading-4">
			{formatPrice(product.price)}
		</div>
		<div class="text-slate-800 text-base font-normal font-['Inter'] leading-4">
			{product.name}
		</div>
		<div class="inline-flex gap-2.5">
			{#if product.brand}
				<span class="text-slate-800 text-xs font-normal font-['Inter'] leading-3">
					{product.brand}
				</span>
			{/if}
			{#if product.article}
				<span class="text-neutral-400 text-xs font-normal font-['Inter'] leading-3">
					{product.article}
				</span>
			{/if}
		</div>
	</div>
</a>
```

**Step 2: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 3: Commit**

```bash
git add app/src/lib/components/ProductCard.svelte
git commit -m "feat(catalog): add ProductCard component with Figma styling"
```

---

## Task 5: Create CategoryTile Component

**Files:**
- Create: `app/src/lib/components/CategoryTile.svelte`

**Step 1: Create CategoryTile component**

In `app/src/lib/components/CategoryTile.svelte`:

```svelte
<script lang="ts">
	import type { Category } from '$lib/server/bitrix24/types';

	interface Props {
		category: Category;
		active?: boolean;
	}

	let { category, active = false }: Props = $props();
</script>

<a
	href="/catalog?category={category.id}"
	class="w-24 inline-flex flex-col items-center gap-1 group"
>
	<div class="w-24 h-24 bg-zinc-100 rounded overflow-hidden">
		<!-- Placeholder for category image -->
		<div class="w-full h-full bg-zinc-100"></div>
	</div>
	<span
		class="text-center text-[10px] font-normal font-['Inter'] leading-[10px] {active
			? 'text-orange-500'
			: 'text-slate-800'} group-hover:text-orange-500 transition-colors"
	>
		{category.name}
	</span>
</a>
```

**Step 2: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 3: Commit**

```bash
git add app/src/lib/components/CategoryTile.svelte
git commit -m "feat(catalog): add CategoryTile component with active state"
```

---

## Task 6: Create Catalog Page Route with Load Function

**Files:**
- Create: `app/src/routes/catalog/+page.server.ts`
- Create: `app/src/routes/catalog/+page.svelte`

**Step 1: Create load function**

In `app/src/routes/catalog/+page.server.ts`:

```typescript
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const load: PageServerLoad = async ({ url }) => {
	try {
		const categoryId = url.searchParams.get('category');
		const brand = url.searchParams.get('brand');
		const color = url.searchParams.get('color');
		const tags = url.searchParams.get('tags');
		const sort = url.searchParams.get('sort') || 'popularity';

		const [products, categories] = await Promise.all([
			catalog.getProducts({
				page: 1,
				limit: 50,
				categoryId,
				brand,
				color,
				tags,
				sort
			}),
			catalog.getCategories()
		]);

		return {
			products,
			categories,
			activeFilters: {
				category: categoryId,
				brand,
				color,
				tags,
				sort
			}
		};
	} catch (err: unknown) {
		const message = err instanceof Error ? err.message : 'Unknown error';
		console.error('Failed to load catalog:', err);
		throw error(500, message);
	}
};
```

**Step 2: Create basic page structure**

In `app/src/routes/catalog/+page.svelte`:

```svelte
<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import CategoryTile from '$lib/components/CategoryTile.svelte';
	import ArrowDropDown from '$lib/components/icons/ArrowDropDown.svelte';
	import Sort from '$lib/components/icons/Sort.svelte';
	import FilterAlt from '$lib/components/icons/FilterAlt.svelte';

	let { data }: { data: PageData } = $props();

	const getCategoryBreadcrumb = (): string => {
		if (!data.activeFilters.category) return 'Каталог';
		const category = data.categories.find((c) => c.id === data.activeFilters.category);
		return category ? `Каталог / ${category.name}` : 'Каталог';
	};
</script>

<Header />

<div class="w-[1440px] mx-auto relative bg-white">
	<!-- Title -->
	<h1
		class="absolute left-[624px] top-[176px] text-slate-800 text-5xl font-normal font-['Zen_Antique'] leading-[50px]"
	>
		Каталог
	</h1>

	<!-- Breadcrumb -->
	<div
		class="absolute left-[20px] top-[238px] text-slate-800/50 text-base font-normal font-['Inter'] leading-4"
	>
		{getCategoryBreadcrumb()}
	</div>

	<!-- Category Carousel -->
	<div class="absolute left-[-27px] top-[281px] inline-flex gap-5 overflow-x-auto">
		{#each data.categories as category (category.id)}
			<CategoryTile {category} active={category.id === data.activeFilters.category} />
		{/each}
	</div>

	<!-- Product Grid (placeholder) -->
	<div class="absolute left-[20px] top-[501px] inline-flex gap-5 flex-wrap">
		{#each data.products.slice(0, 8) as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>
</div>

<Footer />
```

**Step 3: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 4: Start dev server and test**

```bash
cd app && pnpm run dev
```

Open: http://localhost:5674/catalog
Expected: Page loads with title, breadcrumb, categories, and products

**Step 5: Commit**

```bash
git add app/src/routes/catalog/
git commit -m "feat(catalog): add basic catalog page with SSR load function"
```

---

## Task 7: Add Filter Dropdowns Component

**Files:**
- Create: `app/src/lib/components/CatalogFilters.svelte`
- Modify: `app/src/routes/catalog/+page.svelte`

**Step 1: Create CatalogFilters component**

In `app/src/lib/components/CatalogFilters.svelte`:

```svelte
<script lang="ts">
	import ArrowDropDown from '$lib/components/icons/ArrowDropDown.svelte';
	import Sort from '$lib/components/icons/Sort.svelte';
	import FilterAlt from '$lib/components/icons/FilterAlt.svelte';

	interface Props {
		activeCategory?: string | null;
		activeBrand?: string | null;
		activeColor?: string | null;
		activeTags?: string | null;
		activeSort?: string;
	}

	let {
		activeCategory = null,
		activeBrand = null,
		activeColor = null,
		activeTags = null,
		activeSort = 'popularity'
	}: Props = $props();
</script>

<form method="GET" action="/catalog" class="inline-flex gap-5">
	<!-- Brand Filter -->
	<button
		type="button"
		class="px-6 py-4 border-b border-slate-800/20 flex items-center gap-4"
	>
		<span class="text-slate-800 text-base font-normal font-['Inter'] leading-4">Бренд</span>
		<ArrowDropDown class="w-6 h-6 text-[#191E39]" />
	</button>

	<!-- Category Filter -->
	<button
		type="button"
		class="px-6 py-4 border-b border-slate-800/20 flex items-center gap-4"
	>
		<span
			class="text-base font-normal font-['Inter'] leading-4 {activeCategory
				? 'text-orange-600'
				: 'text-slate-800'}"
		>
			{activeCategory ? 'Мебель' : 'Категория'}
		</span>
		<ArrowDropDown class="w-6 h-6 text-[#191E39]" />
	</button>

	<!-- Color Filter -->
	<button
		type="button"
		class="px-6 py-4 border-b border-slate-800/20 flex items-center gap-4"
	>
		<span class="text-slate-800 text-base font-normal font-['Inter'] leading-4">Цвет</span>
		<ArrowDropDown class="w-6 h-6 text-[#191E39]" />
	</button>

	<!-- Tags Filter -->
	<button
		type="button"
		class="px-6 py-4 border-b border-slate-800/20 flex items-center gap-4"
	>
		<span class="text-slate-800 text-base font-normal font-['Inter'] leading-4">Метки</span>
		<ArrowDropDown class="w-6 h-6 text-[#191E39]" />
	</button>

	<!-- Sort Filter -->
	<button
		type="button"
		class="px-6 py-4 border-b border-slate-800/20 flex items-center gap-4"
	>
		<span class="text-slate-800 text-base font-normal font-['Inter'] leading-4">
			По популярности
		</span>
		<Sort class="w-6 h-6 text-[#191E39]" />
	</button>

	<!-- Clear Filters -->
	<a
		href="/catalog"
		class="px-6 py-4 bg-neutral-100 flex items-center gap-4 hover:bg-neutral-200 transition-colors"
	>
		<span class="text-slate-800 text-base font-normal font-['Inter'] leading-4">
			Очистить фильтры
		</span>
		<FilterAlt class="w-6 h-6 text-[#191E39]" />
	</a>
</form>
```

**Step 2: Add filters to catalog page**

In `app/src/routes/catalog/+page.svelte`, add after breadcrumb:

```svelte
<!-- Filters Bar -->
<div class="absolute left-[20px] top-[419px]">
	<CatalogFilters
		activeCategory={data.activeFilters.category}
		activeBrand={data.activeFilters.brand}
		activeColor={data.activeFilters.color}
		activeTags={data.activeFilters.tags}
		activeSort={data.activeFilters.sort}
	/>
</div>
```

**Step 3: Import component at top of page**

```svelte
<script lang="ts">
	// ... existing imports
	import CatalogFilters from '$lib/components/CatalogFilters.svelte';
	// ... rest
</script>
```

**Step 4: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 5: Test in browser**

Open: http://localhost:5674/catalog
Expected: Filters bar appears with all 5 filters + clear button

**Step 6: Commit**

```bash
git add app/src/lib/components/CatalogFilters.svelte app/src/routes/catalog/+page.svelte
git commit -m "feat(catalog): add filter dropdowns bar with clear button"
```

---

## Task 8: Fix Layout and Positioning

**Files:**
- Modify: `app/src/routes/catalog/+page.svelte`

**Step 1: Update page layout to match Figma absolute positioning**

In `app/src/routes/catalog/+page.svelte`, replace content div:

```svelte
<div class="w-[1440px] h-[1941px] mx-auto relative bg-white overflow-hidden">
	<!-- Title (centered at 624px) -->
	<h1
		class="absolute left-[624px] top-[176px] text-slate-800 text-5xl font-normal font-['Zen_Antique'] leading-[50px]"
	>
		Каталог
	</h1>

	<!-- Breadcrumb -->
	<div
		class="absolute left-[20px] top-[238px] text-slate-800/50 text-base font-normal font-['Inter'] leading-4"
	>
		{getCategoryBreadcrumb()}
	</div>

	<!-- Category Carousel (scrollable) -->
	<div class="absolute left-0 top-[281px] w-full overflow-x-auto">
		<div class="inline-flex gap-5 px-[20px]">
			{#each data.categories as category (category.id)}
				<CategoryTile {category} active={category.id === data.activeFilters.category} />
			{/each}
		</div>
	</div>

	<!-- Filters Bar -->
	<div class="absolute left-[20px] top-[419px]">
		<CatalogFilters
			activeCategory={data.activeFilters.category}
			activeBrand={data.activeFilters.brand}
			activeColor={data.activeFilters.color}
			activeTags={data.activeFilters.tags}
			activeSort={data.activeFilters.sort}
		/>
	</div>

	<!-- Product Grid Row 1 -->
	<div class="absolute left-[20px] top-[501px] inline-flex gap-5">
		{#each data.products.slice(0, 4) as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>

	<!-- Product Grid Row 2 -->
	<div class="absolute left-[20px] top-[970px] inline-flex gap-5">
		{#each data.products.slice(4, 8) as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>
</div>
```

**Step 2: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 3: Test in browser**

Open: http://localhost:5674/catalog
Expected: All elements positioned exactly as Figma (title centered, products in 2 rows)

**Step 4: Commit**

```bash
git add app/src/routes/catalog/+page.svelte
git commit -m "fix(catalog): match Figma absolute positioning for all elements"
```

---

## Task 9: Add Category Filter URL Navigation

**Files:**
- Modify: `app/src/routes/catalog/+page.svelte`

**Step 1: Update breadcrumb to show actual category name**

In `app/src/routes/catalog/+page.svelte`, update getCategoryBreadcrumb:

```typescript
const getCategoryBreadcrumb = (): string => {
	if (!data.activeFilters.category) return 'Каталог';
	const category = data.categories.find((c) => c.id === data.activeFilters.category);
	if (!category) return 'Каталог';
	
	// Find parent category
	const parent = category.parentId
		? data.categories.find((c) => c.id === category.parentId)
		: null;
	
	if (parent) {
		return `Каталог / ${parent.name} / ${category.name}`;
	}
	return `Каталог / ${category.name}`;
};
```

**Step 2: Test category filter**

```bash
cd app && pnpm run dev
```

Open: http://localhost:5674/catalog?category=11
Expected: Breadcrumb shows "Каталог / Мебель / Стулья", only chairs displayed

**Step 3: Test clear filters**

Click "Очистить фильтры" button
Expected: URL becomes /catalog, all products shown

**Step 4: Commit**

```bash
git add app/src/routes/catalog/+page.svelte
git commit -m "feat(catalog): implement category breadcrumb with parent hierarchy"
```

---

## Task 10: Add Meta Tags and SEO

**Files:**
- Modify: `app/src/routes/catalog/+page.svelte`

**Step 1: Add svelte:head block with meta tags**

In `app/src/routes/catalog/+page.svelte`, add at top after script:

```svelte
<svelte:head>
	<title>Каталог - Belledar</title>
	<meta name="description" content="Каталог товаров Belledar - мебель, декор, освещение" />
</svelte:head>
```

**Step 2: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass

**Step 3: Test SEO**

View page source: http://localhost:5674/catalog
Expected: `<title>Каталог - Belledar</title>` in HTML

**Step 4: Commit**

```bash
git add app/src/routes/catalog/+page.svelte
git commit -m "feat(catalog): add SEO meta tags"
```

---

## Task 11: Add Placeholder Images for Categories

**Files:**
- Modify: `app/src/lib/components/CategoryTile.svelte`

**Step 1: Add category image placeholder logic**

In `app/src/lib/components/CategoryTile.svelte`, update image div:

```svelte
<div class="w-24 h-24 bg-zinc-100 rounded overflow-hidden flex items-center justify-center">
	<span class="text-zinc-400 text-xs font-['Inter']">
		{category.name.charAt(0)}
	</span>
</div>
```

**Step 2: Test in browser**

Open: http://localhost:5674/catalog
Expected: Category tiles show first letter of category name

**Step 3: Commit**

```bash
git add app/src/lib/components/CategoryTile.svelte
git commit -m "feat(catalog): add category tile placeholder with first letter"
```

---

## Task 12: Final Visual Polish and Testing

**Files:**
- Modify: `app/src/routes/catalog/+page.svelte`

**Step 1: Add horizontal scroll styling for categories**

In `app/src/routes/catalog/+page.svelte`, update category carousel div:

```svelte
<div class="absolute left-0 top-[281px] w-full overflow-x-auto scrollbar-hide">
	<div class="inline-flex gap-5 px-[20px]">
		{#each data.categories as category (category.id)}
			<CategoryTile {category} active={category.id === data.activeFilters.category} />
		{/each}
	</div>
</div>
```

**Step 2: Add scrollbar-hide utility to app.css**

In `app/src/app.css`, add at bottom:

```css
@layer utilities {
	.scrollbar-hide::-webkit-scrollbar {
		display: none;
	}
	.scrollbar-hide {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
}
```

**Step 3: Run full test checklist**

Manual testing:
- [ ] Page loads at http://localhost:5674/catalog
- [ ] Title "Каталог" centered correctly
- [ ] Breadcrumb shows "Каталог" initially
- [ ] 13 category tiles visible in carousel
- [ ] Can scroll category carousel horizontally
- [ ] 5 filter dropdowns + clear button present
- [ ] 8 products displayed in 2 rows of 4
- [ ] Clicking category tile filters products
- [ ] Breadcrumb updates when category selected
- [ ] Clear filters resets to /catalog
- [ ] All spacing matches Figma (use browser dev tools)

**Step 4: Run type check**

```bash
cd app && pnpm run check
```

Expected: Pass with 0 errors

**Step 5: Final commit**

```bash
git add app/src/routes/catalog/+page.svelte app/src/app.css
git commit -m "feat(catalog): add category carousel scrolling and final polish"
```

---

## Task 13: Update Remaining Mock Products with Brands

**Files:**
- Modify: `app/src/lib/server/bitrix24/mock/fixtures/products.ts`

**Step 1: Update all remaining products with brand data**

Update mockProducts array with brands for all items:

```typescript
export const mockProducts: BitrixProduct[] = [
	// Chairs (15 items) - already done in Task 1
	
	// Tables (12 items)
	createProduct('201', 'Обеденный стол из дуба', '45000', '12', 'table-01', 'IKEA', 'Коричневый', ['Новинка']),
	createProduct('202', 'Журнальный столик стеклянный', '18000', '12', 'table-02', 'Zara Home', 'Прозрачный', []),
	// ... continue for all tables
	
	// Sofas, Cabinets, Beds, Pillows, Blankets, Vases, Chandeliers, Floor Lamps
	// Add brands: IKEA, Vittorio Grifoni, Herman Miller, Zara Home, H&M Home, Generic
];
```

**Step 2: Test filter by brand**

```bash
cd app && pnpm run dev
```

Open: http://localhost:5674/catalog
Change URL manually: http://localhost:5674/catalog?brand=IKEA
Expected: Only IKEA products displayed

**Step 3: Commit**

```bash
git add app/src/lib/server/bitrix24/mock/fixtures/products.ts
git commit -m "feat(bitrix): add brand data to all mock products"
```

---

## Success Criteria Verification

After completing all tasks, verify:

**Functional**:
- [ ] `/catalog` loads with all products
- [ ] `/catalog?category=11` filters by category
- [ ] Breadcrumb updates based on filter
- [ ] Category carousel highlights active
- [ ] Clear filters button works

**Visual (Pixel-Perfect)**:
- [ ] Title centered at 624px from left
- [ ] Category tiles 96×96px
- [ ] Product cards 335×335px
- [ ] Filters use #ea580c orange
- [ ] All gaps match: gap-5 (20px), gap-4 (16px), gap-2.5 (10px)

**Performance**:
- [ ] Page loads < 1s
- [ ] Type check passes: `pnpm run check`

**SEO**:
- [ ] Meta title present in <head>
- [ ] Products visible in HTML source

---

## Notes for Real Bitrix24 Integration

When switching from mock to production:

1. **Verify Custom Property Names**: Bitrix24 may use `PROPERTY_BRAND_VALUE` instead of `PROPERTY_BRAND`
2. **Add Pagination**: Current implementation loads all products (max 50)
3. **Test Filter Performance**: Real API may be slower, add loading states
4. **Image Optimization**: Compress product images (currently using placeholders)
5. **Error Handling**: Add user-friendly error messages for API failures

---

## Future Enhancements (Out of Scope)

- Functional filter dropdowns (currently display-only buttons)
- Mobile responsive design
- Product pagination/infinite scroll
- Search integration
- Favorite/compare functionality
