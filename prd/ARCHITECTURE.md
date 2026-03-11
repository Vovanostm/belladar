# Architecture

**Project**: Belledar Marketplace  
**Version**: 1.0.0  
**Date**: 2026-03-12

---

## System Overview

Belledar is a server-side rendered (SSR) marketplace built on SvelteKit 2.x with Svelte 5, integrating with Bitrix24 for catalog and order management. The architecture follows a monolithic pattern with server-side load functions and API endpoints, optimized for maximum performance and scalability to 10,000 products.

**Key Characteristics**:
- **SSR + Prerendering**: Fast initial load, SEO-optimized, optional prerendering for product pages
- **Load Functions**: Server-side data fetching with explicit control and caching
- **PWA-Ready**: Service worker, IndexedDB cart, offline-capable
- **Theming**: CSS variables via Tailwind v4 `@theme` directive
- **Performance**: 1,200 RPS throughput, 42KB bundle size (vs 120KB React)

**Component Diagram**:
```
[User Browser]
    ↕ HTTPS
[SvelteKit 2.x App] — File-based routing, Load functions, API endpoints
    ├── [+page.server.ts] — Load functions (fetch catalog, render HTML)
    ├── [Svelte Components] — Reactive UI (cart, filters, search)
    ├── [+server.ts Endpoints] — /api/bitrix/*, /api/cart, /api/checkout
    │       ↕ REST + Incoming Webhook
    │   [Bitrix24 REST API] — Catalog, Orders
    ├── [Database] — PostgreSQL (products, cart, orders, themes)
    └── [Cache Layer] — Redis (hot products, category tree)
```

---

## Components

### Component: SvelteKit Frontend
**Responsibility**: Render UI, handle user interactions, SSR for SEO and performance.  
**Technology**: SvelteKit 2.x, Svelte 5 (Runes), TypeScript 5.7, Tailwind v4  
**Dependencies**: API endpoints (+server.ts), Bitrix24 (via endpoints), Redis (via endpoints)  
**Interfaces**:
- **Input**: HTTP requests (GET /product/[slug], POST /api/cart)
- **Output**: HTML (SSR), JSON (API), client-side hydration

**Key Patterns**:
- **Load Functions** (+page.server.ts): Product listing, product detail, category pages fetch data on server
- **Svelte Components**: Reactive UI with Svelte 5 Runes ($state, $derived, $effect)
- **Prerendering**: Product pages can be prerendered at build time or on-demand
- **Progressive Enhancement**: Forms work without JavaScript

**Performance Benefits**:
- **1,200 RPS**: 41% faster than Next.js 16 (benchmark data)
- **42KB bundles**: vs 120KB for equivalent React app
- **No Virtual DOM**: Svelte compiles to vanilla JS

**Related**: SPECS.md#frontend-specs, DATA_MODEL.md#frontend-state

---

### Component: API Endpoints (+server.ts)
**Responsibility**: Encapsulate Bitrix24 API calls, caching, rate limiting, business logic.  
**Technology**: SvelteKit +server.ts endpoints, Node.js runtime  
**Dependencies**: Bitrix24 REST API, PostgreSQL, Redis  
**Interfaces**:
- **Input**: HTTP requests from frontend (GET /api/bitrix/products, POST /api/checkout)
- **Output**: JSON responses, Bitrix24 API calls

**Endpoints**:
- `GET /api/bitrix/products/+server.ts` — Fetch product list (cached)
- `GET /api/bitrix/product/[id]/+server.ts` — Fetch product detail
- `GET /api/bitrix/categories/+server.ts` — Fetch category tree
- `POST /api/cart/+server.ts` — Add/update cart (server-side sync for logged-in users)
- `POST /api/checkout/+server.ts` — Create order in Bitrix24 via `sale.order.add`
- `POST /api/webhooks/bitrix/+server.ts` — Receive Bitrix24 outbound webhooks (if available)

**Caching Strategy**:
- Redis: Hot products (TTL 15 min), category tree (TTL 30 min)
- SvelteKit cache: Product lists (TTL 5 min) via `setHeaders` with Cache-Control
- Prerendering: Product pages can be prerendered at build time

**Related**: SPECS.md#api-specs, ARCHITECTURE.md#bitrix24-integration

---

### Component: Bitrix24 Integration Layer
**Responsibility**: Sync catalog data, create orders, handle webhooks.  
**Technology**: REST API client, incoming webhooks (no OAuth token expiration)  
**Dependencies**: Bitrix24 REST API  
**Interfaces**:
- **Input**: Sync jobs (cron), webhook events, API calls from BFF
- **Output**: Bitrix24 API calls, database writes

