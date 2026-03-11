# Belledar Marketplace: Data Modeling Brainstorm

**Project**: Belledar marketplace with Bitrix24 catalog, SSR, theming, and typical e-commerce entities.

**Date**: 2026-03-12

---

## Bitrix24 Catalog Entity Mapping Reference

### Assumptions

- **Bitrix24 version**: Trade Catalog (catalog.*) is available; CRM catalog (crm.catalog.*) is legacy.
- **Incoming webhooks**: Used for server-to-server calls; no OAuth token expiration.
- **Event-driven sync**: Bitrix24 emits `CATALOG.PRODUCT.ON.ADD/UPDATE/DELETE`; outbound webhooks may require Bitrix24 Cloud/self-hosted setup.
- **Catalog structure**: Products can be simple, services, or parent products with offers (variations/SKUs).

### Bitrix24 → Belledar Entity Mapping

| Bitrix24 Entity | REST Methods | Belledar Mapping | Notes |
|-----------------|--------------|------------------|-------|
| **Catalog** | `catalog.catalog.list` | `catalog_id` (tenant/context) | Single catalog typical for one store |
| **Section** | `catalog.section.list`, `catalog.section.get` | **Category** | Hierarchical; `iblockSectionId` = parent |
| **Product (simple)** | `catalog.product.get/list` | **Product** | Direct 1:1 |
| **Product (parent)** | `catalog.product.sku.get/list` | **Product** (parent) | Parent product, no direct price |
| **Offer (variation)** | `catalog.product.offer.get/list` | **ProductVariant** | SKU, price, stock per variant |
| **Price** | `catalog.price.list`, `catalog.price.get` | **Product.price**, **ProductVariant.price** | Multiple price types (retail, wholesale) |
| **Product Image** | `catalog.productImage.*` | **Product.images[]** | Main + additional images |
| **Basket Item** | `sale.basketitem.*` | **CartItem** | Linked to order or session |
| **Order** | `sale.order.get/list/add` | **Order** | USER_ID, basket items, status |
| **User** | `user.get`, `user.current` | **User** | May sync or proxy via Bitrix |

---

## Data Model Option 1: Hybrid Sync with Local Cache (Recommended Baseline)

### Name

**Hybrid Sync with Local Cache**

### Core Entities

- **Product**: `id`, `bitrix_id`, `name`, `slug`, `description`, `status`, `catalog_id`, `section_id`, `type` (simple|parent|service), `created_at`, `updated_at`, `synced_at`
- **ProductVariant**: `id`, `product_id`, `bitrix_offer_id`, `sku`, `price`, `currency`, `quantity`, `properties` (JSON)
- **Category**: `id`, `bitrix_section_id`, `parent_id`, `name`, `slug`, `sort_order`
- **Cart**: `id`, `session_id`, `user_id` (nullable), `created_at`, `updated_at`
- **CartItem**: `id`, `cart_id`, `product_variant_id`, `quantity`, `price_snapshot`
- **Order**: `id`, `bitrix_order_id`, `user_id`, `status`, `total`, `currency`, `created_at`
- **User**: `id`, `bitrix_user_id`, `email`, `name`
- **Theme**: `id`, `tenant_id`, `name`, `config` (JSON: colors, fonts, layout)

### ER Diagram Description

```
Category (1) ──< (N) Product          [products belong to categories]
Product (1) ──< (N) ProductVariant     [parent products have offers]
Product (1) ──< (N) CartItem          [cart references variants]
Cart (1) ──< (N) CartItem             [cart has many items]
User (1) ──< (N) Cart                 [user can have carts]
User (1) ──< (N) Order                [user places orders]
Order (1) ──< (N) OrderItem           [order line items]
Theme (1) ──< (N) Tenant?             [optional: theme per tenant]
```

### Bitrix24 Sync Strategy

- **Catalog (Product, Category, Price)**: Periodic polling every 15–60 min via `catalog.product.list`, `catalog.section.list`, `catalog.price.list`; store in local DB with `bitrix_id` and `synced_at`.
- **On-demand**: Product detail page fetches fresh data from Bitrix if `synced_at` > 1h or on explicit refresh.
- **Webhook (if available)**: Outbound Bitrix webhook on `CATALOG.PRODUCT.ON.UPDATE` → invalidate cache / trigger incremental sync for that product.

### Caching Strategy

| Layer | What | TTL | Invalidation |
|-------|------|-----|--------------|
| CDN | Static product images, category pages | 24h | On sync |
| ISR (Next.js) | Product list, category pages | 60s–5min | Revalidate on demand |
| Redis | Hot products, category tree | 15min | On product/category sync |
| Client | Cart (IndexedDB), theme | Session / persistent | User action |

