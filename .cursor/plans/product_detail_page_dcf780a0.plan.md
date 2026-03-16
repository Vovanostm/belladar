---
name: Product Detail Page
overview: Implement `/product/[id]` page with 1:1 Figma design fidelity, loading data from Bitrix24 API, featuring image gallery, product details, tabs, and related products section.
todos:
  - id: create-route-structure
    content: Create /product/[id] route directory with +page.svelte, +page.server.ts, +error.svelte
    status: completed
  - id: enhance-mock-data
    content: Enhance mock fixtures with gallery images, specs, and colors
    status: in_progress
  - id: extend-types
    content: Extend Product and BitrixProduct types with new fields
    status: pending
  - id: update-transform
    content: Update transformProduct function to map new fields
    status: pending
  - id: implement-data-loading
    content: Implement server-side load function with breadcrumb and related products fallback
    status: pending
  - id: create-product-image
    content: Create ProductImage.svelte component with gallery and thumbnails
    status: pending
  - id: create-product-info
    content: Create ProductInfo.svelte component with brand, name, price, actions
    status: pending
  - id: create-quantity-selector
    content: Create QuantitySelector.svelte component with increment/decrement buttons
    status: pending
  - id: create-product-tabs
    content: Create ProductTabs.svelte component with description, specs, colors, general info
    status: pending
  - id: create-icons
    content: Verify Cart.svelte and Heart.svelte icons exist (already in codebase)
    status: pending
  - id: implement-main-page
    content: Implement main +page.svelte with all sections and absolute positioning from Figma
    status: pending
  - id: implement-error-page
    content: Create +error.svelte for 404 handling
    status: pending
  - id: update-product-card-links
    content: Update ProductCard.svelte to link to /product/[id] instead of /catalog/[id]
    status: pending
  - id: verify-types-and-tests
    content: Run type check, create Storybook stories, add visual regression test
    status: pending
isProject: false
---

# Product Detail Page Implementation

## Key Improvements (Post-Brainstorming)

After design verification, the following improvements were incorporated:

1. **Real Mock Data**: Enhanced fixtures with gallery images, specs, and colors - no hardcoded data in components
2. **Smart Breadcrumb**: Server builds breadcrumb with actual category names, not IDs
3. **Related Products Fallback**: If < 4 products in category, fallback to popular products
4. **Type Safety**: Extended Product and BitrixProduct types with images, specs, colors fields
5. **Reuse Existing Icons**: Cart.svelte and Heart.svelte already exist - no need to create

## Route Structure

Create `/product/[id]` dynamic route following SvelteKit conventions:

```
app/src/routes/product/[id]/
├── +page.svelte           # Main product page
├── +page.server.ts        # SSR data loading from Bitrix24
└── +error.svelte          # 404 if product not found
```

## Data Loading Strategy

Leverage existing Bitrix24 API infrastructure from `[app/src/lib/server/bitrix24/catalog.ts](app/src/lib/server/bitrix24/catalog.ts)`:

**Mock Server**: Set `BITRIX24_MODE=mock` in `.env` for development (default in `.env.template`). System automatically switches between mock fixtures (`[app/src/lib/server/bitrix24/mock/fixtures/](app/src/lib/server/bitrix24/mock/fixtures/)`) and real Bitrix24 API. Mock data includes ~50 products with full specs.

**Server-side load function** (`+page.server.ts`):

```typescript
import { getProductById, getProducts, getCategories } from '$lib/server/bitrix24/catalog';
import { error } from '@sveltejs/kit';

export const load = async ({ params }) => {
  const product = await getProductById(params.id);
  if (!product || !product.active) {
    throw error(404, 'Товар не найден');
  }

  const categories = await getCategories();

  // Build breadcrumb with category name
  const category = categories.find(c => c.id === product.categoryId);
  const breadcrumb = category
    ? `Каталог / ${category.name}`
    : 'Каталог';

  // Related products: same category, fetch 8 to filter out current, show 4
  let relatedProducts = await getProducts({
    categoryId: product.categoryId,
    limit: 8
  }).then(products =>
    products.filter(p => p.id !== product.id).slice(0, 4)
  );

  // Fallback: if < 4, get popular products
  if (relatedProducts.length < 4) {
    const popular = await getProducts({ sort: 'popularity', limit: 4 });
    relatedProducts = popular.filter(p => p.id !== product.id).slice(0, 4);
  }

  return { product, relatedProducts, breadcrumb };
};
```

