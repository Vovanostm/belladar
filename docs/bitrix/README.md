# Bitrix24 Integration Guide

Complete guide for integrating Belledar with Bitrix24 REST API.

---

## Overview

Belledar uses Bitrix24 as the source of truth for:
- **Product catalog** (products, categories, prices)
- **Orders** (checkout, order management)
- **Real-time updates** (webhooks for cache invalidation)

**Architecture:**
```
SvelteKit → @bitrix24/b24jssdk → Bitrix24 REST API
              ↓ cache
            Redis (15-30min TTL)
              ↑ invalidate
        Bitrix24 Webhooks
```

---

## Table of Contents

1. [Setup Instructions](./SETUP.md) — Create webhooks, configure environment
2. [API Reference](./API.md) — Available methods with examples
3. [Webhook Configuration](./WEBHOOKS.md) — Real-time cache invalidation
4. [Troubleshooting](#troubleshooting) — Common issues and solutions

---

## Key Concepts

### Incoming Webhook (Outgoing from Bitrix24)

**What:** Bitrix24 sends HTTP POST to your server when events occur (product updated, order created).

**Use case:** Cache invalidation — when product changes in Bitrix24, webhook triggers Redis cache clear.

**Setup:** Bitrix24 admin → Настройки → Разработчикам → Исходящие вебхуки

### Outgoing Webhook (Incoming to Bitrix24)

**What:** Your server sends REST API requests to Bitrix24 via webhook URL.

**Use case:** Fetch products, create orders, get order status.

**Setup:** Bitrix24 admin → Настройки → Разработчикам → Входящие вебхуки

---

## Mock Mode

For local development without Bitrix24 account, set `BITRIX24_MODE=mock` in `.env`:

```env
BITRIX24_MODE=mock
# BITRIX24_WEBHOOK_URL not required in mock mode
REDIS_URL=redis://localhost:6379
```

**Mock data includes:**

- 68 realistic products across 12 categories
- Full category hierarchy (Furniture → Chairs, Tables, Sofas, etc.)
- Order creation and status simulation
- Realistic API delays (50-300ms)

**Benefits:**

- No Bitrix24 account needed
- Faster development (no rate limits)
- Reproducible test scenarios
- Works offline

**Limitations:**

- Redis cache still required (tests invalidation logic)
- Mock data resets on server restart
- No webhook events (cache invalidation manual)

**Switch to production:**

1. Set `BITRIX24_MODE=production`
2. Add `BITRIX24_WEBHOOK_URL` (see [SETUP.md](./SETUP.md))
3. Restart dev server

**Mock data location:**
- Products: `app/src/lib/server/bitrix24/mock/fixtures/products.ts`
- Categories: `app/src/lib/server/bitrix24/mock/fixtures/categories.ts`
- Orders: `app/src/lib/server/bitrix24/mock/fixtures/orders.ts`

---

## Authentication

### Webhook URL Authentication

Bitrix24 uses **webhook URLs** (not OAuth tokens) for simplified auth.

**Format:**
```
https://yourcompany.bitrix24.com/rest/USER_ID/WEBHOOK_CODE/
```

**Example:**
```
https://acme.bitrix24.com/rest/123/abc123def456/
```

**Benefits:**
- ✅ No token refresh needed (unlike OAuth)
- ✅ Single URL for all API calls
- ✅ User permissions inherited from webhook owner

**Security:**
- ⚠️ Treat webhook URL as secret (like API key)
- ⚠️ Don't commit to git
- ⚠️ Use environment variables

---

## Rate Limits

**Bitrix24 typical limits:**
- **60 requests/minute** for incoming webhooks
- **120 requests/minute** for outbound webhooks (higher tier plans)

**Best practices:**
1. **Cache aggressively** (Redis with 15-30min TTL)
2. **Space out calls** (500ms between requests)
3. **Exponential backoff** on HTTP 429 errors
4. **Batch operations** when possible

**Implemented in `lib/server/bitrix24/client.ts`:**
```typescript
const RATE_LIMIT_MS = 500; // 500ms between calls

async function callWithRateLimit(method, params) {
  await sleep(RATE_LIMIT_MS);
  return sdk.callMethod(method, params);
}
```

---

## Available Endpoints

### Catalog

| Method | Purpose | Cache TTL |
|--------|---------|-----------|
| `catalog.product.list` | Get products | 15min |
| `catalog.product.get` | Get product detail | 30min |
| `catalog.section.list` | Get categories | 60min |
| `catalog.price.list` | Get prices | 15min |

### Orders

| Method | Purpose | Cache |
|--------|---------|-------|
| `sale.order.add` | Create order | No cache |
| `sale.order.get` | Get order status | No cache |
| `sale.basketitem.addCatalogProduct` | Add item to basket | No cache |

**See [API.md](./API.md) for detailed examples.**

---

## Data Flow Examples

### Product Listing

```typescript
// app/src/routes/products/+page.server.ts
import * as catalog from '$lib/server/bitrix24/catalog';

export async function load() {
  const products = await catalog.getProducts({
    page: 1,
    limit: 50,
    categoryId: null
  });
  
  return { products };
}
```

**Behind the scenes:**
1. Check Redis: `GET products:list:page:1`
2. If cache miss → call `catalog.product.list` in Bitrix24
3. Parse response, transform to app format
4. Cache result: `SETEX products:list:page:1 900 {...}`
5. Return products

### Checkout

```typescript
// app/src/routes/api/checkout/+server.ts
import * as orders from '$lib/server/bitrix24/orders';

export async function POST({ request }) {
  const { items, address, phone } = await request.json();
  
  const bitrixOrder = await orders.createOrder({
    items,
    address,
    phone,
    email: 'customer@example.com'
  });
  
  return json({
    success: true,
    orderId: crypto.randomUUID(),
    bitrixOrderId: bitrixOrder.ID
  });
}
```

**Behind the scenes:**
1. Call `sale.order.add` in Bitrix24
2. Add basket items via `sale.basketitem.addCatalogProduct`
3. Bitrix24 returns order ID
4. Return order details to client

### Webhook Cache Invalidation

```typescript
// app/src/routes/api/webhooks/bitrix/+server.ts
import * as cache from '$lib/server/cache/redis';

export async function POST({ request }) {
  const secret = request.headers.get('X-Webhook-Secret');
  if (secret !== process.env.BITRIX24_WEBHOOK_SECRET) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const event = await request.json();
  
  if (event.event.startsWith('CATALOG.PRODUCT')) {
    await cache.invalidate('products:*');
    await cache.invalidate(`product:${event.data.ID}`);
  }
  
  return json({ success: true });
}
```

**Behind the scenes:**
1. Verify webhook secret
2. Parse event type
3. Delete matching Redis keys (wildcard pattern)
4. Next request = cache miss = fresh data

---

## Entity Mapping

### Bitrix24 Product → App Product

```typescript
// Bitrix24 response
{
  "ID": "12345",
  "NAME": "Modern Chair",
  "PRICE": 299.99,
  "DETAIL_PICTURE": {
    "ID": "456",
    "SRC": "https://cdn.bitrix24.com/..."
  },
  "SECTION_ID": "10",
  "ACTIVE": "Y"
}

// App format (lib/server/bitrix24/types.ts)
interface Product {
  id: string;           // Bitrix24 ID
  name: string;         // NAME
  price: number;        // PRICE
  image: string;        // DETAIL_PICTURE.SRC
  categoryId: string;   // SECTION_ID
  active: boolean;      // ACTIVE === 'Y'
  slug: string;         // Generated from NAME
}
```

### Bitrix24 Section → App Category

```typescript
// Bitrix24 response
{
  "ID": "10",
  "NAME": "Chairs",
  "IBLOCK_SECTION_ID": "1", // Parent category ID
  "ACTIVE": "Y"
}

// App format
interface Category {
  id: string;
  name: string;
  parentId: string | null;
  slug: string;
  active: boolean;
}
```

### Bitrix24 Order → App Order

```typescript
// App → Bitrix24 (sale.order.add)
{
  "LID": "s1",                    // Site ID
  "PERSON_TYPE_ID": 1,            // Person type (1 = individual)
  "USER_ID": null,                // Anonymous order
  "BASKET_ITEMS": [
    {
      "PRODUCT_ID": "12345",
      "QUANTITY": 2,
      "PRICE": 299.99
    }
  ],
  "PROPERTIES": {
    "ADDRESS": "123 Main St",
    "PHONE": "+1234567890"
  }
}

// Bitrix24 response
{
  "order": {
    "ID": "789",
    "STATUS_ID": "N",             // N = new, P = processing, F = completed
    "DATE_INSERT": "2026-03-15T10:30:00"
  }
}
```

---

## Troubleshooting

### Error: Invalid webhook URL

```
Error: Bitrix24 returned 401 Unauthorized
```

**Causes:**
- Webhook URL incorrect (wrong USER_ID or WEBHOOK_CODE)
- Webhook deleted or expired in Bitrix24
- Wrong Bitrix24 domain (yourcompany.bitrix24.**com** vs **.ru**)

**Solution:**
1. Go to Bitrix24 → Настройки → Разработчикам → Входящие вебхуки
2. Verify webhook exists and is active
3. Copy URL exactly (including trailing slash)
4. Update `BITRIX24_WEBHOOK_URL` in `.env`

### Error: Rate limit exceeded (429)

```
Error: Too Many Requests (429)
```

**Solution:**
- Increase `BITRIX24_RATE_LIMIT_MS` in `.env` (e.g., 1000ms)
- Check Bitrix24 plan limits (60 req/min for basic plans)
- Verify Redis caching is working (reduces API calls)

### Product not updating in UI

**Symptom:** Changed product name in Bitrix24, but still shows old name on website.

**Causes:**
1. Redis cache still valid (wait up to 15min or clear manually)
2. Webhook not configured (no cache invalidation)
3. Webhook secret mismatch

**Solutions:**
1. **Manual cache clear:** `pnpm run cache:clear`
2. **Check webhook:** Bitrix24 admin → Исходящие вебхуки → verify URL and events
3. **Verify secret:** `X-Webhook-Secret` header must match `BITRIX24_WEBHOOK_SECRET`

### Missing products

**Symptom:** Products exist in Bitrix24 but not showing on website.

**Causes:**
1. `ACTIVE = N` in Bitrix24 (inactive products filtered out)
2. Product in wrong iBlock (check `IBLOCK_ID`)
3. Pagination issue (only fetching first 50 products)

**Solutions:**
1. Check product status: Bitrix24 → Каталог → Products → ACTIVE column
2. Verify iBlock ID in `lib/server/bitrix24/catalog.ts`
3. Implement pagination: `catalog.product.list` with `start` parameter

---

## Next Steps

1. **[Setup Guide](./SETUP.md)** — Create webhooks and configure environment
2. **[API Reference](./API.md)** — Explore available methods
3. **[Webhooks](./WEBHOOKS.md)** — Configure real-time updates

---

## Resources

- **Bitrix24 REST API Docs:** https://apidocs.bitrix24.com/
- **SDK Repository:** https://github.com/bitrix24/b24jssdk
- **Rate Limits:** https://helpdesk.bitrix24.com/open/21138454
- **Community Forum:** https://dev.1c-bitrix.ru/
