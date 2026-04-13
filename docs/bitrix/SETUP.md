# Bitrix24 Setup Guide

Step-by-step instructions for configuring Bitrix24 integration with Belledar.

---

## Prerequisites

- Bitrix24 account (free or paid plan)
- Administrator access to Bitrix24 portal
- Basic understanding of REST API concepts

---

## Step 1: Create Incoming Webhook (для вызовов из вашего приложения в Bitrix24)

**What:** Incoming webhook allows your SvelteKit app to make REST API calls to Bitrix24.

**Important:** Webhooks can be created by any user, but require a Bitrix24 Marketplace subscription.

### 1.1 Access Developer Resources Section

Detailed navigation path:

1. **Login to Bitrix24** → Open your Bitrix24 portal (`https://yourcompany.bitrix24.ru`)
2. **Top menu** → Click **"Приложения"** (Applications)
3. **Dropdown menu** → Select **"Разработчикам"** (Developer resources)
4. **Tabs** → Click on **"Готовые сценарии"** (Ready-made scenarios)
5. **Section** → Scroll to **"Другое"** (Other)
6. **Click** → **"Входящий вебхук"** (Incoming webhook)

**Alternative path:**
- Top menu → **Settings icon (⚙️)** → **"Разработчикам"** → **"Готовые сценарии"** → **"Другое"** → **"Входящий вебхук"**

### 1.2 Configure Webhook Settings

In the webhook creation form, you'll see several sections:

**A) Webhook Name (Название вебхука)**
- Set descriptive name: `Belledar Shop Integration`
- This helps identify the webhook later in the integrations list

**B) REST API Request Generator (Генератор REST-запросов)**
- This is a tool to test methods, but you can skip it for now
- It shows available REST API methods and their parameters
- You can download PHP code examples from here

**C) Access Rights (Настройка прав)**

Select the following permissions (checkboxes):

**Catalog (Каталог):**
- ✅ `catalog` — Доступ к каталогу продукции (Product catalog access)
  - Required for: `catalog.product.list`, `catalog.product.get`, `catalog.section.list`

**Sales (Продажи):**
- ✅ `sale` — Управление заказами (Order management)
  - Required for: `sale.order.add`, `sale.order.get`

**CRM (опционально):**
- ⬜ `crm` — Доступ к CRM (CRM access)
  - Only needed if you plan to sync orders with CRM deals
  - Can be added later if needed

**Currency (Валюты):**
- ✅ `crm` — Needed for `crm.currency.list` to fetch currency codes

**D) URL for REST API Calls (Вебхук для вызова REST API)**
- This field shows the generated webhook URL
- Format: `https://yourcompany.bitrix24.ru/rest/USER_ID/SECRET_CODE/`
- This URL is **confidential** — treat it like a password

### 1.3 Test the Webhook

Before saving, you can test the webhook:

1. Click **"Выполнить"** (Execute) button
2. Select a test method like `catalog.product.list`
3. Check the response in the results panel
4. Verify that you see products or an empty array (if catalog is empty)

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

**What:** Outgoing webhook allows Bitrix24 to send HTTP POST requests to your server when events occur (product updates, category changes, etc.). This enables real-time cache invalidation.

**Important:** 
- Outgoing webhooks require an **active commercial license** in on-premise versions
- Won't work on demo accounts
- Your server must be publicly accessible (not `localhost`)

### 2.1 Access Outgoing Webhook Settings

Detailed navigation path:

1. **Login to Bitrix24** → Open your portal
2. **Top menu** → Click **"Приложения"** (Applications)
3. **Dropdown** → **"Разработчикам"** (Developer resources)
4. **Tabs** → Click **"Готовые сценарии"** (Ready-made scenarios)
5. **Section** → Scroll to **"Другое"** (Other)
6. **Click** → **"Исходящий вебхук"** (Outgoing webhook)

**Alternative:** Settings → Developer resources → Ready-made scenarios → Other → Outgoing webhook

### 2.2 Configure Outgoing Webhook

**A) Webhook Name (Название вебхука)**
- Set descriptive name: `Belledar Cache Invalidation`

**B) Handler URL (URL обработчика)**

**Production:**
```
https://belledar.com/api/webhooks/bitrix
```

