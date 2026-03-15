# Bitrix24 Webhooks Guide

Complete guide for configuring real-time cache invalidation via Bitrix24 outbound webhooks.

---

## Overview

**Webhooks** allow Bitrix24 to notify your application when events occur (product updated, order created, etc.).

**Use case:** Real-time cache invalidation — when a product changes in Bitrix24, your Redis cache is instantly cleared.

**Without webhooks:** Cache updates after 15-30min TTL expires (stale data).  
**With webhooks:** Cache updates within seconds (fresh data).

---

## Architecture

```
Bitrix24 Admin Panel
  ↓ Product updated
Bitrix24 Event System
  ↓ Triggers webhook
POST https://your-domain.com/api/webhooks/bitrix
  ↓ Validates X-Webhook-Secret
SvelteKit webhook handler
  ↓ Parses event
Redis cache invalidation
  ↓ Deletes keys: products:*, product:123
Next request
  ↓ Cache MISS
Fresh data fetched from Bitrix24
```

---

## Supported Events

### Catalog Events

| Event | Trigger | Cache Keys to Invalidate |
|-------|---------|-------------------------|
| `CATALOG.PRODUCT.ADD` | New product created | `products:*` |
| `CATALOG.PRODUCT.UPDATE` | Product modified | `products:*`, `product:{ID}` |
| `CATALOG.PRODUCT.DELETE` | Product removed | `products:*`, `product:{ID}` |
| `CATALOG.SECTION.ADD` | Category created | `categories:*` |
| `CATALOG.SECTION.UPDATE` | Category modified | `categories:*` |
| `CATALOG.SECTION.DELETE` | Category removed | `categories:*` |

### Order Events (Optional)

| Event | Trigger | Use Case |
|-------|---------|----------|
| `SALE.ORDER.UPDATE` | Order status changed | Real-time order tracking in UI |
| `SALE.ORDER.PAYMENT` | Payment received | Update order status in UI |

---

## Setup Instructions

### Step 1: Configure Outbound Webhook in Bitrix24

1. **Access webhook settings:**
   - Bitrix24 admin → Настройки → Разработчикам
   - Select **Исходящие вебхуки** (Outgoing webhooks)
   - Click **Добавить обработчик** (Add handler)

2. **Enter webhook URL:**
   - **Production:** `https://belledar.com/api/webhooks/bitrix`
   - **Staging:** `https://staging.belledar.com/api/webhooks/bitrix`
   - **Local dev:** Use ngrok (see below)

3. **Select events:**
   - ✅ `CATALOG.PRODUCT.ADD`
   - ✅ `CATALOG.PRODUCT.UPDATE`
   - ✅ `CATALOG.PRODUCT.DELETE`
   - ✅ `CATALOG.SECTION.ADD`
   - ✅ `CATALOG.SECTION.UPDATE`
   - ✅ `CATALOG.SECTION.DELETE`

4. **Add authentication header:**
   - **Header name:** `X-Webhook-Secret`
   - **Header value:** Generate secret:
     ```bash
     openssl rand -hex 32
     ```
   - Copy secret to `.env`:
     ```env
     BITRIX24_WEBHOOK_SECRET=7f3a9b2c4e1d8f0a6b3c9d2e5f7a8b1c...
     ```

5. **Save webhook**

### Step 2: Local Development with ngrok

Bitrix24 can't reach `localhost`, so use ngrok for local testing:

```bash
# Install ngrok
brew install ngrok  # macOS
# OR
npm install -g ngrok

# Start your dev server
cd app
pnpm run dev  # Runs on http://localhost:5674

# In another terminal, start ngrok
ngrok http 5674
```

**ngrok output:**
```
Forwarding  https://abc123.ngrok.io -> http://localhost:5674
```

**Use ngrok URL in Bitrix24:**
```
https://abc123.ngrok.io/api/webhooks/bitrix
```

**Test webhook:**
1. Update any product in Bitrix24
2. Check ngrok terminal for incoming POST request
3. Check your app logs for cache invalidation

---

## Implementation

### Webhook Handler

```typescript
// app/src/routes/api/webhooks/bitrix/+server.ts
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as cache from '$lib/server/cache/redis';

export const POST: RequestHandler = async ({ request }) => {
  // 1. Verify webhook secret
  const secret = request.headers.get('X-Webhook-Secret');
  if (secret !== process.env.BITRIX24_WEBHOOK_SECRET) {
    console.error('Invalid webhook secret');
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Parse webhook payload
  const event = await request.json();
  console.log('Webhook received:', event);

  // 3. Handle event
  try {
    await handleWebhookEvent(event);
    return json({ success: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return json({ error: 'Internal error' }, { status: 500 });
  }
};

async function handleWebhookEvent(event: WebhookEvent) {
  const { event: eventType, data } = event;

  // Product events
  if (eventType.startsWith('CATALOG.PRODUCT')) {
    await cache.invalidate('products:*');
    if (data.ID) {
      await cache.invalidate(`product:${data.ID}`);
    }
    console.log(`Cache invalidated for product ${data.ID || 'all'}`);
  }

  // Category events
  if (eventType.startsWith('CATALOG.SECTION')) {
    await cache.invalidate('categories:*');
    console.log('Cache invalidated for categories');
  }

  // Order events (optional)
  if (eventType.startsWith('SALE.ORDER')) {
    // No caching for orders, but you could trigger UI updates via WebSocket
    console.log(`Order ${data.ID} status changed`);
  }
}

interface WebhookEvent {
  event: string;
  data: {
    ID?: string;
    [key: string]: any;
  };
  timestamp: string;
}
```