### Query Patterns

| Query | Approach |
|-------|----------|
| Category listing | ISR page, Redis category tree |
| Product list by category | DB + Redis, paginated |
| Product detail | DB first, Bitrix fallback if stale |
| Search | DB full-text or Algolia (see Option 4) |
| Cart | IndexedDB + optional server sync |

### Pros

- Predictable performance; local DB reduces Bitrix API load.
- Works without Bitrix outbound webhooks.
- Clear separation: Bitrix = source of truth for catalog; local DB = read-optimized cache.

### Cons

- Catalog can be up to 15–60 min stale.
- Sync job complexity; need conflict handling for concurrent updates.

### Schema Example

```sql
-- Product (denormalized for listing)
CREATE TABLE products (
  id UUID PRIMARY KEY,
  bitrix_id INT NOT NULL UNIQUE,
  name VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  section_id UUID REFERENCES categories(id),
  type VARCHAR(20) NOT NULL,  -- simple, parent, service
  price DECIMAL(12,2),       -- denormalized for simple products
  currency VARCHAR(3),
  image_url TEXT,
  status VARCHAR(20) DEFAULT 'active',
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ProductVariant (for parent products)
CREATE TABLE product_variants (
  id UUID PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id),
  bitrix_offer_id INT NOT NULL UNIQUE,
  sku VARCHAR(100),
  price DECIMAL(12,2) NOT NULL,
  quantity INT DEFAULT 0,
  properties JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Data Model Option 2: Real-Time Proxy (Minimal Local State)

### Name

**Real-Time Proxy with Minimal Local State**

### Core Entities

- **Product** (ephemeral cache): `bitrix_id`, `cached_data` (JSON), `cached_at`
- **Category** (ephemeral cache): `bitrix_section_id`, `cached_data`, `cached_at`
- **Cart**: `id`, `session_id`, `user_id`, `items` (JSON or relation)
- **Order**: `id`, `bitrix_order_id`, `user_id`, `status` — created in Bitrix, local copy for display
- **User**: `id`, `bitrix_user_id`, `email`
- **Theme**: `id`, `tenant_id`, `config` (JSON)

### ER Diagram Description

```
Cart (1) ──< (N) CartItem     [cart items reference bitrix product/offer IDs]
User (1) ──< (N) Order       [orders stored in Bitrix, local reference]
Theme (1) ── (1) Tenant       [theme per tenant]
Product/Category: No local tables; cache only (Redis/memory)
```

### Bitrix24 Sync Strategy

- **No full sync**: All catalog reads go to Bitrix REST via incoming webhook.
- **Caching**: Short TTL (1–5 min) in Redis for product/category responses.
- **Cart**: Stored locally (DB or session); on checkout, `sale.order.add` + `sale.basketitem.addCatalogProduct` to create order in Bitrix.

### Caching Strategy

| Layer | What | TTL |
|-------|------|-----|
| Redis | Product by ID, category by ID, category tree | 1–5 min |
| CDN | Product images (Bitrix URLs) | 24h |
| ISR | Category/product pages | 1–2 min |

### Query Patterns

| Query | Approach |
|-------|----------|
| Product list | Bitrix `catalog.product.list` + Redis cache |
| Product detail | Bitrix `catalog.product.get` + Redis |
| Cart | Local DB |
| Checkout | Bitrix `sale.order.add`, `sale.basketitem.addCatalogProduct` |

### Pros

- Always fresh catalog from Bitrix.
- Minimal schema; no sync jobs.
- Fast to implement.

### Cons

- Bitrix API rate limits and latency affect UX.
- No offline or degraded mode.
- Search/filtering limited to Bitrix filter capabilities.

### Schema Example

```sql
-- Minimal: Cart + Order reference
CREATE TABLE carts (
  id UUID PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  user_id UUID REFERENCES users(id),
  items JSONB NOT NULL DEFAULT '[]',  -- [{bitrix_offer_id, quantity, price}]
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY,
  bitrix_order_id INT NOT NULL UNIQUE,
  user_id UUID REFERENCES users(id),
  status VARCHAR(50),
  total DECIMAL(12,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Data Model Option 3: Full Replication with Event-Driven Sync

### Name

**Full Replication with Event-Driven Sync**

### Core Entities

Same as Option 1, plus:

- **SyncLog**: `id`, `entity_type`, `entity_id`, `bitrix_id`, `action` (create|update|delete), `payload` (JSON), `processed_at`, `error`
- **SyncState**: `entity_type`, `last_sync_at`, `last_id`, `cursor`

### ER Diagram Description

Same as Option 1, with SyncLog and SyncState for audit and idempotency.

### Bitrix24 Sync Strategy

- **Initial load**: One-time full sync via `catalog.product.list`, `catalog.section.list`, paginated.
- **Incremental**: Outbound webhooks from Bitrix (if available) on `CATALOG.PRODUCT.ON.*`, `CATALOG.SECTION.ON.*` → enqueue to job queue → apply to local DB.
- **Fallback**: Periodic delta sync using `updated_at` or `synced_at` filters if webhooks unavailable.
- **Orders**: Created in Bitrix; webhook or polling for status updates.

### Caching Strategy

| Layer | What | TTL |
|-------|------|-----|
| CDN | Images, static assets | 24h |
| ISR | Product/category pages | 5–15 min (longer, data is fresh) |
| Redis | Category tree, hot products | 30 min |
| Client | Cart (IndexedDB) | Session |

### Query Patterns

| Query | Approach |
|-------|----------|
| All catalog queries | Local DB; no Bitrix calls at read time |
| Search | Full-text on local DB or Algolia index built from DB |
| Analytics | Local DB aggregations |

### Pros

- Best read performance; no Bitrix dependency at request time.
- Enables advanced search, analytics, reporting.
- Event-driven keeps data fresh (sub-minute latency if webhooks work).

### Cons

- Requires Bitrix outbound webhooks (may need Cloud or self-hosted).
- Sync pipeline complexity; ordering, retries, idempotency.
- Storage growth; full catalog copy.

### Schema Example

```sql
-- Sync audit table
CREATE TABLE sync_log (
  id UUID PRIMARY KEY,
  entity_type VARCHAR(50) NOT NULL,  -- product, category, price
  entity_id UUID,
  bitrix_id INT NOT NULL,
  action VARCHAR(20) NOT NULL,
  payload JSONB,
  processed_at TIMESTAMPTZ,
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sync_log_entity ON sync_log(entity_type, bitrix_id);
CREATE INDEX idx_sync_log_processed ON sync_log(processed_at) WHERE processed_at IS NULL;
```

---

## Data Model Option 4: Search-First with Algolia/Elasticsearch

### Name

**Search-First with External Search Index**

### Core Entities

Same as Option 1 or 3, plus:

- **SearchIndex**: Conceptual; products/categories synced to Algolia or Elasticsearch.
- **SearchLog** (optional): `query`, `filters`, `results_count`, `user_id`, `created_at` for analytics.

### ER Diagram Description

Same as Option 1/3. Search engine holds denormalized documents; DB remains source for cart, orders, users, themes.

### Bitrix24 Sync Strategy

Same as Option 1 or 3. After local DB sync, trigger index update (webhook or batch job).

### Caching Strategy

| Layer | What | TTL |
|-------|------|-----|
| Algolia/ES | Product documents (denormalized) | Real-time on sync |
| CDN | Images | 24h |
| ISR | Category pages | 5 min |
| Redis | Facet counts, popular queries | 15 min |

### Query Patterns

| Query | Approach |
|-------|----------|
| Search | Algolia/ES; typo tolerance, facets, filters |
| Category browse | DB or precomputed category pages |
| Product detail | DB by slug/ID |
| "Similar products" | Algolia recommendations or DB |

### Pros

- Best search UX: typo tolerance, facets, instant results.
- Scales for large catalogs.
- Enables recommendations, analytics on search behavior.

### Cons

- Additional service (Algolia cost or ES ops).
- Index sync pipeline; eventual consistency with catalog.

### Schema Example

```javascript
// Algolia product document (denormalized)
{
  objectID: "prod-uuid",
  bitrix_id: 12345,
  name: "Product Name",
  slug: "product-name",
  category: "Electronics",
  category_path: ["Electronics", "Phones"],
  price: 99.99,
  currency: "USD",
  in_stock: true,
  image_url: "https://...",
  attributes: { color: "Red", size: "M" },
  _updatedAt: 1234567890
}
```

---

## Data Model Option 5: Multi-Tenant Theming with Shared Catalog

### Name

**Multi-Tenant Theming with Shared Catalog**

### Core Entities

- **Tenant**: `id`, `name`, `domain`, `bitrix_webhook_url`, `theme_id`, `config` (JSON)
- **Theme**: `id`, `name`, `config` (JSON: colors, fonts, components)
- **Product**, **Category**, **Cart**, **Order**, **User**: Same as Option 1, with `tenant_id` on tenant-specific data.

### ER Diagram Description

```
Tenant (1) ── (1) Theme              [each tenant has one theme]
Tenant (1) ──< (N) User              [users belong to tenant]
Tenant (1) ──< (N) Order             [orders per tenant]
Tenant (1) ──< (N) Cart              [carts per tenant]

Product, Category: SHARED (no tenant_id) — catalog from single Bitrix
  OR
Product, Category: tenant_id — each tenant has own Bitrix catalog
```

### Bitrix24 Sync Strategy

- **Shared catalog**: One Bitrix instance → one product/category set; `tenant_id` only on cart, order, user.
- **Per-tenant catalog**: Each tenant has own Bitrix webhook; products/categories have `tenant_id`; separate sync per tenant.

### Caching Strategy

| Layer | What | TTL |
|-------|------|-----|
| Redis | Per-tenant: `tenant:{id}:category_tree`, `tenant:{id}:theme` | 30 min |
| CDN | Product images (shared) | 24h |
| ISR | Per-tenant category pages | 5 min |

### Query Patterns

| Query | Approach |
|-------|----------|
| Tenant config | `tenants` + `themes` by domain |
| Catalog | Filter by `tenant_id` if per-tenant; no filter if shared |
| Cart/Order | Always by `tenant_id` |

### Pros

- Clear tenant isolation for orders, users, themes.
- Shared catalog reduces sync and storage if one Bitrix serves all.
- Theme override per tenant without code changes.

### Cons

- Schema complexity: shared vs per-tenant catalog decision.
- Per-tenant catalog = N sync pipelines.

### Schema Example

```sql
-- Single DB, tenant_id on tenant-specific tables
CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) NOT NULL UNIQUE,
  theme_id UUID REFERENCES themes(id),
  bitrix_webhook_url TEXT,
  config JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE themes (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  config JSONB NOT NULL  -- { primaryColor, fontFamily, layout }
);

-- Products: shared (no tenant_id) or per-tenant
CREATE TABLE products (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),  -- NULL = shared
  bitrix_id INT NOT NULL,
  -- ... rest as Option 1
);

CREATE TABLE orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  user_id UUID REFERENCES users(id),
  bitrix_order_id INT,
  -- ...
);
```

---

## Summary Matrix

| Aspect | Option 1 Hybrid | Option 2 Proxy | Option 3 Full Replication | Option 4 Search-First | Option 5 Multi-Tenant |
|--------|-----------------|----------------|---------------------------|------------------------|------------------------|
| **Catalog freshness** | 15–60 min | 1–5 min | Near real-time | Depends on base | Same as base |
| **Bitrix dependency** | Low at read | High | None at read | None at read | Configurable |
| **Sync complexity** | Medium | None | High | Medium+ | Medium+ |
| **Search** | DB / basic | Bitrix filter | DB / Algolia | Algolia/ES | Same as base |
| **Multi-tenancy** | Add tenant_id | Add tenant_id | Add tenant_id | Add tenant_id | Native |
| **Best for** | MVP, balanced | Quick prototype | Production scale | Large catalog | White-label |

---

## Recommendations

1. **Start with Option 1 (Hybrid Sync)** for MVP: local cache, periodic sync, ISR. Add Option 4 (Algolia) when search becomes critical.
2. **Bitrix24 mapping**: Use `bitrix_id` on all synced entities; `catalog.product` + `catalog.product.offer` for products with variations; `catalog.section` for categories; `catalog.price` for pricing.
3. **Cart**: IndexedDB for PWA offline + optional server-side sync for logged-in users. Use `sale.basketitem.addCatalogProduct` with `product_id` (offer ID) on checkout.
4. **Theming**: Store theme config in DB (Option 5 `themes` table); single schema with `tenant_id` if multi-tenant from day one.
5. **Consistency**: Catalog = eventual consistency (acceptable for product data). Orders = strong consistency via Bitrix `sale.order.add` as source of truth.

---

## Assumptions Log

| Assumption | Impact |
|------------|--------|
| Bitrix24 Trade Catalog (catalog.*) is used, not CRM catalog | Entity mapping and methods |
| Incoming webhook has catalog scope | Sync jobs can call catalog.* |
| Outbound webhooks may not be available on all Bitrix plans | Option 3 requires fallback to polling |
| Single Bitrix instance per marketplace (or per tenant) | Sync strategy |
| SSR = Next.js or similar | ISR, getServerSideProps patterns |
| PWA with IndexedDB for cart | Client-side cart persistence |
