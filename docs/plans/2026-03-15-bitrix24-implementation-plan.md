# Bitrix24 Integration Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Implement Bitrix24 REST API integration with Redis caching for product catalog and order management.

**Architecture:** SvelteKit SSR app using `@bitrix24/b24jssdk` for API calls, Redis for 15-30min caching, real-time webhooks for cache invalidation. No PostgreSQL database - all data fetched from Bitrix24 API.

**Tech Stack:** SvelteKit 2.x, @bitrix24/b24jssdk, ioredis, TypeScript 5.7, Vitest (unit tests), Playwright (integration tests)

---

## Prerequisites

Before starting:
- [x] Design doc written and committed (docs/plans/2026-03-15-bitrix24-simplified-integration-design.md)
- [ ] Bitrix24 account with admin access
- [ ] Redis instance (Upstash free tier recommended)
- [ ] Environment variables configured (.env from .env.template)

---

## Task 1: Install Dependencies

**Files:**
- Modify: `app/package.json`
- Create: `app/pnpm-lock.yaml` (auto-generated)

**Step 1: Add Bitrix24 SDK and Redis client**

```bash
cd app
pnpm add @bitrix24/b24jssdk ioredis
pnpm add -D @types/ioredis
```

Expected output:
```
✓ Installed @bitrix24/b24jssdk 1.x.x
✓ Installed ioredis 5.4.1
```

**Step 2: Verify installation**

Run: `pnpm list @bitrix24/b24jssdk ioredis`

Expected output:
```
@bitrix24/b24jssdk 1.x.x
ioredis 5.4.1
```

**Step 3: Commit dependencies**

```bash
git add package.json pnpm-lock.yaml
git commit -m "chore: add Bitrix24 SDK and Redis dependencies"
```

---

## Task 2: Setup Redis Cache Client

**Files:**
- Create: `app/src/lib/server/cache/redis.ts`
- Create: `app/src/lib/server/cache/keys.ts`

**Step 1: Write Redis client test**

Create: `app/src/lib/server/cache/redis.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getCached, invalidate } from './redis';

vi.mock('ioredis');

describe('Redis cache', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns cached value if available', async () => {
    const mockGet = vi.fn().mockResolvedValue(JSON.stringify({ id: 1 }));
    vi.mocked(redis.get) = mockGet;

    const result = await getCached('test:key', async () => ({ id: 2 }));

    expect(result).toEqual({ id: 1 });
    expect(mockGet).toHaveBeenCalledWith('test:key');
  });

  it('fetches and caches on miss', async () => {
    const mockGet = vi.fn().mockResolvedValue(null);
    const mockSetex = vi.fn().mockResolvedValue('OK');
    vi.mocked(redis.get) = mockGet;
    vi.mocked(redis.setex) = mockSetex;

    const fetcher = vi.fn().mockResolvedValue({ id: 2 });
    const result = await getCached('test:key', fetcher, 900);

    expect(result).toEqual({ id: 2 });
    expect(fetcher).toHaveBeenCalled();
    expect(mockSetex).toHaveBeenCalledWith('test:key', 900, JSON.stringify({ id: 2 }));
  });

  it('falls back to fetcher if Redis unavailable', async () => {
    const mockGet = vi.fn().mockRejectedValue(new Error('Redis down'));
    vi.mocked(redis.get) = mockGet;

    const fetcher = vi.fn().mockResolvedValue({ id: 3 });
    const result = await getCached('test:key', fetcher);

    expect(result).toEqual({ id: 3 });
  });
});
```

**Step 2: Run test to verify it fails**

Run: `cd app && pnpm test redis.test.ts`

Expected: FAIL with "Cannot find module './redis'"

**Step 3: Implement Redis client**

Create: `app/src/lib/server/cache/redis.ts`

