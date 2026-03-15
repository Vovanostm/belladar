# Bitrix24 Simplified Integration Design

**Date**: 2026-03-15  
**Status**: Approved  
**Author**: AI Agent (approved by user)

---

## Context

Current architecture docs (ARCHITECTURE.md, DATA_MODEL.md) specify PostgreSQL database with periodic sync jobs for Bitrix24 catalog integration. For a catalog of 100-1000 products, this adds unnecessary complexity.

**User requirements:**
- Simple UI + Bitrix24 data integration
- Purchases through Bitrix24
- No complex database infrastructure
- Real-time updates via webhooks
- Bi-directional sync (order status updates)

---

## Decision: Simplified Architecture

**Remove:**
- PostgreSQL database
- Database migrations and ORM
- Periodic sync jobs (cron/queue)
- Complex schema management

**Add:**
- `@bitrix24/b24jssdk` npm package (TypeScript SDK)
- Redis cache layer (15-30min TTL)
- Real-time webhooks for cache invalidation
- Bi-directional order status sync

**Keep:**
- SvelteKit SSR architecture
- Current component structure
- Tailwind CSS design system

---

## Architecture

### High-Level Data Flow

```
User Browser → SvelteKit +page.server.ts (SSR)
                ↓
            Bitrix24 Service (lib/server/bitrix24/)
                ↓ check cache
            Redis (TTL: 15-60min)
                ↓ cache miss
            @bitrix24/b24jssdk
                ↓ REST API
            Bitrix24 Cloud

Webhooks:
Bitrix24 → POST /api/webhooks/bitrix → Invalidate Redis cache
```

### Component Structure

```
app/src/lib/server/
├── bitrix24/
│   ├── client.ts          # SDK wrapper with webhook auth
│   ├── catalog.ts         # catalog.product.*, catalog.section.*
│   ├── orders.ts          # sale.order.add, sale.basketitem.*
│   ├── webhooks.ts        # webhook signature validation
│   └── types.ts           # TypeScript interfaces
├── cache/
│   ├── redis.ts           # Redis client (Upstash/Vercel KV)
│   └── keys.ts            # Cache key patterns
└── utils/
    └── rate-limit.ts      # 500ms spacing between calls

app/src/routes/api/
├── bitrix/
│   ├── products/+server.ts       # GET list (cached 15min)
│   ├── product/[id]/+server.ts   # GET detail (cached 30min)
│   └── categories/+server.ts     # GET tree (cached 60min)
├── cart/+server.ts               # POST add/update (no cache)
├── checkout/+server.ts           # POST create order
└── webhooks/
    └── bitrix/+server.ts         # POST receive updates

app/src/routes/
├── products/+page.server.ts      # Load product list
├── product/[slug]/+page.server.ts # Load product detail
└── category/[slug]/+page.server.ts # Load category + products
```

---

## Data Flow Details

### Product Listing Flow

```
1. User → GET /products
2. +page.server.ts load() → catalog.getProducts()
3. Check Redis key "products:list:page:1"
4. Cache MISS → SDK.callMethod('catalog.product.list', {start: 0})
5. Bitrix24 API returns products (200-300ms)
6. Cache to Redis (TTL 15min)
7. Return to page → SSR renders HTML
8. Next request within 15min → cache HIT → instant response
```

### Webhook Invalidation Flow

```
1. Product updated in Bitrix24 admin
2. Bitrix24 sends POST /api/webhooks/bitrix
   {event: 'CATALOG.PRODUCT.UPDATE', id: 123}
3. Verify BITRIX24_WEBHOOK_SECRET
4. Delete Redis keys: "products:*", "product:123"
5. Next request → cache MISS → fresh data from Bitrix24
```

### Checkout Flow (Bi-directional)

```
1. User → POST /api/checkout {items, address, phone}
2. SDK.callMethod('sale.order.add', {
     LID: 's1',
     PERSON_TYPE_ID: 1,
     USER_ID: null,
     BASKET_ITEMS: [...],
     PROPERTIES: {phone, address}
   })
3. Bitrix24 returns {order_id: 456}
4. Return {success: true, order_id: uuid(), bitrix_order_id: 456}
5. UI shows "Order placed" + polls /api/order/{uuid}
6. GET /api/order/{uuid} → SDK.callMethod('sale.order.get', {ID: 456})
7. Return status from Bitrix24 (pending → processing → shipped)
8. UI updates order status in real-time
```

---

## Caching Strategy

| Data Type | Redis Key Pattern | TTL | Invalidation Trigger |
|-----------|-------------------|-----|----------------------|
| Product list | `products:list:page:{n}` | 15min | `CATALOG.PRODUCT.*` webhook |
| Product detail | `product:{id}` | 30min | `CATALOG.PRODUCT.UPDATE` webhook |
| Category tree | `categories:tree` | 60min | `CATALOG.SECTION.*` webhook |
| Cart | No cache | N/A | Stored client-side or session |
| Order status | No cache | N/A | Always fetch fresh from Bitrix24 |