**For local development (using ngrok):**
```bash
# Install ngrok
brew install ngrok  # macOS
# or download from https://ngrok.com/

# Start tunnel to your dev server
ngrok http 5674

# Output will show:
# Forwarding  https://abc123xyz.ngrok-free.app -> http://localhost:5674

# Use the HTTPS URL in webhook settings:
https://abc123xyz.ngrok-free.app/api/webhooks/bitrix
```

**Important ngrok notes:**
- Free tier: URL changes on every restart
- Paid tier: Get permanent subdomain (`https://belledar.ngrok.io`)
- Alternative: Use Cloudflare Tunnel, localtunnel, or deploy to staging

**C) Event Selection (Выбрать события)**

Select **catalog** events for real-time cache invalidation:

**Product events:**
- ✅ `ONCRM_PRODUCT_UPDATE` or `CATALOG.PRODUCT.UPDATE` — Product updated
  - Triggers when: name, price, image, description, availability changed
  - Cache invalidation: `products:*` pattern
- ✅ `ONCRM_PRODUCT_DELETE` or `CATALOG.PRODUCT.DELETE` — Product deleted
  - Triggers when: product removed from catalog
  - Cache invalidation: `products:*` and specific product key
- ✅ `ONCRM_PRODUCT_ADD` or `CATALOG.PRODUCT.ADD` — Product created
  - Triggers when: new product added
  - Cache invalidation: `products:*` (lists only)

**Category events:**
- ✅ `CATALOG.SECTION.UPDATE` — Category updated
  - Triggers when: category name, sort order, parent changed
  - Cache invalidation: `categories:*` pattern
- ✅ `CATALOG.SECTION.DELETE` — Category deleted
  - Triggers when: category removed
  - Cache invalidation: `categories:*` pattern
- ✅ `CATALOG.SECTION.ADD` — Category created
  - Triggers when: new category added
  - Cache invalidation: `categories:*` pattern

**Note:** Event names may differ between cloud and on-premise versions. Check the event dropdown in your Bitrix24 console.

**D) HTTP Method**
- Select: **POST**

**E) Authentication Token**

Bitrix24 automatically generates a token when you save the webhook. This token will be sent in the webhook payload:

```json
{
  "event": "CATALOG.PRODUCT.UPDATE",
  "data": { ... },
  "auth": {
    "application_token": "abc123def456..."
  }
}
```

However, for better security, we use a **custom header** approach.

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

**Important:** Bitrix24 has a unified product catalog for both CRM and online stores. When you add products here, they become available in both systems.

### 4.1 Access Product Catalog

Two ways to access the catalog:

**Option A (via Sites & Stores):**
1. **Top menu** → **"Сайты и Магазины"** (Sites and Stores)
2. **Section** → **"Товары и Склады"** (Products and Warehouses)
3. **Click** → **"Каталог товаров"** (Product catalog)

**Option B (via CRM):**
1. **Top menu** → **"CRM"**
2. **Section** → **"Товары и Склады"** (Products and Warehouses)
3. **Click** → **"Каталог товаров"** (Product catalog)

### 4.2 Create Product Categories (Sections / Разделы)

**BEFORE adding products**, create categories to organize them.

**Navigation:**
1. Open **"Каталог товаров"** (Product catalog)
2. Click on the **⚙️ icon** next to **"Создать"** (Create) button
3. Select **"Раздел"** (Section)

**Create category form:**

**General tab (Общее):**
- **Название раздела** (Section name): e.g., `Мебель` (Furniture)
- **Символьный код** (Symbolic code): `furniture` (auto-generated, Latin only)
- **Описание** (Description): Optional text description
- **Родительский раздел** (Parent section): Leave empty for top-level, or select parent for subcategory
- **Активность** (Active): ✅ Check to make visible
- **Сортировка** (Sort): Number for ordering (100, 200, 300...)

**Example hierarchy to create:**

```
Мебель (Furniture) [100]
├── Стулья (Chairs) [110]
├── Столы (Tables) [120]
├── Диваны (Sofas) [130]
└── Шкафы (Cabinets) [140]

Декор (Decor) [200]
├── Подушки (Pillows) [210]
├── Пледы (Blankets) [220]
└── Вазы (Vases) [230]
```