```typescript
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: 3,
  retryStrategy(times) {
    const delay = Math.min(times * 50, 2000);
    return delay;
  }
});

redis.on('error', (err) => {
  console.error('Redis error:', err.message);
});

export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 900
): Promise<T> {
  try {
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached) as T;
    }
  } catch (error) {
    console.error(`Redis GET error for key ${key}:`, error);
  }

  const data = await fetcher();

  try {
    await redis.setex(key, ttlSeconds, JSON.stringify(data));
  } catch (error) {
    console.error(`Redis SET error for key ${key}:`, error);
  }

  return data;
}

export async function invalidate(pattern: string): Promise<void> {
  try {
    if (pattern.endsWith('*')) {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
        console.log(`Deleted ${keys.length} keys matching ${pattern}`);
      }
    } else {
      await redis.del(pattern);
      console.log(`Deleted key: ${pattern}`);
    }
  } catch (error) {
    console.error(`Redis invalidation error for ${pattern}:`, error);
  }
}

export { redis };
```

Create: `app/src/lib/server/cache/keys.ts`

```typescript
export const CACHE_KEYS = {
  products: {
    list: (page: number, categoryId?: string) =>
      `products:list:page:${page}:category:${categoryId || 'all'}`,
    detail: (id: string) => `product:${id}`,
    allLists: () => 'products:*'
  },
  categories: {
    tree: () => 'categories:tree',
    all: () => 'categories:*'
  }
} as const;

export const CACHE_TTL = {
  PRODUCTS_LIST: 900, // 15 minutes
  PRODUCT_DETAIL: 1800, // 30 minutes
  CATEGORIES: 3600 // 60 minutes
} as const;
```

**Step 4: Run tests**

Run: `cd app && pnpm test redis.test.ts`

Expected: PASS (all tests green)

**Step 5: Commit**

```bash
git add src/lib/server/cache/
git commit -m "feat: add Redis cache client with fallback"
```

---

## Task 3: Setup Bitrix24 SDK Client

**Files:**
- Create: `app/src/lib/server/bitrix24/client.ts`
- Create: `app/src/lib/server/bitrix24/types.ts`

**Step 1: Write client test**

Create: `app/src/lib/server/bitrix24/client.test.ts`

```typescript
import { describe, it, expect, vi } from 'vitest';
import { callWithRetry } from './client';

vi.mock('@bitrix24/b24jssdk');

describe('Bitrix24 client', () => {
  it('returns result on successful call', async () => {
    const mockCall = vi.fn().mockResolvedValue({ result: [{ id: 1 }] });
    
    const result = await callWithRetry(mockCall, 'catalog.product.list', {});
    
    expect(result).toEqual({ result: [{ id: 1 }] });
  });

  it('retries on 429 rate limit', async () => {
    const mockCall = vi.fn()
      .mockRejectedValueOnce({ status: 429 })
      .mockResolvedValue({ result: [] });
    
    const result = await callWithRetry(mockCall, 'catalog.product.list', {});
    
    expect(mockCall).toHaveBeenCalledTimes(2);
    expect(result).toEqual({ result: [] });
  });

  it('throws after max retries', async () => {
    const mockCall = vi.fn().mockRejectedValue({ status: 429 });
    
    await expect(callWithRetry(mockCall, 'test', {})).rejects.toThrow('Max retries exceeded');
  });
});
```

**Step 2: Run test**

Run: `pnpm test client.test.ts`

Expected: FAIL with "Cannot find module './client'"

**Step 3: Implement Bitrix24 client**

Create: `app/src/lib/server/bitrix24/client.ts`

```typescript
import { B24 } from '@bitrix24/b24jssdk';

const sdk = B24.init({
  webhookUrl: process.env.BITRIX24_WEBHOOK_URL!
});

const RATE_LIMIT_MS = parseInt(process.env.BITRIX24_RATE_LIMIT_MS || '500', 10);
let lastCallTime = 0;

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function rateLimitedCall<T>(fn: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const timeSinceLastCall = now - lastCallTime;
  
  if (timeSinceLastCall < RATE_LIMIT_MS) {
    await sleep(RATE_LIMIT_MS - timeSinceLastCall);
  }
  
  lastCallTime = Date.now();
  return fn();
}

export async function callWithRetry<T>(
  sdkFn: (method: string, params: object) => Promise<T>,
  method: string,
  params: object,
  attempts = 0
): Promise<T> {
  try {
    return await rateLimitedCall(() => sdkFn(method, params));
  } catch (error: any) {
    if (error.status === 429 && attempts < 3) {
      const delay = Math.min(1000 * 2 ** attempts, 10000);
      console.warn(`Rate limit hit, retrying in ${delay}ms...`);
      await sleep(delay);
      return callWithRetry(sdkFn, method, params, attempts + 1);
    } else if (error.status >= 500 && attempts === 0) {
      console.warn('Bitrix24 server error, retrying once...');
      await sleep(1000);
      return callWithRetry(sdkFn, method, params, attempts + 1);
    } else {
      throw new Error(`Bitrix24 API error: ${error.message || error}`);
    }
  }
}

export async function callMethod(method: string, params: object = {}) {
  return callWithRetry(sdk.callMethod.bind(sdk), method, params);
}

export { sdk };
```

