# Mock Mode Quick Start

Fast guide for running Belledar with mock Bitrix24 data (no Bitrix24 account needed).

---

## Quick Setup

```bash
cd app

# Start dev server with mock mode
BITRIX24_MODE=mock REDIS_URL=redis://localhost:6379 pnpm run dev

# Open browser
open http://localhost:5674/products
```

---

## Environment Variables

**Required:**
```env
BITRIX24_MODE=mock
REDIS_URL=redis://localhost:6379
```

**Not required in mock mode:**
- `BITRIX24_WEBHOOK_URL` (only needed for production)
- `BITRIX24_WEBHOOK_SECRET` (only needed for webhooks)

**Note:** SvelteKit doesn't automatically load `.env` file in dev mode. Use explicit environment variables:

```bash
BITRIX24_MODE=mock REDIS_URL=redis://localhost:6379 pnpm run dev
```

Or add to your shell profile (`~/.zshrc`):
```bash
export BITRIX24_MODE=mock
export REDIS_URL=redis://localhost:6379
```

---

## What's Included

**Mock data:**
- 68 products across 12 categories
- 3-level category hierarchy (Мебель → Стулья, Столы, etc.)
- Realistic prices (2,500₽ - 150,000₽)
- Order creation/status simulation

**Features working:**
- ✅ Product listing with pagination
- ✅ Category filtering
- ✅ Single product detail
- ✅ Categories tree
- ✅ Order creation
- ✅ Order status check
- ✅ Realistic API delays (50-300ms)

**Features not working:**
- ❌ Webhook events (no real-time cache invalidation)
- ❌ Product images (placeholders only)

---

## Testing

**API endpoints:**

```bash
# Products (all)
curl http://localhost:5674/api/bitrix/products?limit=10

# Products (by category)
curl 'http://localhost:5674/api/bitrix/products?categoryId=11&limit=5'

# Single product
curl http://localhost:5674/api/bitrix/product/101

# Categories
curl http://localhost:5674/api/bitrix/categories

# Create order (POST)
curl -X POST http://localhost:5674/api/checkout \
  -H 'Content-Type: application/json' \
  -d '{"items":[{"productId":"101","quantity":2,"price":15000}],"address":"Test St 1","phone":"+7999"}'
```

**Browser:**
```bash
# Product listing page
open http://localhost:5674/products

# Filter by category (chairs)
open 'http://localhost:5674/products?category=11'
```

---

## Switch to Production

When ready to connect real Bitrix24:

1. **Create incoming webhook** in Bitrix24 console
2. **Update environment:**
   ```bash
   export BITRIX24_MODE=production
   export BITRIX24_WEBHOOK_URL=https://yourcompany.bitrix24.ru/rest/123/CODE/
   export REDIS_URL=redis://your-redis-host:6379
   ```
3. **Restart server:**
   ```bash
   pnpm run dev
   ```

See [SETUP.md](./SETUP.md) for detailed Bitrix24 configuration.

---

## Mock Data Location

To customize mock data, edit:

**Products:**
```
app/src/lib/server/bitrix24/mock/fixtures/products.ts
```

**Categories:**
```
app/src/lib/server/bitrix24/mock/fixtures/categories.ts
```

**Orders:**
```
app/src/lib/server/bitrix24/mock/fixtures/orders.ts
```

**API delays:**
```
app/src/lib/server/bitrix24/mock/delays.ts
```

---

## Verification Checklist

After starting dev server, verify:

- [ ] ✅ Server starts without errors
- [ ] ✅ Console shows `[MOCK] Bitrix24 API call:` messages
- [ ] ✅ `/api/bitrix/products` returns 68 products
- [ ] ✅ `/api/bitrix/categories` returns 12 categories
- [ ] ✅ `/products` page loads with product cards
- [ ] ✅ Category filter works
- [ ] ✅ Unit tests pass: `pnpm run test:unit`

---

## Common Issues

**Problem:** Server throws `BITRIX24_WEBHOOK_URL is required in production mode`

**Solution:** Set `BITRIX24_MODE=mock` explicitly:
```bash
BITRIX24_MODE=mock pnpm run dev
```

**Problem:** Server throws `REDIS_URL environment variable is required`

**Solution:** Set Redis URL (even if Redis not running - graceful fallback):
```bash
REDIS_URL=redis://localhost:6379 pnpm run dev
```

**Problem:** Products not showing

**Solution:** Check terminal logs for [MOCK] messages. If missing, mode is not set correctly.