**Cache key examples:**
- `products:list:page:1:category:electronics`
- `product:12345`
- `categories:tree`

---

## Error Handling

### Bitrix24 API Errors

```typescript
async function callWithRetry(method: string, params: object) {
  let attempts = 0;
  while (attempts < 3) {
    try {
      return await sdk.callMethod(method, params);
    } catch (error) {
      if (error.status === 429) {
        // Rate limit: exponential backoff
        const delay = Math.min(1000 * 2 ** attempts, 10000);
        await sleep(delay);
        attempts++;
      } else if (error.status >= 500) {
        // Bitrix24 server error: retry once
        if (attempts === 0) {
          attempts++;
          await sleep(1000);
        } else {
          throw new Error(`Bitrix24 API error: ${error.message}`);
        }
      } else {
        // Client error (400, 404): don't retry
        throw error;
      }
    }
  }
  throw new Error('Max retries exceeded');
}
```

### Redis Fallback

```typescript
async function getCached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  try {
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);
  } catch (redisError) {
    console.error('Redis error, falling back:', redisError);
  }
  
  const data = await fetcher(); // Direct Bitrix24 call
  
  try {
    await redis.setex(key, 900, JSON.stringify(data));
  } catch (redisError) {
    console.error('Redis cache write failed:', redisError);
  }
  
  return data;
}
```

### User-Facing Errors

| Error Type | HTTP Status | User Message | Retry Strategy |
|------------|-------------|--------------|----------------|
| Bitrix24 timeout | 504 | "Loading products, please refresh" | Show cached data if available |
| Rate limit (429) | 429 | "Too many requests, try again in 1 min" | Client-side retry after delay |
| Product not found | 404 | "Product not found" | No retry, show similar products |
| Checkout failure | 500 | "Order failed, contact support" | Show order details for manual processing |
| Redis unavailable | N/A (silent) | No error message | Fall back to direct Bitrix24 calls |

---

## Environment Variables

```env
# Bitrix24 REST API (Outgoing Webhook)
BITRIX24_WEBHOOK_URL=https://yourcompany.bitrix24.com/rest/123/abc123/

# Bitrix24 Incoming Webhook Secret (for cache invalidation)
BITRIX24_WEBHOOK_SECRET=your_secret_code_here

# Redis Cache (Upstash or Vercel KV)
REDIS_URL=redis://default:password@host:port
# OR for Vercel KV:
KV_URL=https://...
KV_REST_API_URL=https://...
KV_REST_API_TOKEN=...
KV_REST_API_READ_ONLY_TOKEN=...

# Optional: Rate limiting
BITRIX24_RATE_LIMIT_MS=500
```

---

## Dependencies

**Add to `app/package.json`:**

```bash
pnpm add @bitrix24/b24jssdk ioredis
pnpm add -D @types/ioredis
```

**Versions:**
- `@bitrix24/b24jssdk`: ^1.0.0 (TypeScript SDK)
- `ioredis`: ^5.4.1 (Redis client)

**Alternative Redis clients:**
- Vercel KV: `@vercel/kv` (serverless-optimized)
- Upstash: `@upstash/redis` (HTTP-based, edge-compatible)

---

## Testing Strategy

### Unit Tests (Vitest)

```typescript
// tests/unit/bitrix24/catalog.test.ts
import { describe, it, expect, vi } from 'vitest';
import * as catalog from '$lib/server/bitrix24/catalog';

vi.mock('$lib/server/cache/redis');
vi.mock('@bitrix24/b24jssdk');

describe('catalog.getProducts', () => {
  it('returns cached products if available', async () => {
    redis.get.mockResolvedValue(JSON.stringify([{id: 1, name: 'Chair'}]));
    
    const products = await catalog.getProducts();
    
    expect(products).toEqual([{id: 1, name: 'Chair'}]);
    expect(sdk.callMethod).not.toHaveBeenCalled();
  });

  it('fetches from Bitrix24 on cache miss', async () => {
    redis.get.mockResolvedValue(null);
    sdk.callMethod.mockResolvedValue({result: [{id: 1, name: 'Chair'}]});
    
    const products = await catalog.getProducts();
    
    expect(sdk.callMethod).toHaveBeenCalledWith('catalog.product.list', expect.any(Object));
    expect(redis.setex).toHaveBeenCalled();
  });
});
```

### Integration Tests (Playwright)