Create: `app/src/lib/server/bitrix24/types.ts`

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
}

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
}

export interface BitrixSection {
  ID: string;
  NAME: string;
  IBLOCK_SECTION_ID: string | null;
  ACTIVE: 'Y' | 'N';
}

export interface Category {
  id: string;
  name: string;
  parentId: string | null;
  slug: string;
  active: boolean;
}
```

**Step 4: Run tests**

Run: `pnpm test client.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/lib/server/bitrix24/
git commit -m "feat: add Bitrix24 SDK client with rate limiting"
```

---

## Task 4: Implement Product Catalog Service

**Files:**
- Create: `app/src/lib/server/bitrix24/catalog.ts`
- Create: `app/src/lib/server/bitrix24/catalog.test.ts`

**Step 1: Write catalog service test**

Create: `app/src/lib/server/bitrix24/catalog.test.ts`

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getProducts, getProductById, getCategories } from './catalog';
import * as cache from '../cache/redis';
import * as client from './client';

vi.mock('../cache/redis');
vi.mock('./client');

describe('Catalog service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getProducts', () => {
    it('returns cached products if available', async () => {
      vi.mocked(cache.getCached).mockResolvedValue([
        { id: '1', name: 'Chair', price: 299, image: '/test.jpg', categoryId: '10', active: true, slug: 'chair' }
      ]);

      const products = await getProducts({ page: 1 });

      expect(products).toHaveLength(1);
      expect(products[0].name).toBe('Chair');
    });

    it('fetches from Bitrix24 on cache miss', async () => {
      vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
      vi.mocked(client.callMethod).mockResolvedValue({
        result: [
          { ID: '1', NAME: 'Chair', PRICE: '299.99', SECTION_ID: '10', ACTIVE: 'Y' }
        ]
      });

      const products = await getProducts({ page: 1 });

      expect(client.callMethod).toHaveBeenCalledWith('catalog.product.list', expect.any(Object));
      expect(products[0].price).toBe(299.99);
    });
  });

  describe('getCategories', () => {
    it('returns cached categories if available', async () => {
      vi.mocked(cache.getCached).mockResolvedValue([
        { id: '1', name: 'Furniture', parentId: null, slug: 'furniture', active: true }
      ]);

      const categories = await getCategories();

      expect(categories).toHaveLength(1);
      expect(categories[0].name).toBe('Furniture');
    });
  });
});
```

**Step 2: Run test**

Run: `pnpm test catalog.test.ts`

Expected: FAIL with "Cannot find module './catalog'"

**Step 3: Implement catalog service**

Create: `app/src/lib/server/bitrix24/catalog.ts`