**Integration Approach**:
- **Catalog Sync**: Periodic job (every 15–60 min) calls `catalog.product.list`, `catalog.section.list`, `catalog.price.list`
- **Incoming Webhooks**: Authenticate via secret code in URL; no token refresh needed
- **Outbound Webhooks (Optional)**: If available, receive `CATALOG.PRODUCT.ON.UPDATE` → invalidate cache, trigger incremental sync
- **Order Creation**: `POST /api/checkout` calls `sale.order.add` + `sale.basketitem.addCatalogProduct`

**Entity Mapping**:
| Bitrix24 Entity | REST Method | Belledar Entity |
|-----------------|-------------|-----------------|
| `catalog.product` | `catalog.product.get/list` | `products` table |
| `catalog.product.offer` | `catalog.product.offer.list` | `product_variants` table |
| `catalog.section` | `catalog.section.list` | `categories` table |
| `catalog.price` | `catalog.price.list` | `products.price`, `product_variants.price` |
| `sale.order` | `sale.order.add` | `orders` table (local copy) |

**Rate Limiting**:
- Bitrix24 typically allows 60 req/min for incoming webhooks
- BFF implements exponential backoff on 429 responses
- Caching reduces API calls to < 10 req/min under normal load

**Related**: SPECS.md#spec-6, DATA_MODEL.md#bitrix24-sync, REQUIREMENTS.md#FR-6

---

### Component: Database (PostgreSQL)
**Responsibility**: Store products, categories, cart, orders, users, themes.  
**Technology**: PostgreSQL 15+ (or compatible: Supabase, Neon)  
**Dependencies**: None (primary data store)  
**Interfaces**:
- **Input**: SQL queries from BFF, sync jobs
- **Output**: Query results

**Schema Highlights**:
- `products`: `id`, `bitrix_id`, `name`, `slug`, `price`, `section_id`, `synced_at`
- `product_variants`: `id`, `product_id`, `bitrix_offer_id`, `sku`, `price`, `quantity`
- `categories`: `id`, `bitrix_section_id`, `parent_id`, `name`, `slug`
- `carts`: `id`, `session_id`, `user_id`, `items` (JSONB or relation)
- `orders`: `id`, `bitrix_order_id`, `user_id`, `status`, `total`
- `themes`: `id`, `name`, `config` (JSONB: colors, fonts)

**Indexes**:
- `products.slug` (unique), `products.bitrix_id` (unique)
- `categories.slug` (unique), `categories.parent_id`
- `carts.session_id`, `carts.user_id`
- Full-text search index on `products.name`, `products.description` (for basic search)

**Related**: DATA_MODEL.md, SPECS.md#data-specs

---

### Component: Cache Layer (Redis)
**Responsibility**: Cache hot data to reduce database and Bitrix24 API load.  
**Technology**: Redis 7+ (or compatible: Upstash, Vercel KV)  
**Dependencies**: None (optional but recommended)  
**Interfaces**:
- **Input**: Cache writes from BFF
- **Output**: Cache reads from BFF

**Cached Data**:
- `category:tree` — Full category hierarchy (TTL 30 min)
- `product:hot:[id]` — Frequently accessed products (TTL 15 min)
- `search:query:[hash]` — Search results (TTL 5 min)
- `bitrix:rate_limit` — Track API call rate (sliding window)

**Invalidation**:
- Time-based (TTL)
- On-demand via webhook (e.g., product update → delete `product:hot:[id]`)

**Related**: ARCHITECTURE.md#caching-strategy, NFR-7

---

### Component: Service Worker (PWA)
**Responsibility**: Enable offline cart, cache assets, background sync.  
**Technology**: Workbox 7 or SvelteKit service worker  
**Dependencies**: Browser Cache API, IndexedDB  
**Interfaces**:
- **Input**: Network requests from browser
- **Output**: Cached responses or network fetch

**Caching Strategy**:
- **Static assets** (JS, CSS, images): Cache-first with stale-while-revalidate
- **Product pages**: Network-first with cache fallback
- **API calls**: Network-only (no cache for cart/checkout)
- **Cart**: IndexedDB for offline persistence

**Background Sync**:
- Cart changes queued in IndexedDB
- When online, sync to server via `POST /api/cart`