### Cache Invalidation

```typescript
// lib/server/cache/redis.ts
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL!);

export async function invalidate(pattern: string) {
  if (pattern.endsWith('*')) {
    // Wildcard pattern: get all keys, then delete
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
      console.log(`Deleted ${keys.length} cache keys matching ${pattern}`);
    }
  } else {
    // Single key
    await redis.del(pattern);
    console.log(`Deleted cache key: ${pattern}`);
  }
}
```

---

## Webhook Payload Examples

### CATALOG.PRODUCT.UPDATE

```json
{
  "event": "CATALOG.PRODUCT.UPDATE",
  "data": {
    "ID": "12345",
    "NAME": "Modern Chair (Updated)",
    "PRICE": 349.99,
    "ACTIVE": "Y"
  },
  "timestamp": "2026-03-15T10:30:00Z",
  "auth": {
    "domain": "yourcompany.bitrix24.com"
  }
}
```

**Handler action:**
- Delete Redis keys: `products:*`, `product:12345`
- Next `/products` request → cache miss → fresh data from Bitrix24

### CATALOG.SECTION.ADD

```json
{
  "event": "CATALOG.SECTION.ADD",
  "data": {
    "ID": "25",
    "NAME": "New Category",
    "IBLOCK_SECTION_ID": "1"
  },
  "timestamp": "2026-03-15T10:35:00Z"
}
```

**Handler action:**
- Delete Redis keys: `categories:*`
- Next `/category/*` request → cache miss → fresh category tree

### SALE.ORDER.UPDATE

```json
{
  "event": "SALE.ORDER.UPDATE",
  "data": {
    "ID": "789",
    "STATUS_ID": "P",
    "OLD_STATUS_ID": "N"
  },
  "timestamp": "2026-03-15T10:40:00Z"
}
```

**Handler action (optional):**
- Emit WebSocket event to client: `orderStatusChanged`
- Client UI updates order status in real-time

---

## Testing Webhooks

### Manual Test

```bash
# Send test webhook to your endpoint
curl -X POST https://your-domain.com/api/webhooks/bitrix \
  -H "Content-Type: application/json" \
  -H "X-Webhook-Secret: your_secret_here" \
  -d '{
    "event": "CATALOG.PRODUCT.UPDATE",
    "data": {"ID": "12345"},
    "timestamp": "2026-03-15T10:30:00Z"
  }'
```

**Expected response:**
```json
{"success": true}
```

**Check logs:**
```
Webhook received: { event: 'CATALOG.PRODUCT.UPDATE', data: { ID: '12345' } }
Cache invalidated for product 12345
Deleted 1 cache keys matching product:12345
Deleted 3 cache keys matching products:*
```

### Integration Test

```typescript
// tests/integration/webhooks.spec.ts
import { test, expect } from '@playwright/test';

test('webhook invalidates cache', async ({ request }) => {
  // 1. Load products (cache)
  const before = await request.get('/api/bitrix/products');
  expect(before.headers()['x-cache']).toBe('HIT');

  // 2. Trigger webhook
  await request.post('/api/webhooks/bitrix', {
    headers: {
      'X-Webhook-Secret': process.env.BITRIX24_WEBHOOK_SECRET!
    },
    data: {
      event: 'CATALOG.PRODUCT.UPDATE',
      data: { ID: '123' },
      timestamp: new Date().toISOString()
    }
  });

  // 3. Load products again (cache cleared)
  const after = await request.get('/api/bitrix/products');
  expect(after.headers()['x-cache']).toBe('MISS');
});
```

---

## Security Best Practices

### 1. Validate Webhook Secret

**Always** verify `X-Webhook-Secret` header:

```typescript
if (secret !== process.env.BITRIX24_WEBHOOK_SECRET) {
  return json({ error: 'Unauthorized' }, { status: 401 });
}
```

**Never** skip validation (even in development).

### 2. Use HTTPS

Bitrix24 only sends webhooks to HTTPS URLs (not HTTP).

**Local dev:** ngrok provides HTTPS automatically.  
**Production:** Vercel/Cloudflare provide HTTPS by default.

### 3. Rate Limiting

