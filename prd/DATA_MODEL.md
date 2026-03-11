# Data Model

**Project**: Belledar Marketplace  
**Version**: 1.0.0  
**Date**: 2026-03-12

---

## Overview

Belledar uses a **Hybrid Sync** data model (Option 1 from brainstorm_data.md): local PostgreSQL database caches Bitrix24 catalog with periodic sync (15–60 min), enabling fast reads and advanced queries while maintaining Bitrix24 as source of truth.

---

## Entities

### Entity: Product

**Purpose**: Represents a product from Bitrix24 catalog (simple product or parent product with variants).

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| bitrix_id | INTEGER | Yes | Unique, NOT NULL | Bitrix24 product ID |
| name | VARCHAR(500) | Yes | NOT NULL | Product name |
| slug | VARCHAR(500) | Yes | Unique, NOT NULL | URL-friendly slug (e.g., "laptop-dell-xps") |
| description | TEXT | No | | Full product description (HTML or Markdown) |
| short_description | VARCHAR(1000) | No | | Short description for listings |
| section_id | UUID | No | Foreign key → categories(id) | Category reference |
| type | VARCHAR(20) | Yes | NOT NULL | "simple", "parent", "service" |
| price | DECIMAL(12,2) | No | | Price for simple products; NULL for parent products |
| currency | VARCHAR(3) | No | | ISO currency code (e.g., "USD", "RUB") |
| image_url | TEXT | No | | Main product image URL |
| images | JSONB | No | | Array of additional image URLs |
| status | VARCHAR(20) | Yes | Default: "active" | "active", "inactive", "deleted" |
| quantity | INTEGER | No | Default: 0 | Stock quantity (for simple products) |
| properties | JSONB | No | | Custom properties (e.g., brand, color, size) |
| synced_at | TIMESTAMPTZ | No | | Last sync time from Bitrix24 |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | Record creation time |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | Record update time |

**Relationships**:
- **Many-to-One** with Category: `section_id` → `categories.id`
- **One-to-Many** with ProductVariant: Parent products have multiple offers
- **One-to-Many** with CartItem: Products can be in multiple carts

**Related**: SPECS.md#spec-1, REQUIREMENTS.md#FR-1, ARCHITECTURE.md#database

**Schema Example**:

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bitrix_id INTEGER NOT NULL UNIQUE,
  name VARCHAR(500) NOT NULL,
  slug VARCHAR(500) NOT NULL UNIQUE,
  description TEXT,
  short_description VARCHAR(1000),
  section_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('simple', 'parent', 'service')),
  price DECIMAL(12,2),
  currency VARCHAR(3),
  image_url TEXT,
  images JSONB,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  quantity INTEGER DEFAULT 0,
  properties JSONB,
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_bitrix_id ON products(bitrix_id);
CREATE INDEX idx_products_section_id ON products(section_id);
CREATE INDEX idx_products_status ON products(status) WHERE status = 'active';
CREATE INDEX idx_products_search ON products USING GIN (to_tsvector('english', name || ' ' || COALESCE(description, '')));
```

---

### Entity: ProductVariant

**Purpose**: Represents product variants (SKUs/offers) for parent products (e.g., T-Shirt in different sizes/colors).

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| product_id | UUID | Yes | Foreign key → products(id) | Parent product |
| bitrix_offer_id | INTEGER | Yes | Unique, NOT NULL | Bitrix24 offer ID |
| sku | VARCHAR(100) | No | | Stock Keeping Unit |
| name | VARCHAR(500) | No | | Variant name (e.g., "Small, Red") |
| price | DECIMAL(12,2) | Yes | NOT NULL | Variant price |
| currency | VARCHAR(3) | No | | ISO currency code |
| quantity | INTEGER | Yes | Default: 0 | Stock quantity |
| properties | JSONB | No | | Variant properties (size, color, etc.) |
| image_url | TEXT | No | | Variant-specific image (optional) |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | |

**Relationships**:
- **Many-to-One** with Product: `product_id` → `products.id`
- **One-to-Many** with CartItem: Variants can be in carts

**Related**: SPECS.md#spec-9, REQUIREMENTS.md#FR-9

**Schema Example**:

```sql
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  bitrix_offer_id INTEGER NOT NULL UNIQUE,
  sku VARCHAR(100),
  name VARCHAR(500),
  price DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3),
  quantity INTEGER NOT NULL DEFAULT 0,
  properties JSONB,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_product_variants_bitrix_offer_id ON product_variants(bitrix_offer_id);