```typescript
import { callMethod } from './client';
import { getCached } from '../cache/redis';
import { CACHE_KEYS, CACHE_TTL } from '../cache/keys';
import type { Product, Category, BitrixProduct, BitrixSection } from './types';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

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
    quantity: bitrixProduct.QUANTITY ? parseInt(bitrixProduct.QUANTITY) : undefined
  };
}

function transformCategory(bitrixSection: BitrixSection): Category {
  return {
    id: bitrixSection.ID,
    name: bitrixSection.NAME,
    parentId: bitrixSection.IBLOCK_SECTION_ID,
    slug: slugify(bitrixSection.NAME),
    active: bitrixSection.ACTIVE === 'Y'
  };
}

export async function getProducts(params: {
  page?: number;
  limit?: number;
  categoryId?: string | null;
}): Promise<Product[]> {
  const { page = 1, limit = 50, categoryId } = params;
  const cacheKey = CACHE_KEYS.products.list(page, categoryId || undefined);

  return getCached(
    cacheKey,
    async () => {
      const start = (page - 1) * limit;
      const filter: any = { ACTIVE: 'Y' };
      if (categoryId) {
        filter.SECTION_ID = categoryId;
      }

      const response = await callMethod('catalog.product.list', {
        select: ['ID', 'NAME', 'PRICE', 'DETAIL_PICTURE', 'SECTION_ID', 'ACTIVE', 'QUANTITY'],
        filter,
        start,
        limit
      });

      return response.result.map(transformProduct);
    },
    CACHE_TTL.PRODUCTS_LIST
  );
}

export async function getProductById(id: string): Promise<Product> {
  const cacheKey = CACHE_KEYS.products.detail(id);

  return getCached(
    cacheKey,
    async () => {
      const response = await callMethod('catalog.product.get', { id });
      return transformProduct(response.result);
    },
    CACHE_TTL.PRODUCT_DETAIL
  );
}

export async function getCategories(): Promise<Category[]> {
  const cacheKey = CACHE_KEYS.categories.tree();

  return getCached(
    cacheKey,
    async () => {
      const response = await callMethod('catalog.section.list', {
        select: ['ID', 'NAME', 'IBLOCK_SECTION_ID', 'ACTIVE'],
        filter: { ACTIVE: 'Y' }
      });

      return response.result.map(transformCategory);
    },
    CACHE_TTL.CATEGORIES
  );
}
```

**Step 4: Run tests**

Run: `pnpm test catalog.test.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/lib/server/bitrix24/catalog.ts src/lib/server/bitrix24/catalog.test.ts
git commit -m "feat: add product catalog service with caching"
```

---

## Task 5: Create API Endpoints

**Files:**
- Create: `app/src/routes/api/bitrix/products/+server.ts`
- Create: `app/src/routes/api/bitrix/product/[id]/+server.ts`
- Create: `app/src/routes/api/bitrix/categories/+server.ts`

**Step 1: Write endpoint tests**

Create: `app/tests/integration/api.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Bitrix24 API endpoints', () => {
  test('GET /api/bitrix/products returns product list', async ({ request }) => {
    const response = await request.get('/api/bitrix/products');
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(Array.isArray(data.products)).toBe(true);
  });

  test('GET /api/bitrix/categories returns category tree', async ({ request }) => {
    const response = await request.get('/api/bitrix/categories');
    
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(Array.isArray(data.categories)).toBe(true);
  });
});
```

**Step 2: Run test**

Run: `pnpm run test:integration api.spec.ts`