Protect webhook endpoint from abuse:

```typescript
// lib/server/utils/webhook-rate-limit.ts
const recentWebhooks = new Map<string, number>();

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const lastCall = recentWebhooks.get(ip) || 0;
  
  if (now - lastCall < 1000) {
    return false; // Too fast (< 1s since last webhook)
  }
  
  recentWebhooks.set(ip, now);
  return true;
}
```

### 4. Signature Verification (Advanced)

For additional security, verify webhook signature:

```typescript
import crypto from 'crypto';

function verifySignature(payload: string, signature: string, secret: string): boolean {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payload);
  const computed = hmac.digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(computed));
}
```

**Note:** Bitrix24 may not send signatures by default. Check API docs.

---

## Troubleshooting

### Webhook not triggering

**Check:**
1. ✅ Webhook URL is publicly accessible (not `localhost`)
2. ✅ URL uses HTTPS (not HTTP)
3. ✅ Events selected in Bitrix24 admin
4. ✅ `X-Webhook-Secret` header configured

**Test:**
```bash
# Check if URL is accessible
curl https://your-domain.com/api/webhooks/bitrix
# Expected: 405 Method Not Allowed (GET not allowed, POST only)
```

### Webhook returns 401 Unauthorized

**Cause:** Secret mismatch.

**Solution:**
1. Check `.env`: `BITRIX24_WEBHOOK_SECRET=...`
2. Check Bitrix24: `X-Webhook-Secret` header value
3. Ensure they match exactly (case-sensitive)

### Cache not clearing

**Symptoms:** Product updated in Bitrix24, but old data still showing.

**Check:**
1. Webhook endpoint logs: Is webhook received?
2. Cache invalidation logs: Are keys deleted?
3. Redis keys: `redis-cli KEYS products:*` (should be empty after invalidation)

**Debug:**
```bash
# Check Redis keys before webhook
redis-cli -u $REDIS_URL KEYS "products:*"

# Trigger webhook manually (curl)
curl -X POST ...

# Check Redis keys after webhook (should be empty)
redis-cli -u $REDIS_URL KEYS "products:*"
```

### Multiple webhooks triggering

**Cause:** Multiple handlers configured in Bitrix24.

**Solution:**
1. Bitrix24 admin → Исходящие вебхуки
2. Check for duplicate handlers
3. Delete duplicates

---

## Advanced: Real-Time UI Updates

For real-time order tracking, use Server-Sent Events (SSE):

```typescript
// app/src/routes/api/order/[id]/stream/+server.ts
export const GET: RequestHandler = async ({ params }) => {
  const stream = new ReadableStream({
    start(controller) {
      const interval = setInterval(async () => {
        const order = await getOrderStatus(params.id);
        controller.enqueue(`data: ${JSON.stringify(order)}\n\n`);
      }, 5000); // Poll every 5s

      return () => clearInterval(interval);
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache'
    }
  });
};
```

**Client:**
```svelte
<script lang="ts">
  import { onMount } from 'svelte';

  let orderStatus = $state('pending');

  onMount(() => {
    const eventSource = new EventSource(`/api/order/${orderId}/stream`);
    eventSource.onmessage = (event) => {
      const order = JSON.parse(event.data);
      orderStatus = order.status;
    };

    return () => eventSource.close();
  });
</script>

<p>Order status: {orderStatus}</p>
```

---

## Monitoring

### Webhook Logs

Add structured logging:

```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug'
});

export const POST: RequestHandler = async ({ request }) => {
  const event = await request.json();
  
  logger.info({
    type: 'webhook',
    event: event.event,
    productId: event.data.ID,
    timestamp: event.timestamp
  }, 'Webhook received');

  // ... handle event
};
```

### Metrics

Track webhook performance:

```typescript
const webhookMetrics = {
  received: 0,
  processed: 0,
  failed: 0,
  avgProcessingTime: 0
};

export async function handleWebhook(event: WebhookEvent) {
  const start = Date.now();
  webhookMetrics.received++;

  try {
    await handleWebhookEvent(event);
    webhookMetrics.processed++;
  } catch (error) {
    webhookMetrics.failed++;
    throw error;
  } finally {
    const duration = Date.now() - start;
    webhookMetrics.avgProcessingTime = 
      (webhookMetrics.avgProcessingTime * (webhookMetrics.processed - 1) + duration) / 
      webhookMetrics.processed;
  }
}
```

---

## Resources

- **Bitrix24 Webhooks Docs:** https://apidocs.bitrix24.com/api-reference/events/
- **ngrok Documentation:** https://ngrok.com/docs
- **Redis Pattern Matching:** https://redis.io/commands/keys

---

## Next Steps

- **[API Reference](./API.md)** — Learn Bitrix24 REST API methods
- **[Setup Guide](./SETUP.md)** — Configure Bitrix24 webhooks
- **[README](./README.md)** — Integration overview
