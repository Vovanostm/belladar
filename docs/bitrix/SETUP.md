# Bitrix24 Setup Guide

Step-by-step instructions for configuring Bitrix24 integration with Belledar.

---

## Prerequisites

- Bitrix24 account (free or paid plan)
- Administrator access to Bitrix24 portal
- Basic understanding of REST API concepts

---

## Step 1: Create Incoming Webhook (для вызовов из вашего приложения в Bitrix24)

**What:** Allows your SvelteKit app to make REST API calls to Bitrix24.

### 1.1 Access Webhook Settings

1. Log in to Bitrix24 admin panel
2. Click **Настройки** (Settings) → **Разработчикам** (Developers)
3. Select **Входящие вебхуки** (Incoming webhooks)
4. Click **Добавить вебхук** (Add webhook)

### 1.2 Configure Webhook Permissions

Select the following permissions:

**Catalog (Каталог):**
- ✅ `catalog` — Доступ к каталогу продукции (Product catalog access)

**CRM:**
- ✅ `crm` — Доступ к CRM (CRM access) — only if using CRM for orders

**Sales (Продажи):**
- ✅ `sale` — Управление заказами (Order management)

**Common (Общее):**
- ✅ `entity` — Доступ к сущностям (Entity access)

### 1.3 Copy Webhook URL

After creating, you'll see a URL like:

```
https://yourcompany.bitrix24.com/rest/123/abc123def456/
```

**Important:** Copy the **entire URL including trailing slash**.

### 1.4 Add to Environment Variables

Open your `.env` file and add:

```env
BITRIX24_WEBHOOK_URL=https://yourcompany.bitrix24.com/rest/123/abc123def456/
```

**Security:**
- ⚠️ Never commit this URL to git
- ⚠️ Keep it secret like a password
- ⚠️ Regenerate if exposed

---

## Step 2: Create Outgoing Webhook (для уведомлений от Bitrix24 к вашему приложению)

**What:** Bitrix24 sends HTTP POST to your server when events occur (product updates, etc.).

### 2.1 Access Outgoing Webhook Settings

1. Bitrix24 admin → **Настройки** → **Разработчикам**
2. Select **Исходящие вебхуки** (Outgoing webhooks)
3. Click **Добавить обработчик** (Add handler)

### 2.2 Configure Handler

**Handler URL:**
```
https://your-domain.com/api/webhooks/bitrix
```

**For local development (use ngrok):**
```bash
# Install ngrok: brew install ngrok
ngrok http 5674

# Use the HTTPS URL:
https://abc123.ngrok.io/api/webhooks/bitrix
```

**Events to subscribe:**

- ✅ `CATALOG.PRODUCT.ADD` — Product created
- ✅ `CATALOG.PRODUCT.UPDATE` — Product updated
- ✅ `CATALOG.PRODUCT.DELETE` — Product deleted
- ✅ `CATALOG.SECTION.ADD` — Category created
- ✅ `CATALOG.SECTION.UPDATE` — Category updated
- ✅ `CATALOG.SECTION.DELETE` — Category deleted

**HTTP Method:** POST

**Authentication:** Custom header

### 2.3 Add Authentication Header

In webhook settings, add custom header:

**Header name:** `X-Webhook-Secret`  
**Header value:** Generate random secret:

```bash
openssl rand -hex 32
```

Example output: `7f3a9b2c...` (64-character hex string)

### 2.4 Add Secret to Environment

```env
BITRIX24_WEBHOOK_SECRET=7f3a9b2c4e1d8f0a6b3c9d2e5f7a8b1c3d4e6f8a0b2c4d6e8f0a2b4c6d8e0f2a4
```

### 2.5 Test Webhook

1. Save webhook in Bitrix24
2. Update any product in Bitrix24 catalog
3. Check your server logs for webhook POST request
4. Verify cache was cleared: `redis-cli KEYS products:*` (should be empty)

---

## Step 3: Setup Redis Cache

### Option 1: Upstash (Recommended for Vercel/Cloudflare)

1. Go to https://console.upstash.com
2. Click **Create Database**
3. Select region closest to your server
4. Copy **UPSTASH_REDIS_REST_URL**

Add to `.env`:
```env
REDIS_URL=redis://default:YOUR_PASSWORD@YOUR_HOST.upstash.io:6379
```

### Option 2: Vercel KV (если уже используете Vercel)

1. Vercel dashboard → your project → **Storage** tab
2. Click **Create Database** → **KV**
3. Copy environment variables (will be auto-added to Vercel)

For local development, download `.env.local`:
```bash
vercel env pull .env.local
```

### Option 3: Redis Cloud (для продакшн-проектов)

1. Go to https://redis.com/try-free/
2. Create account and database
3. Copy connection URL

Add to `.env`:
```env
REDIS_URL=redis://default:password@redis-12345.cloud.redislabs.com:12345
```