Expected: FAIL with 404 (endpoints don't exist)

**Step 3: Implement products endpoint**

Create: `app/src/routes/api/bitrix/products/+server.ts`

```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const GET: RequestHandler = async ({ url }) => {
  try {
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const limit = parseInt(url.searchParams.get('limit') || '50', 10);
    const categoryId = url.searchParams.get('categoryId');

    const products = await catalog.getProducts({
      page,
      limit,
      categoryId: categoryId || null
    });

    return json({ products });
  } catch (error: any) {
    console.error('Failed to fetch products:', error);
    return json({ error: error.message }, { status: 500 });
  }
};
```

Create: `app/src/routes/api/bitrix/product/[id]/+server.ts`

```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const GET: RequestHandler = async ({ params }) => {
  try {
    const product = await catalog.getProductById(params.id);
    return json({ product });
  } catch (error: any) {
    console.error(`Failed to fetch product ${params.id}:`, error);
    return json({ error: error.message }, { status: 500 });
  }
};
```

Create: `app/src/routes/api/bitrix/categories/+server.ts`

```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const GET: RequestHandler = async () => {
  try {
    const categories = await catalog.getCategories();
    return json({ categories });
  } catch (error: any) {
    console.error('Failed to fetch categories:', error);
    return json({ error: error.message }, { status: 500 });
  }
};
```

**Step 4: Run integration tests**

Run: `pnpm run test:integration api.spec.ts`

Expected: PASS (all endpoints return 200)

**Step 5: Commit**

```bash
git add src/routes/api/bitrix/
git commit -m "feat: add Bitrix24 API proxy endpoints"
```

---

## Task 6: Implement Webhook Handler

**Files:**
- Create: `app/src/routes/api/webhooks/bitrix/+server.ts`
- Create: `app/tests/integration/webhooks.spec.ts`

**Step 1: Write webhook test**

Create: `app/tests/integration/webhooks.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Bitrix24 webhooks', () => {
  test('POST /api/webhooks/bitrix invalidates cache', async ({ request }) => {
    // Load products (cache them)
    await request.get('/api/bitrix/products');

    // Trigger webhook
    const response = await request.post('/api/webhooks/bitrix', {
      headers: {
        'X-Webhook-Secret': process.env.BITRIX24_WEBHOOK_SECRET!
      },
      data: {
        event: 'CATALOG.PRODUCT.UPDATE',
        data: { ID: '123' },
        timestamp: new Date().toISOString()
      }
    });

    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.success).toBe(true);
  });

  test('rejects unauthorized webhooks', async ({ request }) => {
    const response = await request.post('/api/webhooks/bitrix', {
      headers: {
        'X-Webhook-Secret': 'wrong_secret'
      },
      data: {
        event: 'CATALOG.PRODUCT.UPDATE',
        data: { ID: '123' }
      }
    });

    expect(response.status()).toBe(401);
  });
});
```

**Step 2: Run test**

Run: `pnpm run test:integration webhooks.spec.ts`

Expected: FAIL with 404 (endpoint doesn't exist)

**Step 3: Implement webhook handler**

Create: `app/src/routes/api/webhooks/bitrix/+server.ts`

```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as cache from '$lib/server/cache/redis';
import { CACHE_KEYS } from '$lib/server/cache/keys';

interface WebhookEvent {
  event: string;
  data: {
    ID?: string;
    [key: string]: any;
  };
  timestamp: string;
}

export const POST: RequestHandler = async ({ request }) => {
  // Verify webhook secret
  const secret = request.headers.get('X-Webhook-Secret');
  if (secret !== process.env.BITRIX24_WEBHOOK_SECRET) {
    console.error('Invalid webhook secret');
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Parse webhook payload
  const event: WebhookEvent = await request.json();
  console.log('Webhook received:', event);

  try {
    await handleWebhookEvent(event);
    return json({ success: true });
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    return json({ error: 'Internal error' }, { status: 500 });
  }
};

async function handleWebhookEvent(event: WebhookEvent) {
  const { event: eventType, data } = event;

  // Product events
  if (eventType.startsWith('CATALOG.PRODUCT')) {
    await cache.invalidate(CACHE_KEYS.products.allLists());
    if (data.ID) {
      await cache.invalidate(CACHE_KEYS.products.detail(data.ID));
    }
    console.log(`Cache invalidated for product ${data.ID || 'all'}`);
  }

  // Category events
  if (eventType.startsWith('CATALOG.SECTION')) {
    await cache.invalidate(CACHE_KEYS.categories.all());
    console.log('Cache invalidated for categories');
  }
}
```

**Step 4: Run tests**

Run: `pnpm run test:integration webhooks.spec.ts`

Expected: PASS

**Step 5: Commit**

```bash
git add src/routes/api/webhooks/
git commit -m "feat: add webhook handler for cache invalidation"
```

---

## Task 7: Update Product Page Load Function

**Files:**
- Modify: `app/src/routes/products/+page.server.ts` (create if doesn't exist)
- Modify: `app/src/routes/products/+page.svelte`

**Step 1: Create products page load function**

Create: `app/src/routes/products/+page.server.ts`

```typescript
import * as catalog from '$lib/server/bitrix24/catalog';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  const page = parseInt(url.searchParams.get('page') || '1', 10);
  const categoryId = url.searchParams.get('category');

  const [products, categories] = await Promise.all([
    catalog.getProducts({ page, categoryId: categoryId || null }),
    catalog.getCategories()
  ]);

  return {
    products,
    categories,
    currentPage: page,
    currentCategory: categoryId || null
  };
};
```

**Step 2: Update products page component**

Create: `app/src/routes/products/+page.svelte`

```svelte
<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();
</script>

<div class="container mx-auto px-4 py-8">
  <h1 class="text-4xl font-bold mb-8">Products</h1>

  {#if data.products.length === 0}
    <p class="text-gray-500">No products found.</p>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {#each data.products as product (product.id)}
        <article class="border rounded-lg p-4">
          <img 
            src={product.image} 
            alt={product.name} 
            class="w-full aspect-square object-cover rounded"
          />
          <h3 class="text-lg font-medium mt-2">{product.name}</h3>
          <p class="text-accent font-bold mt-1">${product.price.toFixed(2)}</p>
          <a 
            href="/product/{product.slug}" 
            class="block mt-4 text-center bg-accent text-white py-2 rounded hover:bg-accent/90"
          >
            View Details
          </a>
        </article>
      {/each}
    </div>
  {/if}
</div>
```

**Step 3: Test in browser**

Run: `pnpm run dev`

Navigate to: http://localhost:5674/products

Expected: Products load from Bitrix24 (may take 2-3s on first load)

**Step 4: Commit**

```bash
git add src/routes/products/
git commit -m "feat: add products page with Bitrix24 integration"
```

---

## Task 8: Add Order Creation Service

**Files:**
- Create: `app/src/lib/server/bitrix24/orders.ts`
- Create: `app/src/lib/server/bitrix24/orders.test.ts`
- Create: `app/src/routes/api/checkout/+server.ts`

**Step 1: Write order service test**

Create: `app/src/lib/server/bitrix24/orders.test.ts`

```typescript
import { describe, it, expect, vi } from 'vitest';
import { createOrder } from './orders';
import * as client from './client';

vi.mock('./client');

describe('Orders service', () => {
  it('creates order in Bitrix24', async () => {
    vi.mocked(client.callMethod).mockResolvedValue({
      result: {
        order: {
          ID: '789',
          STATUS_ID: 'N',
          DATE_INSERT: '2026-03-15T10:30:00'
        }
      }
    });

    const order = await createOrder({
      items: [{ productId: '123', quantity: 2, price: 299.99 }],
      address: '123 Main St',
      phone: '+1234567890',
      email: 'test@example.com'
    });

    expect(order.id).toBe('789');
    expect(client.callMethod).toHaveBeenCalledWith('sale.order.add', expect.any(Object));
  });
});
```

**Step 2: Run test**

Run: `pnpm test orders.test.ts`

Expected: FAIL

**Step 3: Implement orders service**

Create: `app/src/lib/server/bitrix24/orders.ts`

```typescript
import { callMethod } from './client';

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface CreateOrderParams {
  items: OrderItem[];
  address: string;
  phone: string;
  email?: string;
}

export async function createOrder(params: CreateOrderParams) {
  const { items, address, phone, email } = params;

  const response = await callMethod('sale.order.add', {
    LID: 's1',
    PERSON_TYPE_ID: 1,
    USER_ID: null, // Guest order
    BASKET_ITEMS: items.map(item => ({
      PRODUCT_ID: item.productId,
      QUANTITY: item.quantity,
      PRICE: item.price,
      CURRENCY: 'USD'
    })),
    PROPERTIES: {
      ADDRESS: address,
      PHONE: phone,
      EMAIL: email || ''
    }
  });

  return {
    id: response.result.order.ID,
    statusId: response.result.order.STATUS_ID,
    dateInsert: response.result.order.DATE_INSERT
  };
}

export async function getOrderStatus(orderId: string) {
  const response = await callMethod('sale.order.get', {
    ID: orderId
  });

  return {
    id: response.result.order.ID,
    status: response.result.order.STATUS_ID,
    price: parseFloat(response.result.order.PRICE),
    dateInsert: response.result.order.DATE_INSERT
  };
}
```

**Step 4: Implement checkout endpoint**

Create: `app/src/routes/api/checkout/+server.ts`

```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as orders from '$lib/server/bitrix24/orders';
import { randomUUID } from 'crypto';

export const POST: RequestHandler = async ({ request }) => {
  try {
    const { items, address, phone, email } = await request.json();

    const bitrixOrder = await orders.createOrder({
      items,
      address,
      phone,
      email
    });

    return json({
      success: true,
      orderId: randomUUID(),
      bitrixOrderId: bitrixOrder.id,
      status: bitrixOrder.statusId
    });
  } catch (error: any) {
    console.error('Checkout failed:', error);
    return json({ error: error.message }, { status: 500 });
  }
};
```

**Step 5: Run tests**

Run: `pnpm test orders.test.ts`

Expected: PASS

**Step 6: Commit**

```bash
git add src/lib/server/bitrix24/orders.ts src/routes/api/checkout/
git commit -m "feat: add order creation service"
```

---

## Task 9: Add Utility Scripts

**Files:**
- Create: `app/scripts/bitrix-test-connection.mjs`
- Create: `app/scripts/cache-clear.mjs`
- Modify: `app/package.json` (add scripts)

**Step 1: Create connection test script**

Create: `app/scripts/bitrix-test-connection.mjs`

```javascript
#!/usr/bin/env node
import 'dotenv/config';
import { B24 } from '@bitrix24/b24jssdk';

const sdk = B24.init({
  webhookUrl: process.env.BITRIX24_WEBHOOK_URL
});

async function testConnection() {
  try {
    console.log('Testing Bitrix24 connection...');
    console.log('Webhook URL:', process.env.BITRIX24_WEBHOOK_URL?.substring(0, 40) + '...');

    const response = await sdk.callMethod('catalog.product.list', {
      start: 0,
      limit: 1
    });

    console.log('✅ Connection successful!');
    console.log('Products found:', response.total || 0);
    if (response.result?.[0]) {
      console.log('Sample product:', response.result[0].NAME);
    }
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();
```

Create: `app/scripts/cache-clear.mjs`

```javascript
#!/usr/bin/env node
import 'dotenv/config';
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function clearCache() {
  try {
    console.log('Clearing Redis cache...');

    const keys = await redis.keys('*');
    if (keys.length > 0) {
      await redis.del(...keys);
      console.log(`✅ Cleared ${keys.length} cache keys`);
    } else {
      console.log('ℹ️  Cache is already empty');
    }

    await redis.quit();
  } catch (error) {
    console.error('❌ Failed to clear cache:', error.message);
    process.exit(1);
  }
}

clearCache();
```

**Step 2: Add scripts to package.json**

Modify: `app/package.json`

```json
{
  "scripts": {
    "bitrix:test": "node scripts/bitrix-test-connection.mjs",
    "cache:clear": "node scripts/cache-clear.mjs"
  }
}
```

**Step 3: Make scripts executable**

```bash
chmod +x scripts/bitrix-test-connection.mjs
chmod +x scripts/cache-clear.mjs
```

**Step 4: Test scripts**

Run: `pnpm run bitrix:test`

Expected output:
```
✅ Connection successful!
Products found: 50
```

Run: `pnpm run cache:clear`

Expected output:
```
✅ Cleared 12 cache keys
```

**Step 5: Commit**

```bash
git add scripts/ package.json
git commit -m "chore: add Bitrix24 test and cache utility scripts"
```

---

## Task 10: Update Documentation

**Files:**
- Modify: `docs/plans/2026-03-15-bitrix24-simplified-integration-design.md`
- Create: `docs/DEPLOYMENT.md`

**Step 1: Add implementation status to design doc**

Append to: `docs/plans/2026-03-15-bitrix24-simplified-integration-design.md`

```markdown
---

## Implementation Status

**Date:** 2026-03-15  
**Status:** ✅ Complete

### Completed:
- [x] Dependencies installed (@bitrix24/b24jssdk, ioredis)
- [x] Redis cache client with fallback
- [x] Bitrix24 SDK client with rate limiting
- [x] Product catalog service
- [x] API endpoints (products, categories)
- [x] Webhook handler for cache invalidation
- [x] Order creation service
- [x] Products page with SSR
- [x] Utility scripts (test connection, clear cache)

### Testing:
- [x] Unit tests (Redis, Bitrix24 client, catalog service)
- [x] Integration tests (API endpoints, webhooks)
- [ ] Manual testing with real Bitrix24 account
- [ ] Load testing (1000 products, 100 concurrent users)

### Deployment:
- [ ] Vercel deployment with environment variables
- [ ] Configure Bitrix24 outgoing webhooks
- [ ] Monitor webhook logs
- [ ] Setup error tracking (Sentry)
```

**Step 2: Create deployment guide**

Create: `docs/DEPLOYMENT.md`

```markdown
# Deployment Guide

## Vercel Deployment

### 1. Install Vercel CLI

```bash
pnpm add -g vercel
```

### 2. Login

```bash
vercel login
```

### 3. Add Environment Variables

Vercel dashboard → your project → Settings → Environment Variables

Add:
- `BITRIX24_WEBHOOK_URL`
- `BITRIX24_WEBHOOK_SECRET`
- `REDIS_URL` (or use Vercel KV)
- `BITRIX24_RATE_LIMIT_MS`

### 4. Deploy

```bash
cd app
vercel --prod
```

### 5. Configure Bitrix24 Webhook

1. Bitrix24 admin → Настройки → Исходящие вебхуки
2. Add URL: `https://your-domain.vercel.app/api/webhooks/bitrix`
3. Add header: `X-Webhook-Secret: {your_secret}`
4. Select events: `CATALOG.*`

### 6. Test

```bash
# Test products endpoint
curl https://your-domain.vercel.app/api/bitrix/products

# Test webhook
curl -X POST https://your-domain.vercel.app/api/webhooks/bitrix \
  -H "X-Webhook-Secret: YOUR_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"event":"CATALOG.PRODUCT.UPDATE","data":{"ID":"123"}}'
```

## Monitoring

- **Vercel Dashboard**: Check function logs
- **Redis**: Monitor connection count, cache hit rate
- **Bitrix24**: Check webhook history in admin panel
```

**Step 3: Commit**

```bash
git add docs/
git commit -m "docs: add implementation status and deployment guide"
```

---

## Verification Checklist

Before considering implementation complete:

### Unit Tests
- [ ] All tests passing: `pnpm test`
- [ ] Coverage > 80%: `pnpm test -- --coverage`

### Integration Tests
- [ ] API endpoints work: `pnpm run test:integration`
- [ ] Webhooks trigger cache invalidation
- [ ] Products load in browser (localhost:5674/products)

### Manual Testing
- [ ] Connect to real Bitrix24 account
- [ ] Products display correctly with images and prices
- [ ] Categories load
- [ ] Cache invalidation works (update product in Bitrix24, verify cache cleared)
- [ ] Checkout creates order in Bitrix24

### Performance
- [ ] First load < 2s (uncached)
- [ ] Cached load < 200ms
- [ ] 1000 products load without issues
- [ ] Webhook processing < 100ms

### Documentation
- [ ] README updated
- [ ] API docs complete
- [ ] Deployment guide tested
- [ ] Environment variables documented

---

## Next Steps

After implementation:
1. Load test with 1000 products
2. Setup Sentry for error tracking
3. Add order status polling UI
4. Implement search (Bitrix24 API or client-side)
5. Add pagination controls
6. Optimize images (next/image or similar)

---

## Rollback Plan

If issues occur in production:

```bash
# Rollback to previous Vercel deployment
vercel rollback

# Clear Redis cache
pnpm run cache:clear

# Disable Bitrix24 webhooks temporarily
# (Bitrix24 admin → Исходящие вебхуки → Deactivate)
```

**See:** [docs/bitrix/README.md](../bitrix/README.md) for troubleshooting guide.
```

**Step 4: Final commit**

```bash
git add docs/plans/2026-03-15-bitrix24-implementation-plan.md
git commit -m "docs: complete Bitrix24 implementation plan"
```

---

## Summary

**Total tasks:** 10  
**Estimated time:** 4-6 hours  
**Files created:** 25+  
**Tests:** Unit + Integration  

**Stack:**
- SvelteKit 2.x (SSR)
- @bitrix24/b24jssdk (REST API)
- ioredis (caching)
- Vitest (unit tests)
- Playwright (integration tests)

**Result:** Complete Bitrix24 integration with Redis caching, real-time webhooks, and order management.