**SvelteKit Integration**:
- Service worker in `src/service-worker.ts`
- Build-time generation via `@sveltejs/kit/vite` plugin

**Related**: SPECS.md#spec-4 (cart), REQUIREMENTS.md#FR-6

---

## Integration Points

| Integration | Type | Protocol | Notes |
|-------------|------|----------|-------|
| Bitrix24 Catalog | External API | REST (HTTPS) | Incoming webhooks; secret code auth |
| Bitrix24 Orders | External API | REST (HTTPS) | `sale.order.add` for checkout |
| Payment Gateway (Future) | External API | REST (HTTPS) | Stripe, PayPal, or local gateway |
| Email Service (Future) | External API | SMTP / API | Order confirmations |
| Analytics | External Script | JavaScript | Google Analytics 4 |

---

## Technical Constraints

- **Bitrix24 Rate Limits**: 60 req/min for incoming webhooks; must implement caching and rate limiting
- **SSR Requirement**: SvelteKit with load functions; no pure SPA
- **Theming via CSS Variables**: Tailwind v4 `@theme` directive; no runtime CSS-in-JS
- **Mobile-First**: Design starts at 375px; responsive to 1920px
- **Browser Support**: Last 2 versions of Chrome, Firefox, Safari, Edge; no IE11
- **Deployment**: Vercel, Cloudflare, or self-hosted Node.js via SvelteKit adapters

---

## Trade-offs & Decisions

### Decision: SvelteKit vs Next.js 16 vs Remix
**Options considered**: SvelteKit (Svelte 5), Next.js 16 (RSC), Remix (loaders)  
**Chosen**: SvelteKit 2.x  
**Rationale**:
- **Performance**: 1,200 RPS (41% faster than Next.js), 42KB bundles (vs 120KB React)
- **Simplicity**: Load functions simpler than RSC; less "magic"
- **Reactivity**: Svelte 5 Runes ($state, $derived) more intuitive than React hooks
- **Deployment flexibility**: Adapters for Vercel, Cloudflare, Node.js, static
- **Furniture catalog fit**: High performance critical for image-heavy furniture site

**Consequences**:
- ✅ Best performance for furniture catalog (many images, products)
- ✅ Smaller bundle size improves mobile experience
- ✅ Simpler mental model (load functions vs RSC)
- ⚠️ Smaller ecosystem than React (fewer plugins, examples)
- ⚠️ Figma → Svelte translation manual (most tools target React)
- ⚠️ Fewer Svelte developers available for hiring

**Trade-off Accepted**: Performance and simplicity outweigh ecosystem size for BELLEDAR's needs.

**Related**: brainstorm_architecture.md, REQUIREMENTS.md#FR-1

---

### Decision: Tailwind v4 vs styled-components vs CSS Modules
**Options considered**: Tailwind v4 (utility-first), styled-components (CSS-in-JS), CSS Modules  
**Chosen**: Tailwind v4  
**Rationale**:
- Native CSS variables via `@theme` directive (requirement: FR-7)
- 5x faster builds vs Tailwind v3
- No runtime CSS-in-JS overhead (vs styled-components)
- Industry standard for React projects in 2026
- Figma → Tailwind design token export tools available

**Consequences**:
- Utility class verbosity (mitigated by component abstraction)
- Learning curve for non-Tailwind developers
- Requires Tailwind v4 (ensure compatibility with plugins)

**Related**: REQUIREMENTS.md#FR-7, brainstorm_architecture.md

---

### Decision: Hybrid Sync vs Real-Time Proxy for Bitrix24
**Options considered**: Hybrid sync (local DB + periodic sync), Real-time proxy (Bitrix24 on every request)  
**Chosen**: Hybrid sync  
**Rationale**:
- Predictable performance; local DB reduces Bitrix24 API dependency
- 15–60 min staleness acceptable for product catalog (not real-time inventory)
- Reduces API calls; stays within rate limits
- Enables advanced search (full-text, Algolia) in future

**Consequences**:
- Catalog can be stale by 15–60 min (acceptable per stakeholder assumption)
- Sync job complexity; need error handling, idempotency
- Storage cost (full catalog copy in DB)

**Related**: DATA_MODEL.md#option-1, brainstorm_data.md

---