### Test Redis Connection

```bash
cd app
node -e "
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);
redis.ping().then(r => console.log('Redis OK:', r));
"
```

Expected output: `Redis OK: PONG`

---

## Step 4: Configure Product Catalog in Bitrix24

### 4.1 Create Information Block (Инфоблок)

If you don't have a product catalog yet:

1. Bitrix24 → **Магазин** (Shop) → **Каталог** (Catalog)
2. Click **Добавить инфоблок** (Add iBlock)
3. Configure:
   - **Name:** Furniture Catalog
   - **Code:** `furniture_catalog`
   - **Type:** Catalog

### 4.2 Add Products

1. Go to your catalog
2. Click **Добавить товар** (Add product)
3. Fill in:
   - **Name** (обязательное поле)
   - **Price** (цена)
   - **Image** (изображение)
   - **Description** (описание)
   - **Section** (категория)
4. Set **ACTIVE = Y** (активен)

### 4.3 Create Categories (Sections)

1. Catalog → **Разделы** (Sections)
2. Add hierarchy:
   ```
   Furniture
   ├── Chairs
   ├── Tables
   └── Sofas
   ```

### 4.4 Test API Access

Test that webhook can fetch products:

```bash
cd app
node -e "
const url = process.env.BITRIX24_WEBHOOK_URL + 'catalog.product.list?start=0';
fetch(url).then(r => r.json()).then(console.log);
"
```

Expected output:
```json
{
  "result": [
    {
      "ID": "1",
      "NAME": "Modern Chair",
      "PRICE": 299.99,
      "ACTIVE": "Y"
    }
  ],
  "total": 50
}
```

---

## Step 5: Update Architecture Docs (Optional)

If your team needs updated documentation:

1. Review `prd/ARCHITECTURE.md` — verify Bitrix24 integration section
2. Review `prd/DATA_MODEL.md` — note PostgreSQL removed
3. Check `docs/plans/2026-03-15-bitrix24-simplified-integration-design.md`

---

## Step 6: Verify Complete Setup

### Checklist

- [ ] Incoming webhook created, URL added to `.env`
- [ ] Outgoing webhook configured with secret header
- [ ] Redis database created and connection tested
- [ ] Product catalog configured in Bitrix24
- [ ] At least 5 test products added (with images and prices)
- [ ] Test API call returns products
- [ ] Webhook test: update product → cache cleared

### Environment Variables Summary

Your `.env` should have:

```env
# Bitrix24 API
BITRIX24_WEBHOOK_URL=https://yourcompany.bitrix24.com/rest/123/abc/
BITRIX24_WEBHOOK_SECRET=7f3a9b2c4e1d8f0a...

# Redis
REDIS_URL=redis://default:password@host:6379

# Optional
BITRIX24_RATE_LIMIT_MS=500
CACHE_TTL_PRODUCTS=900
```

---

## Troubleshooting

### Webhook URL returns 401 Unauthorized

**Причина:** Неправильный URL или вебхук удален.

**Решение:**
1. Проверьте формат: `https://domain.bitrix24.com/rest/USER_ID/CODE/`
2. Убедитесь, что вебхук активен в настройках Bitrix24
3. Проверьте домен: `.com` vs `.ru` vs `.eu`

### Outgoing webhook not triggering

**Причина:** URL недоступен или неправильный secret.

**Решение:**
1. Проверьте, что URL публично доступен (не `localhost`)
2. Для локальной разработки используйте ngrok
3. Проверьте совпадение `X-Webhook-Secret` в Bitrix24 и `.env`
4. Посмотрите логи вебхуков в Bitrix24: Настройки → Исходящие вебхуки → История

### Products not loading

**Причина:** Пустой каталог или неправильный IBLOCK_ID.

**Решение:**
1. Добавьте тестовые товары в Bitrix24
2. Проверьте, что `ACTIVE = Y`
3. Проверьте IBLOCK_ID в коде: `lib/server/bitrix24/catalog.ts`

### Redis connection timeout

**Причина:** Неправильный URL или файрвол.

**Решение:**
1. Проверьте формат `REDIS_URL`
2. Убедитесь, что IP разрешен в Redis Cloud whitelist
3. Для Vercel: используйте Vercel KV вместо внешнего Redis

---

## Next Steps

- **[API Reference](./API.md)** — Learn available Bitrix24 methods
- **[Webhooks Guide](./WEBHOOKS.md)** — Advanced webhook configuration
- **[Troubleshooting](./README.md#troubleshooting)** — Common issues and solutions

---

## Support

**Bitrix24 Documentation:**
- REST API: https://apidocs.bitrix24.com/
- Community: https://dev.1c-bitrix.ru/

**Project Support:**
- GitHub Issues: https://github.com/yourusername/belledar/issues
- Email: dev@belledar.com