**Mock Data Enhancement**: Update mock fixtures with real sample data:

```typescript
// app/src/lib/server/bitrix24/mock/fixtures/products.ts
const createProduct = (id: string, overrides: Partial<BitrixProduct>): BitrixProduct => ({
  ID: id,
  NAME: `Кресло Vintage ${id}`,
  PRICE: '50000',
  DETAIL_PICTURE: { ID: '1', SRC: `/images/products/product-${id}.jpg` },
  // NEW: Gallery images
  DETAIL_PICTURES: [
    { ID: '1', SRC: `/images/products/product-${id}-main.jpg` },
    { ID: '2', SRC: `/images/products/product-${id}-alt1.jpg` },
    { ID: '3', SRC: `/images/products/product-${id}-alt2.jpg` }
  ],
  // NEW: Product specifications
  PROPERTY_SPECS: {
    'Ширина': '2400 мм',
    'Глубина': '1100 мм',
    'Высота': '750 мм',
    'Материал': 'Массив дуба'
  },
  // NEW: Available colors
  PROPERTY_COLORS: [
    { name: 'Американский орех', value: '#654321' },
    { name: 'Белый', value: '#ffffff' },
    { name: 'Нубук', value: '#c8a882' },
    { name: 'Латунь', value: '#d4af37' }
  ],
  ...overrides
});
```

**Type Extensions**: Update Product type and BitrixProduct interface:

```typescript
// app/src/lib/server/bitrix24/types.ts
export interface BitrixProduct {
  // ... existing fields
  DETAIL_PICTURES?: Array<{ID: string; SRC: string}>;
  PROPERTY_SPECS?: Record<string, string>;
  PROPERTY_COLORS?: Array<{name: string; value: string}>;
}

// app/src/lib/types/product.ts
export interface Product {
  // ... existing fields
  images?: string[];
  specs?: Record<string, string>;
  colors?: Array<{name: string; value: string}>;
}

// app/src/lib/server/bitrix24/catalog.ts - transformProduct function
function transformProduct(bitrixProduct: BitrixProduct): Product {
  return {
    // ... existing mappings
    images: bitrixProduct.DETAIL_PICTURES?.map(p => p.SRC),
    specs: bitrixProduct.PROPERTY_SPECS,
    colors: bitrixProduct.PROPERTY_COLORS
  };
}
```

## Page Structure from Figma Analysis

Based on `[figma/pages/desktop/catalog-item.html](figma/pages/desktop/catalog-item.html)` (1440×2703px):

### 1. Header (reuse existing)

```svelte
<Header />
```

### 2. Breadcrumb (158px top)

```svelte
<div class="w-[1440px] mx-auto px-5">
  <div class="mt-[158px] text-slate-800/50 text-base">
    Каталог / {categoryName} / {product.name}
  </div>
</div>
```

### 3. Product Hero (200px top)

Left column (20px-710px): **Image Gallery Component**

- Main image: 690×690px with `bg-zinc-100`
- Thumbnail strip (3 images): 174×99px each
- Hover to switch main image

Right column (730px-1420px): **Product Info Component**

- Brand (zinc-900/50, 16px)
- Product name (text-5xl, Zen Antique)
- Price + stock status
- Quantity selector (Frame 1126: remove/add buttons)
- Add to cart button (slate-800 bg, cart icon)
- Favorite button (orange-500 bg, heart icon)

### 4. Description Tabs (425px from left, 200px top)

Vertical accordion sections with dividers:

- **Описание**: Expandable text + "Открыть полностью" link
- **Размеры**: Width/Depth/Height/Material specs
- **Цвета**: Color swatches (4 options with circles)
- **Общие**: Brand, Article, Tags