```

---

### Entity: Category

**Purpose**: Hierarchical product categories synced from Bitrix24 sections.

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| bitrix_section_id | INTEGER | Yes | Unique, NOT NULL | Bitrix24 section ID |
| parent_id | UUID | No | Foreign key → categories(id) | Parent category (NULL for root) |
| name | VARCHAR(255) | Yes | NOT NULL | Category name |
| slug | VARCHAR(255) | Yes | Unique, NOT NULL | URL-friendly slug |
| description | TEXT | No | | Category description |
| image_url | TEXT | No | | Category image |
| sort_order | INTEGER | No | Default: 0 | Display order |
| status | VARCHAR(20) | Yes | Default: "active" | "active", "inactive", "deleted" |
| synced_at | TIMESTAMPTZ | No | | Last sync time |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | |

**Relationships**:
- **Self-referential**: `parent_id` → `categories.id` (hierarchical tree)
- **One-to-Many** with Product: Categories have multiple products

**Related**: SPECS.md#spec-2, REQUIREMENTS.md#FR-2

**Schema Example**:

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bitrix_section_id INTEGER NOT NULL UNIQUE,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  sort_order INTEGER DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_categories_bitrix_section_id ON categories(bitrix_section_id);
```

---

### Entity: Cart

**Purpose**: Shopping cart for guest and logged-in users.

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| session_id | VARCHAR(255) | No | | Session ID for guest users |
| user_id | UUID | No | Foreign key → users(id) | User ID for logged-in users |
| items | JSONB | Yes | NOT NULL, Default: '[]' | Array of cart items (denormalized) |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | |

**Relationships**:
- **Many-to-One** with User: `user_id` → `users.id` (optional)

**Items JSONB Structure**:

```json
[
  {
    "product_id": "uuid",
    "product_variant_id": "uuid or null",
    "quantity": 2,
    "price": 99.99,
    "name": "Laptop Dell XPS",
    "image_url": "https://..."
  }
]
```

**Related**: SPECS.md#spec-4, REQUIREMENTS.md#FR-4

**Schema Example**:

```sql
CREATE TABLE carts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  items JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT cart_session_or_user CHECK (session_id IS NOT NULL OR user_id IS NOT NULL)
);

CREATE INDEX idx_carts_session_id ON carts(session_id);
CREATE INDEX idx_carts_user_id ON carts(user_id);
```

**Alternative: Normalized CartItem Table** (if preferred over JSONB):

