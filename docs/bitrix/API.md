# Bitrix24 API Reference

Complete API reference for Belledar's Bitrix24 integration.

---

## Authentication

All API calls use the webhook URL:

```
https://yourcompany.bitrix24.com/rest/USER_ID/CODE/METHOD
```

**Example:**
```bash
curl "https://acme.bitrix24.com/rest/123/abc/catalog.product.list"
```

---

## Product images (storefront)

1. **Default**: `catalog.product.list` / `catalog.product.get` return `detailPicture` with `SRC`. When `SRC` is already an absolute `https://` URL, the storefront uses it in `img` tags as-is.
2. **Relative `SRC`**: Set `BITRIX24_PUBLIC_ORIGIN` to your portal origin, or rely on the origin parsed from `BITRIX24_WEBHOOK_URL`, so paths like `/upload/...` become absolute URLs server-side.
3. **BFF proxy**: Set `BITRIX24_MEDIA_PROXY` to `0`, `false`, `no`, or `off` to disable. When **`BITRIX24_MODE=production`** and the variable is unset, the proxy is **on** by default so `<img>` uses `/api/bitrix/media?productId=…&fileId=…&fieldName=…`. The handler calls `catalog.product.download` with the incoming webhook. Retail prices are merged from **`catalog.price.list`** in the catalog slice (see `.env.template` for optional `BITRIX24_PRICE_*`).

---

## Catalog Methods

### catalog.catalog.list

Lists trade catalogs. Use it to confirm which **`productIblockId`** (product catalog iblock) matches `BITRIX24_CATALOG_IBLOCK_ID` in `.env`. The value in CRM “catalog URL” (`/shop/catalog/N`) may be the offers iblock, not the product iblock.

**Endpoint:** `catalog.catalog.list`

**Example:**

```typescript
await sdk.callMethod('catalog.catalog.list', {
  select: ['id', 'name', 'iblockId', 'productIblockId', 'lid'],
  start: 0
});
```