**To create subcategories:**
1. Create parent category first (e.g., `Мебель`)
2. Create child category
3. In **"Родительский раздел"** field, select the parent (e.g., `Мебель`)
4. Save

### 4.3 Create Product Properties (Optional but Recommended)

Product properties allow you to add custom fields like Color, Material, Size.

**Navigation:**
1. **Сайты и Магазины** → **"Товары и Склады"** → **"Настройки"** (Settings)
2. Click **"Товарный каталог"** (Product catalog) section
3. Select **"Свойства товаров"** (Product properties)
4. Click **"Создать"** (Create)

**Common properties for furniture store:**

**A) Color (Цвет)**
- **Название**: Цвет
- **Символьный код**: `COLOR` (Latin only!)
- **Тип**: Список (List)
- **Значения**: Белый, Черный, Коричневый, Серый
- ✅ **Показывать в интернет-магазине** (Show in online store)
- ✅ **Значения участвуют в поиске** (Values participate in search)
- ✅ **Активность** (Active)

**B) Material (Материал)**
- **Название**: Материал
- **Символьный код**: `MATERIAL`
- **Тип**: Список (List)
- **Значения**: Дерево, Металл, Ткань, Кожа, Пластик

**C) Dimensions (Размеры)**
- **Название**: Размеры (Ш×Г×В)
- **Символьный код**: `DIMENSIONS`
- **Тип**: Строка (String)
- Example value: `80×60×75 см`

**D) Brand (Бренд)**
- **Название**: Бренд
- **Символьный код**: `BRAND`
- **Тип**: Список (List)
- **Значения**: IKEA, Mebelshop, Custom, etc.

**Property settings to enable:**
- ✅ **Обязательное** (Required) — only for critical fields
- ✅ **Множественное** (Multiple) — if user can select multiple values
- ✅ **Показать в фильтре каталога товаров** (Show in catalog filter)
- ✅ **Участвует в поиске** (Participates in search)

### 4.4 Add Products

Now you can add products to your catalog.

**Navigation:**
1. Open **"Каталог товаров"** (Product catalog)
2. Select a category/section (or stay at root level)
3. Click **"Создать"** (Create) button

**Product form fields:**

**Main tab (Основное):**

**Required fields:**
- ✅ **Название** (Name): Product name, e.g., `Современный деревянный стул`
- ✅ **Цена** (Price): e.g., `15000` (Bitrix will add currency)
- ✅ **Раздел** (Section): Select category, e.g., `Мебель → Стулья`

**Important fields:**
- **Активность** (Active): ✅ Must be checked for product to be visible in API
- **Доступен для покупки** (Available for purchase): ✅ Check for e-commerce
- **Артикул** (Article/SKU): Optional, e.g., `CHAIR-001`
- **Символьный код** (Symbolic code): URL-friendly code, e.g., `sovremennyy-stul`

**Images:**
- **Детальная картинка** (Detail picture): Main product image (DETAIL_PICTURE field)
  - Click **"Загрузить"** (Upload) and select image file
  - Recommended: 1200×1200px, JPG/PNG
  - Max size: Usually 5-10MB (check your plan limits)
- **Картинка анонса** (Preview picture): Thumbnail for lists (PREVIEW_PICTURE field)
  - Can auto-generate from detail picture
  - Recommended: 400×400px

**Descriptions:**
- **Детальное описание** (Detail description): Full product description with HTML
- **Описание для анонса** (Preview description): Short description for lists

**Properties tab (Свойства):**
- Fill in custom properties you created earlier (Color, Material, etc.)

**Prices tab (Цены):**
- **Базовая цена** (Base price): Already set in main tab
- **Старая цена** (Old price): For showing discounts
- **Валюта** (Currency): RUB, USD, EUR (set in catalog settings)

**Variations (for products with options):**

If your product has variations (e.g., different colors, sizes), you can create them:

1. In product form, go to **"Торговые предложения"** (Trade offers) tab
2. Click **"Добавить вариацию"** (Add variation)
3. Each variation can have:
   - Its own price
   - Its own images
   - Different property values (color, size)
   - Separate stock quantity