```sql
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id),
  product_variant_id UUID REFERENCES product_variants(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  price DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

### Entity: Order

**Purpose**: Customer orders created in Bitrix24; local copy for display and history.

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| bitrix_order_id | INTEGER | Yes | Unique, NOT NULL | Bitrix24 order ID |
| user_id | UUID | No | Foreign key → users(id) | User (NULL for guest) |
| session_id | VARCHAR(255) | No | | Session ID for guest orders |
| status | VARCHAR(50) | Yes | NOT NULL | "pending", "confirmed", "shipped", "delivered", "cancelled" |
| total | DECIMAL(12,2) | Yes | NOT NULL | Order total |
| currency | VARCHAR(3) | Yes | NOT NULL | ISO currency code |
| items | JSONB | Yes | NOT NULL | Order items (snapshot at checkout) |
| delivery_address | JSONB | No | | Delivery address |
| payment_method | VARCHAR(50) | No | | Payment method |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | |

**Relationships**:
- **Many-to-One** with User: `user_id` → `users.id` (optional)

**Items JSONB Structure**: Same as Cart items (snapshot at checkout)

**Related**: SPECS.md#spec-5, REQUIREMENTS.md#FR-5

**Schema Example**:

```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bitrix_order_id INTEGER NOT NULL UNIQUE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  session_id VARCHAR(255),
  status VARCHAR(50) NOT NULL,
  total DECIMAL(12,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  items JSONB NOT NULL,
  delivery_address JSONB,
  payment_method VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_bitrix_order_id ON orders(bitrix_order_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
```

---

### Entity: User

**Purpose**: Registered users (optional for MVP; guest checkout supported).

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| bitrix_user_id | INTEGER | No | Unique | Bitrix24 user ID (if synced) |
| email | VARCHAR(255) | Yes | Unique, NOT NULL | User email |
| password_hash | VARCHAR(255) | No | | Hashed password (bcrypt/Argon2) |
| name | VARCHAR(255) | No | | User full name |
| phone | VARCHAR(50) | No | | Phone number |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | |

**Relationships**:
- **One-to-Many** with Cart: Users can have carts
- **One-to-Many** with Order: Users can place orders

**Related**: SPECS.md#spec-8, REQUIREMENTS.md#FR-8

**Schema Example**:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bitrix_user_id INTEGER UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255),
  name VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

---

### Entity: Theme

**Purpose**: Theme configuration for white-label/multi-brand support.

**Attributes**:

| Field | Type | Required | Constraints | Notes |
|-------|------|----------|-------------|-------|
| id | UUID | Yes | Primary key | Auto-generated |
| tenant_id | UUID | No | Foreign key → tenants(id) | Tenant (if multi-tenant) |
| name | VARCHAR(255) | Yes | NOT NULL | Theme name (e.g., "Default", "BrandA") |
| config | JSONB | Yes | NOT NULL | Theme configuration |
| created_at | TIMESTAMPTZ | Yes | Default: NOW() | |
| updated_at | TIMESTAMPTZ | Yes | Default: NOW() | |

**Config JSONB Structure**:

```json
{
  "primaryColor": "#3B82F6",
  "secondaryColor": "#10B981",
  "fontHeading": "Inter",
  "fontBody": "Inter",
  "spacing": {
    "sm": "0.5rem",
    "md": "1rem",
    "lg": "2rem"
  },
  "borderRadius": "0.5rem"
}
```

**Relationships**:
- **Many-to-One** with Tenant: `tenant_id` → `tenants.id` (if multi-tenant)

**Related**: SPECS.md#spec-7, REQUIREMENTS.md#FR-7

**Schema Example**:

```sql
CREATE TABLE themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  config JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## ER Diagram Description

```
Category (1) ──< (N) Product          [products belong to categories]
Category (1) ──< (N) Category         [self-referential: parent-child]

Product (1) ──< (N) ProductVariant    [parent products have variants/offers]

Cart (1) ──< (N) CartItem             [cart has items; denormalized JSONB or normalized table]
User (1) ──< (N) Cart                 [user can have cart]

Order (1) ──< (N) OrderItem           [order line items; denormalized JSONB]
User (1) ──< (N) Order                [user places orders]

Theme (1) ──< (N) Tenant              [optional: theme per tenant for white-label]
```

---

## Bitrix24 Sync Strategy

### Sync Flow

1. **Periodic Sync Job** (cron: every 15–60 min):
   - Call `catalog.product.list` (paginated, 50 per page)
   - For each product:
     - If `bitrix_id` exists: UPDATE `products` SET name, price, synced_at
     - If `bitrix_id` not exists: INSERT into `products`
   - Call `catalog.section.list` for categories
   - Update `categories` table
   - Call `catalog.price.list` for pricing (if separate from product)
   - Log sync completion: `{synced_at, products_updated, categories_updated, errors}`

2. **On-Demand Refresh** (product detail page):
   - If `synced_at` > 1 hour: trigger background fetch from Bitrix24
   - Update product in DB
   - Invalidate Redis cache

3. **Webhook-Based Incremental Sync** (optional, if Bitrix24 outbound webhooks available):
   - Bitrix24 sends `CATALOG.PRODUCT.ON.UPDATE` → POST `/api/webhooks/bitrix`
   - Validate webhook secret
   - Fetch product: `catalog.product.get(bitrix_id)`
   - Update `products` table
   - Invalidate cache, trigger ISR revalidation

### Sync Error Handling

- **Rate Limit (429)**: Exponential backoff; pause sync; retry after 60s
- **Timeout**: Retry page (max 3 retries); skip page if retries fail
- **500 Error**: Log error; retry; alert if > 10% of products fail
- **Deleted Products**: Soft delete (set `status = 'deleted'`); preserve for order history

### Data Consistency

- **Catalog**: Eventual consistency (15–60 min lag acceptable)
- **Orders**: Strong consistency (created in Bitrix24 via `sale.order.add`)
- **Cart**: Client-side (IndexedDB) + optional server sync for logged-in users

**Related**: SPECS.md#spec-6, ARCHITECTURE.md#bitrix24-integration

---

## Caching Strategy

| Layer | What | TTL | Invalidation |
|-------|------|-----|--------------|
| **CDN** | Static assets (images, JS, CSS) | 24h | On deploy |
| **CDN** | Product images (Bitrix24 URLs) | 24h | On sync |
| **ISR (Next.js)** | Product pages (`/product/[slug]`) | 5–15 min | On-demand via webhook |
| **ISR (Next.js)** | Category pages (`/category/[slug]`) | 5–15 min | On sync |
| **Redis** | Category tree (`category:tree`) | 30 min | On category sync |
| **Redis** | Hot products (`product:hot:[id]`) | 15 min | On product update |
| **Redis** | Search results (`search:query:[hash]`) | 5 min | Time-based |
| **IndexedDB (Client)** | Cart | Session / persistent | User action |

**Related**: ARCHITECTURE.md#caching-strategy, REQUIREMENTS.md#NFR-7

---

## Query Patterns

| Query | Approach | Optimization |
|-------|----------|--------------|
| **Category listing** | ISR page + Redis category tree | Index: `categories.slug`, `categories.parent_id` |
| **Product list by category** | DB query + pagination | Index: `products.section_id`, `products.status` |
| **Product detail** | DB by slug; Bitrix24 fallback if stale | Index: `products.slug` (unique) |
| **Search** | DB full-text search (basic) or Algolia (advanced) | Index: GIN on `to_tsvector(name, description)` |
| **Cart** | IndexedDB (client) + server sync (logged-in) | Index: `carts.session_id`, `carts.user_id` |
| **Order history** | DB query by `user_id` | Index: `orders.user_id`, `orders.created_at` |

---

## Schema Notes

### Normalization
- **Level**: 3NF (Third Normal Form) for core entities (products, categories, users)
- **Denormalization**: Cart and Order items stored as JSONB for performance (snapshot at time of action)

### Consistency Model
- **Catalog**: Eventual consistency (Bitrix24 → local DB with 15–60 min lag)
- **Orders**: Strong consistency (Bitrix24 is source of truth; local DB is read replica)
- **Cart**: Client-side (IndexedDB) with optional server sync

### Indexing Strategy
- **Primary keys**: UUID (gen_random_uuid())
- **Foreign keys**: Indexed automatically
- **Slugs**: Unique index for fast lookup
- **Full-text search**: GIN index on `to_tsvector` for product name + description
- **Status filters**: Partial index on `status = 'active'` for active products

---

## Data Lifecycle

### Creation
- **Products/Categories**: Created via Bitrix24 sync job
- **Cart**: Created on first add-to-cart (IndexedDB + server)
- **Orders**: Created on checkout via `sale.order.add`
- **Users**: Created on registration (if auth enabled)

### Updates
- **Products/Categories**: Updated via periodic sync or webhook
- **Cart**: Updated on add/remove/quantity change
- **Orders**: Status updated via Bitrix24 webhook or polling (future)

### Deletion
- **Products/Categories**: Soft delete (set `status = 'deleted'`); preserve for order history
- **Cart**: Cleared on checkout or after 30 days of inactivity
- **Orders**: Never deleted (audit trail)
- **Users**: Soft delete or anonymize (GDPR compliance)

---

## Migration Strategy

### Initial Setup
1. Create tables in order: `users`, `categories`, `products`, `product_variants`, `carts`, `orders`, `themes`
2. Run initial Bitrix24 sync to populate catalog
3. Create indexes
4. Seed default theme

### Schema Evolution
- Use migration tool: Prisma Migrate, Drizzle Kit, or raw SQL migrations
- Version migrations: `001_initial_schema.sql`, `002_add_themes.sql`, etc.
- Test migrations on staging before production
- Backup database before migrations

### Data Seeding (Development)
- Seed categories: Electronics, Fashion, Home (3 top-level, 2–3 subcategories each)
- Seed products: 50–100 sample products with images, prices, descriptions
- Seed theme: Default theme config

---

## References

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Functional requirements
- [SPECS.md](./SPECS.md) - Behavioral specifications
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [brainstorm_data.md](./brainstorm_data.md) - Data modeling options analysis