```typescript
// tests/integration/catalog.spec.ts
import { test, expect } from '@playwright/test';

test('product list loads from Bitrix24', async ({ page }) => {
  await page.goto('/products');
  
  await expect(page.locator('[data-testid="product-card"]')).toHaveCount(50);
  await expect(page.locator('text=Chair Model X')).toBeVisible();
});

test('webhook invalidates cache', async ({ request }) => {
  await request.post('/api/webhooks/bitrix', {
    data: {
      event: 'CATALOG.PRODUCT.UPDATE',
      id: 123
    },
    headers: {
      'X-Webhook-Secret': process.env.BITRIX24_WEBHOOK_SECRET
    }
  });
  
  const response = await request.get('/api/bitrix/products');
  expect(response.headers()['x-cache']).toBe('MISS');
});
```

### Manual Testing Checklist

- [ ] Products load within 2s on first visit
- [ ] Cached products load instantly on second visit
- [ ] Update product in Bitrix24 → webhook triggers → cache cleared
- [ ] Checkout creates order in Bitrix24 (verify in Bitrix24 admin)
- [ ] Order status updates appear in UI (poll every 5s)
- [ ] Rate limit (429) shows user-friendly retry message
- [ ] Redis unavailable → app still works (direct Bitrix24 calls)

---

## Infrastructure

### Redis Hosting (Choose One)

**Option 1: Upstash (Recommended)**
- Free tier: 30k commands/day (enough for 1000 users/day)
- HTTP-based (works in edge functions)
- Setup: https://console.upstash.com → Create database → Copy `REDIS_URL`

**Option 2: Vercel KV**
- Integrated with Vercel deployment
- Free tier: 30MB storage, 100k requests/month
- Setup: Vercel dashboard → Storage → Create KV database

**Option 3: Redis Cloud**
- AWS/GCP/Azure hosted Redis
- Free tier: 30MB, shared instance
- Best for self-hosted deployments

### Deployment

**Vercel (Recommended):**
```bash
# Install adapter
pnpm add -D @sveltejs/adapter-vercel

# svelte.config.js
import adapter from '@sveltejs/adapter-vercel';

# Deploy
vercel --prod
```

**Cloudflare Pages:**
```bash
pnpm add -D @sveltejs/adapter-cloudflare
# Note: Use @upstash/redis (HTTP-based) instead of ioredis
```

---

## Migration from Current Docs

### Changes to Existing PRD Files

**prd/ARCHITECTURE.md:**
- Remove PostgreSQL component section
- Remove database schema references
- Update component diagram (remove DB, add Redis)
- Update "Bitrix24 Integration Layer" to use SDK instead of raw REST

**prd/DATA_MODEL.md:**
- Archive entire file (no longer needed)
- Move entity type definitions to `app/src/lib/server/bitrix24/types.ts`

**prd/SPECS.md:**
- Update Spec-6 (Bitrix24 Catalog Sync) to remove periodic sync jobs
- Add webhook-based cache invalidation scenarios
- Remove database sync scenarios

**prd/TEST_STRATEGY.md:**
- Remove database sync test suites
- Add Redis cache test scenarios
- Add webhook integration tests

---

## Trade-offs

### Benefits

✅ **Simplicity**: No database migrations, no sync jobs, no schema management  
✅ **Lower cost**: Free Redis tier vs managed PostgreSQL ($15-50/mo)  
✅ **Real-time**: Webhooks keep cache fresh (vs 15-60min sync lag)  
✅ **Type safety**: SDK provides TypeScript interfaces  
✅ **Less code**: ~70% reduction in backend complexity  

### Limitations

⚠️ **Search**: Limited to Bitrix24 API search capabilities (no full-text search, no Algolia-style filters)  
⚠️ **Scale ceiling**: Redis cache + direct API calls work well for 1000 products; 10k+ may need PostgreSQL  
⚠️ **Cold cache**: First load after cache invalidation = 200-300ms Bitrix24 API latency  
⚠️ **Bitrix24 dependency**: If Bitrix24 down, entire site is down (vs local DB fallback)  

### When to Revisit

**Switch back to PostgreSQL if:**
- Catalog grows to 5,000+ products
- Need complex search/filtering (multi-faceted search, price ranges, custom attributes)
- Bitrix24 API rate limits become problematic (>1000 requests/hour)
- Need offline catalog access or data sovereignty requirements

---

## Next Steps

1. **Update PRD files** (this design doc)
2. **Create implementation plan** (invoke writing-plans skill)
3. **Implement core modules** (client.ts, catalog.ts, cache.ts)
4. **Setup Bitrix24 webhooks** (follow docs/bitrix/SETUP.md)
5. **Deploy to staging** (Vercel preview deployment)
6. **Load test** (verify performance with 1000 products)
7. **Production deployment**

---

## References

- Bitrix24 REST API: https://apidocs.bitrix24.com/
- @bitrix24/b24jssdk: https://github.com/bitrix24/b24jssdk
- Bitrix24 rate limits: https://helpdesk.bitrix24.com/open/21138454
- Upstash Redis: https://upstash.com/
- SvelteKit load functions: https://kit.svelte.dev/docs/load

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