### 5. Extended Description (1369px top)

Long text block with full product description.

### 6. Sticky Tab Bar (1272px top)

Sticky header with tabs: Описание (active) | Характеристики | Отзывы

### 7. Related Products (1664px top)

- Title: "Похожие товары"
- Grid: 4 product cards using existing `[ProductCard.svelte](app/src/lib/components/ProductCard.svelte)`
- Each card: 335×335px image, price, name, brand, article

### 8. Footer (reuse existing)

```svelte
<Footer />
```

## New Components to Create

### ProductImage.svelte

```svelte
<script lang="ts">
  interface Props {
    images: string[];
    productName: string;
  }
  let { images, productName }: Props = $props();
  let activeIndex = $state(0);
</script>

<div class="flex flex-col gap-[23px]">
  <!-- Main image -->
  <div class="w-[690px] h-[690px] bg-zinc-100 rounded overflow-hidden">
    <img src={images[activeIndex]} alt={productName} class="w-full h-full object-cover" />
  </div>

  <!-- Thumbnails -->
  <div class="flex gap-[10px]">
    {#each images.slice(0, 3) as img, i}
      <button
        onclick={() => activeIndex = i}
        class="w-[174px] h-[99px] overflow-hidden"
        class:ring-2={i === activeIndex}
        class:ring-orange-500={i === activeIndex}
      >
        <img src={img} alt="" class="w-full h-full object-cover" />
      </button>
    {/each}
  </div>
</div>
```

### ProductInfo.svelte

```svelte
<script lang="ts">
  import type { Product } from '$lib/types/product';
  import QuantitySelector from './QuantitySelector.svelte';
  import Cart from './icons/Cart.svelte';
  import Heart from './icons/Heart.svelte';

  interface Props { product: Product; }
  let { product }: Props = $props();
  let quantity = $state(1);
</script>

<div class="flex flex-col gap-6">
  <!-- Brand -->
  <div class="text-zinc-900/50 text-base">{product.brand || 'Belledar'}</div>

  <!-- Name -->
  <h1 class="text-zinc-900 text-5xl font-normal font-['Zen_Antique'] leading-[50px]">
    {product.name}
  </h1>

  <!-- Price + Stock -->
  <div class="flex items-center gap-4">
    <span class="text-zinc-900 text-base">{formatPrice(product.price)}</span>
    {#if product.quantity && product.quantity > 0}
      <span class="text-orange-500 text-base">(В наличии)</span>
    {/if}
  </div>

  <!-- Actions -->
  <div class="flex items-center gap-5">
    <QuantitySelector bind:value={quantity} />
    <button class="px-8 py-4 bg-slate-800 text-white rounded-lg flex items-center gap-2">
      <Cart class="w-4 h-4" />
      В корзину
    </button>
    <button class="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
      <Heart class="w-4 h-4 text-white" />
    </button>
  </div>
</div>
```

### QuantitySelector.svelte

```svelte
<script lang="ts">
  interface Props {
    value: number;
    min?: number;
    max?: number;
  }
  let { value = $bindable(1), min = 1, max = 99 }: Props = $props();
</script>

<div class="inline-flex items-center gap-4 px-4 py-2 border border-slate-300 rounded-lg">
  <button
    onclick={() => value = Math.max(min, value - 1)}
    class="text-slate-800 text-base"
    disabled={value <= min}
  >
    −
  </button>
  <span class="text-slate-800 text-base w-8 text-center">{value}</span>
  <button
    onclick={() => value = Math.min(max, value + 1)}
    class="text-slate-800 text-base"
    disabled={value >= max}
  >
    +
  </button>
</div>
```

### ProductTabs.svelte