Response includes `result.catalogs[]` with `productIblockId` per [Bitrix catalog_catalog](https://apidocs.bitrix24.com/api-reference/catalog/catalog/).

---

### catalog.product.list

Get list of products with filters and pagination.

**Endpoint:** `catalog.product.list`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `select` | array | No | Fields to return (default: all) |
| `filter` | object | No | Filter conditions (`iblockId` required; use `active`, not `ACTIVE`) |
| `order` | object | No | Sort, e.g. `{ sort: 'desc' }`, `{ purchasingPrice: 'asc' }` |
| `start` | number | No | Pagination offset (default: 0) |
| `limit` | number | No | Items per page (max: 50, default: 50) |

**Example Request:**

```typescript
// lib/server/bitrix24/catalog.ts
import { sdk } from './client';

export async function getProducts(params: {
  page?: number;
  limit?: number;
  categoryId?: string | null;
}) {
  const { page = 1, limit = 50, categoryId } = params;
  const start = (page - 1) * limit;

  const filter: Record<string, unknown> = { iblockId: 23, active: 'Y' };
  if (categoryId) {
    filter.iblockSectionId = categoryId;
  }

  const response = await sdk.callMethod('catalog.product.list', {
    select: ['id', 'name', 'iblockId', 'active', 'detailPicture', 'iblockSectionId', 'purchasingPrice', 'sort'],
    filter,
    order: { sort: 'desc' },
    start,
    limit
  });

  return response.result.map(transformProduct);
}

function transformProduct(bitrixProduct: any): Product {
  return {
    id: bitrixProduct.ID,
    name: bitrixProduct.NAME,
    price: parseFloat(bitrixProduct.PRICE || 0),
    image: bitrixProduct.DETAIL_PICTURE?.SRC || '/images/placeholder.jpg',
    categoryId: bitrixProduct.SECTION_ID,
    active: bitrixProduct.ACTIVE === 'Y',
    slug: slugify(bitrixProduct.NAME)
  };
}
```

**Response:**

```json
{
  "result": [
    {
      "ID": "12345",
      "NAME": "Modern Chair",
      "PRICE": "299.99",
      "DETAIL_PICTURE": {
        "ID": "456",
        "SRC": "https://cdn.bitrix24.com/b12345/upload/..."
      },
      "SECTION_ID": "10",
      "ACTIVE": "Y"
    }
  ],
  "total": 150,
  "next": 50
}
```

**Caching:**

```typescript
// Cached for 15 minutes
const cacheKey = `products:list:page:${page}:category:${categoryId || 'all'}`;
await redis.setex(cacheKey, 900, JSON.stringify(products));
```

---

### catalog.product.get

Get single product by ID.

**Endpoint:** `catalog.product.get`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `id` | string | Yes | Product ID |

**Example:**

```typescript
export async function getProductById(id: string): Promise<Product> {
  const cacheKey = `product:${id}`;
  
  // Check cache
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  // Fetch from Bitrix24
  const response = await sdk.callMethod('catalog.product.get', {
    id
  });

  const product = transformProduct(response.result);
  
  // Cache for 30 minutes
  await redis.setex(cacheKey, 1800, JSON.stringify(product));
  
  return product;
}
```

**Response:**

```json
{
  "result": {
    "ID": "12345",
    "NAME": "Modern Chair",
    "DETAIL_TEXT": "Elegant modern chair made from solid oak...",
    "PRICE": "299.99",
    "QUANTITY": 15,
    "DETAIL_PICTURE": {...},
    "PROPERTIES": {
      "MATERIAL": "Oak wood",
      "COLOR": "Natural",
      "DIMENSIONS": "45x50x80 cm"
    }
  }
}
```

---

### catalog.section.list

Get category tree.

**Endpoint:** `catalog.section.list`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `select` | array | No | Fields to return |
| `filter` | object | No | Filter conditions |

**Example:**

```typescript
export async function getCategories(): Promise<Category[]> {
  const cacheKey = 'categories:tree';
  
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  const response = await sdk.callMethod('catalog.section.list', {
    select: ['id', 'name', 'iblockSectionId', 'active', 'code'],
    filter: { iblockId: 23, active: 'Y' }
  });

  const categories = response.result.map((section: any) => ({
    id: section.ID,
    name: section.NAME,
    parentId: section.IBLOCK_SECTION_ID || null,
    slug: slugify(section.NAME),
    active: section.ACTIVE === 'Y'
  }));

  // Cache for 60 minutes
  await redis.setex(cacheKey, 3600, JSON.stringify(categories));
  
  return categories;
}
```

**Response:**

```json
{
  "result": [
    {
      "ID": "1",
      "NAME": "Furniture",
      "IBLOCK_SECTION_ID": null,
      "ACTIVE": "Y"
    },
    {
      "ID": "10",
      "NAME": "Chairs",
      "IBLOCK_SECTION_ID": "1",
      "ACTIVE": "Y"
    }
  ]
}
```

---

## Order Methods

### sale.order.add

Create new order in Bitrix24.

**Endpoint:** `sale.order.add`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `LID` | string | Yes | Site ID (usually 's1') |
| `PERSON_TYPE_ID` | number | Yes | Person type (1 = individual, 2 = company) |
| `USER_ID` | number | No | User ID (null for guest orders) |
| `BASKET_ITEMS` | array | Yes | Order items |
| `PROPERTIES` | object | No | Order properties (address, phone, etc.) |

**Example:**

```typescript
// lib/server/bitrix24/orders.ts
export async function createOrder(params: {
  items: Array<{ productId: string; quantity: number; price: number }>;
  address: string;
  phone: string;
  email?: string;
}) {
  const { items, address, phone, email } = params;

  const response = await sdk.callMethod('sale.order.add', {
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
```

**Request Body:**

```json
{
  "LID": "s1",
  "PERSON_TYPE_ID": 1,
  "USER_ID": null,
  "BASKET_ITEMS": [
    {
      "PRODUCT_ID": "12345",
      "QUANTITY": 2,
      "PRICE": 299.99,
      "CURRENCY": "USD"
    }
  ],
  "PROPERTIES": {
    "ADDRESS": "123 Main St, Apt 4B, New York, NY 10001",
    "PHONE": "+1 (555) 123-4567",
    "EMAIL": "customer@example.com"
  }
}
```

**Response:**

```json
{
  "result": {
    "order": {
      "ID": "789",
      "STATUS_ID": "N",
      "DATE_INSERT": "2026-03-15T10:30:00",
      "PRICE": 599.98,
      "CURRENCY": "USD"
    }
  }
}
```

---

### sale.order.get

Get order details and status.

**Endpoint:** `sale.order.get`

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `ID` | string | Yes | Order ID |

**Example:**

```typescript
export async function getOrderStatus(orderId: string) {
  const response = await sdk.callMethod('sale.order.get', {
    ID: orderId
  });

  return {
    id: response.result.order.ID,
    status: response.result.order.STATUS_ID,
    statusName: getStatusName(response.result.order.STATUS_ID),
    price: parseFloat(response.result.order.PRICE),
    dateInsert: response.result.order.DATE_INSERT
  };
}

function getStatusName(statusId: string): string {
  const statuses: Record<string, string> = {
    'N': 'New',
    'P': 'Processing',
    'F': 'Completed',
    'D': 'Cancelled'
  };
  return statuses[statusId] || 'Unknown';
}
```

**Response:**

```json
{
  "result": {
    "order": {
      "ID": "789",
      "STATUS_ID": "P",
      "PRICE": "599.98",
      "DATE_INSERT": "2026-03-15T10:30:00",
      "BASKET": [
        {
          "PRODUCT_ID": "12345",
          "NAME": "Modern Chair",
          "QUANTITY": 2,
          "PRICE": "299.99"
        }
      ]
    }
  }
}
```

---

## Batch Requests

For better performance, use batch requests to fetch multiple resources:

**Example:**

```typescript
export async function getProductsWithCategories() {
  const response = await sdk.callBatch({
    products: ['catalog.product.list', { filter: { iblockId: 23, active: 'Y' }, order: { sort: 'desc' }, start: 0, limit: 50 }],
    categories: ['catalog.section.list', { filter: { iblockId: 23, active: 'Y' } }]
  });

  return {
    products: response.result.products.map(transformProduct),
    categories: response.result.categories.map(transformCategory)
  };
}
```

**Benefits:**
- ✅ Single HTTP request instead of 2
- ✅ Faster response time
- ✅ Counts as 1 request for rate limiting

---

## Error Handling

### Standard Error Response

```json
{
  "error": "ERROR_CODE",
  "error_description": "Human-readable error message"
}
```

### Common Errors

| Error Code | HTTP Status | Meaning | Solution |
|------------|-------------|---------|----------|
| `QUERY_LIMIT_EXCEEDED` | 429 | Rate limit exceeded | Wait 60s, implement exponential backoff |
| `ACCESS_DENIED` | 403 | Insufficient permissions | Check webhook permissions in Bitrix24 |
| `NOT_FOUND` | 404 | Resource not found | Verify product/order ID |
| `INVALID_REQUEST` | 400 | Invalid parameters | Check API docs for required fields |

### Implementation

```typescript
// lib/server/bitrix24/client.ts
export async function callWithRetry(
  method: string,
  params: object,
  attempts = 0
): Promise<any> {
  try {
    return await sdk.callMethod(method, params);
  } catch (error: any) {
    if (error.status === 429 && attempts < 3) {
      // Rate limit: exponential backoff
      const delay = Math.min(1000 * 2 ** attempts, 10000);
      await sleep(delay);
      return callWithRetry(method, params, attempts + 1);
    } else if (error.status >= 500 && attempts === 0) {
      // Server error: retry once
      await sleep(1000);
      return callWithRetry(method, params, attempts + 1);
    } else {
      throw new Error(`Bitrix24 API error: ${error.message}`);
    }
  }
}
```

---

## Rate Limiting

**Strategy:**

```typescript
// lib/server/utils/rate-limit.ts
const RATE_LIMIT_MS = 500; // 500ms between calls
let lastCallTime = 0;

export async function rateLimitedCall<T>(fn: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const timeSinceLastCall = now - lastCallTime;
  
  if (timeSinceLastCall < RATE_LIMIT_MS) {
    await sleep(RATE_LIMIT_MS - timeSinceLastCall);
  }
  
  lastCallTime = Date.now();
  return fn();
}
```

---

## TypeScript Types

```typescript
// lib/server/bitrix24/types.ts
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
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  categoryId: string;
  active: boolean;
  slug: string;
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

export interface BitrixOrder {
  order: {
    ID: string;
    STATUS_ID: string;
    PRICE: string;
    DATE_INSERT: string;
  };
}

export interface Order {
  id: string;
  status: string;
  statusName: string;
  price: number;
  dateInsert: string;
}
```

---

## Complete Example: Product Page

```typescript
// app/src/routes/product/[slug]/+page.server.ts
import * as catalog from '$lib/server/bitrix24/catalog';
import { error } from '@sveltejs/kit';

export async function load({ params }) {
  try {
    // Find product by slug
    const products = await catalog.getProducts({ limit: 1000 });
    const product = products.find(p => p.slug === params.slug);
    
    if (!product) {
      throw error(404, 'Product not found');
    }
    
    // Get full product details
    const productDetail = await catalog.getProductById(product.id);
    
    // Get related products from same category
    const relatedProducts = await catalog.getProducts({
      categoryId: product.categoryId,
      limit: 4
    });
    
    return {
      product: productDetail,
      relatedProducts: relatedProducts.filter(p => p.id !== product.id)
    };
  } catch (err) {
    console.error('Failed to load product:', err);
    throw error(500, 'Failed to load product');
  }
}
```

---

## Resources

- **Bitrix24 REST API Docs:** https://apidocs.bitrix24.com/
- **Catalog Methods:** https://apidocs.bitrix24.com/api-reference/catalog/
- **Sale Methods:** https://apidocs.bitrix24.com/api-reference/sale/
- **SDK Repository:** https://github.com/bitrix24/b24jssdk