**Example product: Chair with 3 color variations:**
- Base product: `Современный деревянный стул`
- Variation 1: Белый (White) — price: 15000
- Variation 2: Черный (Black) — price: 16000
- Variation 3: Коричневый (Brown) — price: 15500

### 4.5 Import Products in Bulk (Optional)

If you have many products, you can import them via CSV:

**Navigation:**
1. **Каталог товаров** → Click **⚙️** icon (top right)
2. Select **"Импорт"** (Import)
3. Choose **"CSV файл"** (CSV file)
4. Download template, fill it, upload

**CSV format example:**
```csv
ID,NAME,PRICE,SECTION,ACTIVE,DETAIL_PICTURE_URL
1,"Modern Chair",15000,"Furniture/Chairs",Y,https://example.com/chair1.jpg
2,"Wooden Table",35000,"Furniture/Tables",Y,https://example.com/table1.jpg
```

**Import rights:**
- Only administrators and users with "Import/Export products" permission can import
- Check in: Settings → Access rights → CRM → Products

### 4.6 Test API Access from Your Application

After creating products, test that your webhook can fetch them:

**Test 1: Fetch product list**
```bash
cd app
pnpm run bitrix:test

# Or manually:
node -e "
require('dotenv/config');
const url = process.env.BITRIX24_WEBHOOK_URL + 'catalog.product.list.json';
fetch(url).then(r => r.json()).then(d => {
  console.log('Products found:', d.total);
  console.log('First product:', d.result[0]);
});
"
```

**Expected output:**
```json
{
  "result": [
    {
      "id": "1",
      "iblockId": 14,
      "name": "Современный деревянный стул",
      "code": "sovremennyy-stul",
      "active": "Y",
      "price": 15000,
      "currency": "RUB",
      "detailPicture": {
        "id": "123",
        "src": "https://yourcompany.bitrix24.ru/upload/iblock/abc/chair.jpg"
      }
    }
  ],
  "total": 1,
  "time": { ... }
}
```

**Test 2: Fetch categories**
```bash
node -e "
require('dotenv/config');
const url = process.env.BITRIX24_WEBHOOK_URL + 'catalog.section.list.json';
fetch(url).then(r => r.json()).then(d => {
  console.log('Categories found:', d.total);
  d.result.forEach(cat => console.log('-', cat.name, '(ID:', cat.id + ')'));
});
"
```

**Test 3: Create test order**
```bash
node -e "
require('dotenv/config');
const url = process.env.BITRIX24_WEBHOOK_URL + 'sale.order.add.json';
const body = JSON.stringify({
  fields: {
    lid: 's1',
    personTypeId: 1,
    currency: 'RUB',
    userId: 1,
    price: 15000
  }
});
fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
  .then(r => r.json())
  .then(d => console.log('Order created:', d.result.order.id));
"
```

### 4.7 Verify Data Structure

Check that your products have all required fields for the application:

**Required fields:**
- ✅ `id` — Product ID
- ✅ `name` — Product name
- ✅ `price` or `purchasingPrice` — Price value
- ✅ `currency` — Currency code (RUB, USD, EUR)
- ✅ `active` = "Y" — Must be active
- ⚠️ `detailPicture` — Image object (at least one product should have it for testing)

**Optional but recommended:**
- `detailText` — Description
- `previewPicture` — Thumbnail
- `section` or `sectionId` — Category assignment

**Check missing fields:**
```bash
cd app
node scripts/bitrix-test-connection.mjs | grep -E '(DETAIL_PICTURE|PRICE|ACTIVE)'
```

If products don't have images, they will display placeholder (`/images/placeholder.jpg`).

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

# Trade catalog product iblock (must match productIblockId from catalog.catalog.list for your store)
BITRIX24_CATALOG_IBLOCK_ID=23

# Redis
REDIS_URL=redis://default:password@host:6379

# Optional
BITRIX24_RATE_LIMIT_MS=500
CACHE_TTL_PRODUCTS=900
```

Set `BITRIX24_CATALOG_IBLOCK_ID` to the **`productIblockId`** value from `catalog.catalog.list` for the catalog you use for storefront products (not necessarily the same as `iblockId` on that row). Run `cd app && pnpm run bitrix:test` to print trade catalogs and a sample product list using your current env.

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