### Decision: PostgreSQL vs MongoDB vs MySQL
**Options considered**: PostgreSQL (relational), MongoDB (document), MySQL (relational)  
**Chosen**: PostgreSQL  
**Rationale**:
- Relational model fits e-commerce (products, categories, orders)
- JSONB for flexible fields (theme config, product properties)
- Full-text search built-in (basic search without Algolia)
- Industry standard; excellent tooling (Prisma, Drizzle ORM)
- Vercel Postgres, Supabase, Neon offer managed hosting

**Consequences**:
- Schema migrations required for changes (vs schemaless MongoDB)
- Vertical scaling limits (acceptable for 10k products)

**Related**: DATA_MODEL.md, REQUIREMENTS.md#NFR-4

---

## Scalability

### Catalog Size
| Products | Strategy |
|----------|----------|
| 100–1,000 | ISR + PostgreSQL; no additional optimization needed |
| 1,000–10,000 | Add Redis caching; optimize DB indexes; consider Algolia for search |
| 10,000+ | Migrate to Algolia/Elasticsearch; CDN for images; consider microservices |

### Concurrent Users
| Users | Strategy |
|-------|----------|
| < 100 | Single Next.js instance; Vercel Hobby/Pro tier |
| 100–1,000 | Auto-scaling (Vercel); Redis for session/cache; CDN for static assets |
| 1,000+ | Edge functions for API routes; database read replicas; load balancer |

---

## Security

- **HTTPS Only**: Enforce HTTPS; HSTS headers
- **Bitrix24 Webhook Auth**: Validate secret code in webhook URL; reject unauthorized requests
- **Input Validation**: Validate all user inputs (Zod schemas); sanitize for XSS
- **Rate Limiting**: API routes rate-limited (e.g., 100 req/min per IP)
- **CSRF Protection**: Next.js built-in CSRF for mutations
- **Dependency Scanning**: `npm audit`, Snyk, Dependabot
- **Environment Variables**: Store secrets in `.env.local` (not committed); use Vercel env vars in production

**Related**: REQUIREMENTS.md#NFR-5, TEST_STRATEGY.md#security-tests

---

## Deployment

### Recommended: Vercel (via @sveltejs/adapter-vercel)
- **Pros**: Zero-config deployment; auto-scaling; preview deploys; edge network
- **Cons**: Cost scales with traffic
- **Setup**: Install adapter → `npm i -D @sveltejs/adapter-vercel` → auto-deploy on push

### Alternative: Cloudflare Pages (via @sveltejs/adapter-cloudflare)
- **Pros**: Edge deployment; excellent performance; generous free tier
- **Cons**: Some Node.js APIs not available (use Cloudflare Workers APIs)
- **Setup**: Install adapter → deploy to Cloudflare Pages

### Alternative: Self-Hosted Node.js (via @sveltejs/adapter-node)
- **Pros**: Full control; cost-effective for high traffic; all Node.js APIs available
- **Cons**: Manual scaling; ops overhead
- **Setup**: Build with Node adapter → Docker container → deploy to VPS, AWS ECS, or Kubernetes

### Alternative: Static Export (via @sveltejs/adapter-static)
- **Pros**: Deploy to any static host (Netlify, GitHub Pages, S3)
- **Cons**: No SSR; prerendering only
- **Use case**: If all pages can be prerendered (unlikely for dynamic catalog)

### Database Hosting
- **Vercel Postgres**: Managed PostgreSQL; integrates with Vercel
- **Supabase**: Open-source Firebase alternative; PostgreSQL + auth + storage
- **Neon**: Serverless PostgreSQL; auto-scaling

### Redis Hosting
- **Upstash**: Serverless Redis; pay-per-request
- **Vercel KV**: Managed Redis; integrates with Vercel
- **Redis Cloud**: Managed Redis; free tier available

---

## Monitoring & Observability

- **Performance**: Vercel Analytics (if Vercel), Lighthouse CI, RUM (e.g., SpeedCurve)
- **Errors**: Sentry (error tracking), SvelteKit hooks for error handling
- **Uptime**: UptimeRobot, Pingdom
- **Bitrix24 Sync**: Custom dashboard (sync job status, last sync time, errors)
- **Logs**: Structured JSON logs via SvelteKit hooks; log level: info (production), debug (development)
- **SvelteKit Hooks**: Use `hooks.server.ts` for logging, error tracking, performance monitoring

---

## References

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Functional and non-functional requirements
- [DATA_MODEL.md](./DATA_MODEL.md) - Database schema and Bitrix24 mapping
- [SPECS.md](./SPECS.md) - Behavioral specifications
- [brainstorm_architecture.md](./brainstorm_architecture.md) - Architectural options analysis