```svelte
<script lang="ts">
  interface Props {
    description?: string;
    specs: Record<string, string>;
    colors?: Array<{name: string; value: string}>;
    brand?: string;
    article?: string;
    tags?: string[];
  }
  let { description, specs, colors, brand, article, tags }: Props = $props();
  let expandedDesc = $state(false);
</script>

<div class="flex flex-col gap-5 w-[650px]">
  <!-- Описание -->
  <div class="flex flex-col gap-4 pb-5 border-b">
    <h3 class="text-zinc-900 text-base font-medium">Описание</h3>
    <p class="text-zinc-900/80 text-sm" class:line-clamp-3={!expandedDesc}>
      {description}
    </p>
    {#if description && description.length > 200}
      <button
        onclick={() => expandedDesc = !expandedDesc}
        class="text-orange-500 text-sm underline"
      >
        {expandedDesc ? 'Свернуть' : 'Открыть полностью'}
      </button>
    {/if}
  </div>

  <!-- Размеры -->
  <div class="flex flex-col gap-4 pb-5 border-b">
    <h3 class="text-zinc-900 text-base font-medium">Размеры</h3>
    {#each Object.entries(specs) as [key, value]}
      <div class="flex justify-between">
        <span class="text-zinc-900/60 text-sm">{key}</span>
        <span class="text-zinc-900 text-sm">{value}</span>
      </div>
    {/each}
  </div>

  <!-- Цвета (if available) -->
  {#if colors && colors.length > 0}
    <div class="flex flex-col gap-4 pb-5 border-b">
      <h3 class="text-zinc-900 text-base font-medium">Цвета</h3>
      <div class="flex gap-4">
        {#each colors as color}
          <div class="flex items-center gap-2">
            <div
              class="w-5 h-5 rounded-full"
              style="background-color: {color.value}"
            />
            <span class="text-zinc-900/80 text-xs">{color.name}</span>
          </div>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Общие -->
  <div class="flex flex-col gap-4">
    <h3 class="text-zinc-900 text-base font-medium">Общие</h3>
    {#if brand}
      <div class="flex justify-between">
        <span class="text-zinc-900/60 text-sm">Бренд</span>
        <span class="text-zinc-900 text-sm">{brand}</span>
      </div>
    {/if}
    {#if article}
      <div class="flex justify-between">
        <span class="text-zinc-900/60 text-sm">Артикул</span>
        <span class="text-zinc-900 text-sm">{article}</span>
      </div>
    {/if}
    {#if tags && tags.length > 0}
      <div class="flex justify-between">
        <span class="text-zinc-900/60 text-sm">Метки</span>
        <span class="text-zinc-900 text-sm">{tags.join(', ')}</span>
      </div>
    {/if}
  </div>
</div>
```

### Icon Components

✅ **Cart.svelte** and **Heart.svelte** already exist in `[app/src/lib/components/icons/](app/src/lib/components/icons/)`. Both follow the standard pattern:

```svelte
<script lang="ts">
  let { class: className = '' } = $props();
</script>
<svg class={className} viewBox="0 0 24 24" fill="none">
  <path d="..." fill="currentColor"/>
</svg>
```

No creation needed, just import and use.

## Main Page Component

`[app/src/routes/product/[id]/+page.svelte](app/src/routes/product/[id]/+page.svelte)`:

```svelte
<script lang="ts">
  import type { PageData } from './$types';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
  import ProductImage from '$lib/components/ProductImage.svelte';
  import ProductInfo from '$lib/components/ProductInfo.svelte';
  import ProductTabs from '$lib/components/ProductTabs.svelte';
  import ProductCard from '$lib/components/ProductCard.svelte';

  let { data }: { data: PageData } = $props();

  const defaultSpecs = {
    'Ширина': '—',
    'Глубина': '—',
    'Высота': '—',
    'Материал': '—'
  };
</script>

<svelte:head>
  <title>{data.product.name} - Belledar</title>
  <meta name="description" content={data.product.description || data.product.name} />
</svelte:head>

<Header />

<main class="w-[1440px] mx-auto relative">
  <!-- Breadcrumb -->
  <div class="absolute left-[20px] top-[158px] text-slate-800/50 text-base">
    {data.breadcrumb}
  </div>

  <!-- Product Hero -->
  <div class="absolute left-[20px] top-[200px]">
    <ProductImage
      images={data.product.images || [data.product.image]}
      productName={data.product.name}
    />
  </div>

  <div class="absolute left-[730px] top-[200px]">
    <ProductInfo product={data.product} />
  </div>

  <!-- Tabs -->
  <div class="absolute left-[730px] top-[425px]">
    <ProductTabs
      description={data.product.description}
      specs={data.product.specs || defaultSpecs}
      colors={data.product.colors}
      brand={data.product.brand}
      article={data.product.article}
      tags={data.product.tags}
    />
  </div>

  <!-- Extended Description -->
  {#if data.product.description}
    <div class="absolute left-[20px] top-[1369px] w-[1400px]">
      <p class="text-slate-800 text-base leading-6">
        {data.product.description}
      </p>
    </div>
  {/if}

  <!-- Sticky Tab Bar (future enhancement) -->
  <div class="sticky top-0 bg-white z-10 border-b mt-[1272px]">
    <div class="w-[1440px] mx-auto px-[20px] py-4 flex gap-12">
      <button class="text-orange-500 underline">Описание</button>
      <button class="text-slate-800">Характеристики</button>
      <button class="text-slate-800">Отзывы</button>
    </div>
  </div>

  <!-- Related Products -->
  <div class="absolute left-[20px] top-[1664px]">
    <h2 class="text-slate-800 text-5xl font-normal font-['Zen_Antique'] mb-[86px]">
      Похожие товары
    </h2>
    <div class="flex gap-5">
      {#each data.relatedProducts as product (product.id)}
        <ProductCard {product} />
      {/each}
    </div>
  </div>
</main>

<Footer />
```

## Error Handling

Create `[app/src/routes/product/[id]/+error.svelte](app/src/routes/product/[id]/+error.svelte)`:

```svelte
<script lang="ts">
  import { page } from '$app/stores';
  import Header from '$lib/components/Header.svelte';
  import Footer from '$lib/components/Footer.svelte';
</script>

<Header />

<main class="w-[1440px] mx-auto py-40 text-center">
  <h1 class="text-5xl font-normal font-['Zen_Antique'] mb-6">
    Товар не найден
  </h1>
  <p class="text-slate-800/60 text-lg mb-8">
    К сожалению, товар с ID {$page.params.id} не существует или был удален.
  </p>
  <a
    href="/catalog"
    class="inline-block px-8 py-4 bg-slate-800 text-white rounded-lg"
  >
    Вернуться в каталог
  </a>
</main>

<Footer />
```

## Integration Points

### Update ProductCard links

In `[app/src/lib/components/ProductCard.svelte](app/src/lib/components/ProductCard.svelte)` line 16:

```svelte
<!-- Change from -->
<a href="/catalog/{product.id}">

<!-- To -->
<a href="/product/{product.id}">
```

### Add cart icon to Header

If cart icon doesn't exist in `[Header.svelte](app/src/lib/components/Header.svelte)`, add Cart icon import and usage.

## Visual Testing

After implementation:

1. Create Storybook stories for new components:
  - `ProductImage.stories.ts`
  - `ProductInfo.stories.ts`
  - `ProductTabs.stories.ts`
  - `QuantitySelector.stories.ts`
2. Add visual regression test:

```typescript
// tests/visual/product-page.spec.ts
test('product detail page matches design', async ({ page }) => {
  await page.goto('/product/1');
  await expect(page).toHaveScreenshot('product-detail.png', {
    fullPage: true,
    threshold: 0.05
  });
});
```

1. Compare with Figma baseline:
  - Export screenshot from Figma (1440×2703px)
  - Save to `tests/visual/fixtures/figma/desktop/product-detail.png`
  - Run `pnpm run test:visual` to verify < 2% diff

## Verification Checklist

- Route `/product/[id]` loads product from Bitrix24
- 404 error displays for invalid product IDs
- All components follow Svelte 5 Runes pattern
- TypeScript check passes (`pnpm run check`)
- Visual fidelity < 2% diff from Figma export
- Related products load from same category
- Quantity selector increments/decrements correctly
- Image gallery switches on thumbnail click
- Breadcrumb displays category hierarchy
- All text matches Russian copy from Figma
- Responsive behavior (future: add mobile breakpoints)

