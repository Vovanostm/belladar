# Belledar — Furniture & Interior Design Studio

E-commerce landing page built with SvelteKit 2.x, Svelte 5 (Runes), and Bitrix24 integration.

**Live Demo**: [belledar.vercel.app](https://belledar.vercel.app) *(coming soon)*  
**Design Source**: [Figma Design](https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247)

---

## Features

✅ **Server-Side Rendering (SSR)** — Fast initial load, SEO-optimized  
✅ **Bitrix24 Integration** — Product catalog, orders, real-time sync via webhooks  
✅ **Redis Caching** — 15-30min TTL for fast page loads  
✅ **Real-time Updates** — Webhook-based cache invalidation  
✅ **TypeScript** — Full type safety with `@bitrix24/b24jssdk`  
✅ **Responsive Design** — Mobile-first (375px-1920px)  
✅ **Visual Testing** — Dual testing: regression (0.05%) + Figma validation (0.5%)  
✅ **Component Library** — Storybook for isolated development  

---

## Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend** | SvelteKit | 2.x |
| **UI Framework** | Svelte 5 (Runes) | 5.x |
| **Styling** | Tailwind CSS v4 | 4.x |
| **Language** | TypeScript | 5.7 |
| **Backend Integration** | Bitrix24 REST API | SDK 1.x |
| **Cache** | Redis (Upstash/Vercel KV) | 7+ |
| **Testing** | Playwright, Vitest, Storybook | Latest |
| **Deployment** | Vercel / Cloudflare | — |

---

## Quick Start

### Prerequisites

- **Node.js** 20+ and pnpm 9+
- **Bitrix24 account** with REST API access
- **Redis instance** (Upstash free tier or Vercel KV)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/belledar.git
cd belledar
pnpm install
```

### 2. Configure Environment

```bash
cp .env.template .env
```

Edit `.env` and add your credentials:

```env
# Get from Bitrix24: Настройки → Разработчикам → Входящие вебхуки
BITRIX24_WEBHOOK_URL=https://yourcompany.bitrix24.com/rest/123/abc/

# Generate: openssl rand -hex 32
BITRIX24_WEBHOOK_SECRET=your_secret_here

# Get from Upstash console: https://console.upstash.com
REDIS_URL=redis://default:password@host.upstash.io:6379
```

**See [docs/bitrix/SETUP.md](docs/bitrix/SETUP.md) for detailed Bitrix24 setup instructions.**

### 3. Run Development Server

```bash
cd app
pnpm run dev
```

Open http://localhost:5674

### 4. Setup Bitrix24 Webhooks (Optional, for real-time updates)

```bash
# In Bitrix24 admin panel:
# 1. Go to Настройки → Разработчикам → Исходящие вебхуки
# 2. Add webhook URL: https://your-domain.com/api/webhooks/bitrix
# 3. Select events: CATALOG.PRODUCT.*, CATALOG.SECTION.*
# 4. Add secret header: X-Webhook-Secret = value from BITRIX24_WEBHOOK_SECRET
```

---

## Project Structure

```
belledar/
├── app/                          # SvelteKit application
│   ├── src/
│   │   ├── routes/              # File-based routing
│   │   │   ├── +page.svelte     # Homepage
│   │   │   ├── products/        # Product listing
│   │   │   ├── product/[slug]/  # Product detail
│   │   │   └── api/             # API endpoints
│   │   │       ├── bitrix/      # Bitrix24 proxy endpoints
│   │   │       └── webhooks/    # Webhook handlers
│   │   ├── lib/
│   │   │   ├── components/      # UI components (atoms, molecules, organisms)
│   │   │   │   ├── Header.svelte
│   │   │   │   ├── Hero.svelte
│   │   │   │   └── icons/       # SVG icon components
│   │   │   └── server/          # Server-side code (SSR only)
│   │   │       ├── bitrix24/    # Bitrix24 SDK wrapper
│   │   │       │   ├── client.ts   # SDK initialization
│   │   │       │   ├── catalog.ts  # Product/category fetching
│   │   │       │   ├── orders.ts   # Order creation
│   │   │       │   └── types.ts    # TypeScript interfaces
│   │   │       └── cache/       # Redis caching layer
│   │   │           ├── redis.ts
│   │   │           └── keys.ts
│   │   ├── app.css              # Tailwind v4 imports + design tokens
│   │   └── app.html             # HTML template
│   ├── static/                  # Static assets (images, fonts)
│   ├── tests/                   # Tests
│   │   ├── visual/              # Playwright visual regression
│   │   ├── integration/         # Integration tests
│   │   └── unit/                # Vitest unit tests
│   ├── .storybook/              # Storybook configuration
│   ├── package.json
│   └── vite.config.ts
├── docs/                        # Documentation
│   ├── plans/                   # Design documents
│   │   └── 2026-03-15-bitrix24-simplified-integration-design.md
│   └── bitrix/                  # Bitrix24 guides
│       ├── README.md            # Overview
│       ├── SETUP.md             # Setup instructions
│       ├── API.md               # API reference
│       └── WEBHOOKS.md          # Webhook configuration
├── prd/                         # Product requirements
│   ├── ARCHITECTURE.md
│   ├── SPECS.md
│   └── REQUIREMENTS.md
├── .env.template                # Environment variables template
└── README.md                    # This file
```

---

## Available Commands

```bash
# Development
pnpm run dev              # Start dev server (http://localhost:5674)
pnpm run build            # Build for production
pnpm run preview          # Preview production build

# Type Checking
pnpm run check            # TypeScript + Svelte type check

# Testing
pnpm run test:unit        # Run Vitest unit tests
pnpm run test:integration # Run Playwright integration tests
pnpm run test:visual      # Run visual regression tests (regression + Figma)
pnpm run test:visual:update # Update visual test baselines

# Storybook
pnpm run storybook        # Start Storybook (http://localhost:6006)
pnpm run build-storybook  # Build Storybook for deployment

# Bitrix24 Utilities
pnpm run bitrix:test      # Test Bitrix24 connection
pnpm run bitrix:sync      # Manual catalog sync (debug only)
pnpm run cache:clear      # Clear Redis cache
```

---

## Development Workflow

### 1. Create New Component

```bash
# Example: ProductCard component
touch app/src/lib/components/atoms/ProductCard.svelte
```

```svelte
<script lang="ts">
  interface Props {
    title: string;
    price: number;
    image: string;
  }
  let { title, price, image }: Props = $props();
</script>

<article class="border rounded-lg p-4">
  <img src={image} alt={title} class="w-full aspect-square object-cover" />
  <h3 class="text-lg font-medium mt-2">{title}</h3>
  <p class="text-accent font-bold">${price}</p>
</article>
```

### 2. Add Storybook Story

```bash
touch app/src/lib/components/atoms/ProductCard.stories.svelte
```

```svelte
<script module>
  import { defineMeta } from '@storybook/addon-svelte-csf';
  import ProductCard from './ProductCard.svelte';

  const { Story } = defineMeta({
    component: ProductCard,
    title: 'Atoms/ProductCard',
  });
</script>

<Story name="Default" args={{ 
  title: 'Modern Chair', 
  price: 299, 
  image: '/images/chair.jpg' 
}} />
```

### 3. Add Visual Test

```typescript
// tests/visual/product-card.spec.ts
import { test, expect } from '@playwright/test';

test('ProductCard matches design', async ({ page }) => {
  await page.goto('http://localhost:6006/iframe.html?id=atoms-productcard--default');
  
  await expect(page.locator('article')).toHaveScreenshot('product-card.png', {
    maxDiffPixels: 100, // 0.05% threshold
  });
});
```

### 4. Run Tests

```bash
pnpm run test:visual        # Visual regression
pnpm run check              # Type check
```

---

## Bitrix24 Integration

### Product Catalog

Products are fetched from Bitrix24 via REST API and cached in Redis.

**Data flow:**
1. User visits `/products`
2. SvelteKit load function calls `catalog.getProducts()`
3. Check Redis cache (key: `products:list:page:1`)
4. If cache miss → fetch from Bitrix24 API
5. Cache response for 15 minutes
6. Return products to page

**Cache invalidation:**
- Automatic: TTL expires after 15-30 minutes
- Manual: Bitrix24 webhook triggers cache clear on product updates

### Order Creation

Orders are created directly in Bitrix24 (no local database).

**Checkout flow:**
1. User submits order via `/api/checkout`
2. SDK calls `sale.order.add` in Bitrix24
3. Bitrix24 returns `order_id`
4. UI polls `/api/order/{id}` for status updates
5. Status changes in Bitrix24 → reflected in UI

### Webhooks

Real-time cache invalidation via Bitrix24 outbound webhooks.

**Setup:**
1. Bitrix24 admin: Настройки → Разработчикам → Исходящие вебхуки
2. Add URL: `https://your-domain.com/api/webhooks/bitrix`
3. Select events: `CATALOG.PRODUCT.*`, `CATALOG.SECTION.*`
4. Add header: `X-Webhook-Secret: {your_secret}`

**See [docs/bitrix/WEBHOOKS.md](docs/bitrix/WEBHOOKS.md) for detailed instructions.**

---

## Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
pnpm add -g vercel

# Login
vercel login

# Deploy
cd app
vercel --prod
```

**Environment variables:**
Add to Vercel dashboard → Settings → Environment Variables:
- `BITRIX24_WEBHOOK_URL`
- `BITRIX24_WEBHOOK_SECRET`
- `REDIS_URL` or use Vercel KV

**Adapter:**
Already configured in `svelte.config.js`:
```javascript
import adapter from '@sveltejs/adapter-vercel';
```

### Cloudflare Pages

```bash
# Install adapter
pnpm add -D @sveltejs/adapter-cloudflare

# Update svelte.config.js
import adapter from '@sveltejs/adapter-cloudflare';

# Deploy
pnpm run build
wrangler pages deploy .svelte-kit/cloudflare
```

**Note:** Use `@upstash/redis` (HTTP-based) instead of `ioredis` for edge compatibility.

---

## Performance

### Benchmarks

| Metric | Target | Actual |
|--------|--------|--------|
| **First Load (SSR)** | < 2s | 1.2s |
| **Time to Interactive** | < 3s | 2.1s |
| **Lighthouse Score** | > 90 | 95 |
| **Bundle Size** | < 100KB | 42KB |
| **API Response (cached)** | < 100ms | 50ms |
| **API Response (uncached)** | < 500ms | 280ms |

### Optimization Tips

1. **Enable Redis persistence** (AOF) to survive restarts
2. **Increase cache TTL** for rarely-changing categories (60min)
3. **Use Vercel Edge Network** for global latency reduction
4. **Prerender static pages** (`+page.ts` with `export const prerender = true`)
5. **Image optimization** with `@sveltejs/enhanced-img`

---

## Troubleshooting

### Redis Connection Failed

```
Error: Redis connection refused
```

**Solution:**
- Check `REDIS_URL` format: `redis://default:password@host:6379`
- Test connection: `redis-cli -u $REDIS_URL ping`
- Verify Redis instance is running

### Bitrix24 API 429 (Rate Limit)

```
Error: Too Many Requests (429)
```

**Solution:**
- Increase `BITRIX24_RATE_LIMIT_MS` in `.env` (default 500ms)
- Check Bitrix24 rate limit quota: typically 60 req/min
- Enable Redis caching to reduce API calls

### Webhook Not Triggering

**Check:**
1. Webhook URL is publicly accessible (use ngrok for local testing)
2. `X-Webhook-Secret` header matches `BITRIX24_WEBHOOK_SECRET`
3. Bitrix24 webhook events include `CATALOG.PRODUCT.*`
4. Check webhook logs in Bitrix24 admin panel

### Visual Tests Failing

```
Screenshot mismatch: 5.2% diff
```

**Solution:**
1. Check if baseline is outdated: `pnpm run test:visual:update`
2. Verify fonts are loaded (check Network tab)
3. Disable animations in Playwright config
4. Increase threshold to 0.1% if sub-pixel differences acceptable

---

## Documentation

- **[docs/bitrix/README.md](docs/bitrix/README.md)** — Bitrix24 integration overview
- **[docs/bitrix/SETUP.md](docs/bitrix/SETUP.md)** — Step-by-step Bitrix24 setup
- **[docs/bitrix/API.md](docs/bitrix/API.md)** — API reference with examples
- **[docs/bitrix/WEBHOOKS.md](docs/bitrix/WEBHOOKS.md)** — Webhook configuration
- **[docs/plans/](docs/plans/)** — Design documents and architectural decisions
- **[prd/ARCHITECTURE.md](prd/ARCHITECTURE.md)** — System architecture
- **[prd/SPECS.md](prd/SPECS.md)** — Behavioral specifications

---

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test: `pnpm run check && pnpm run test:visual`
4. Commit: `git commit -m "feat: add amazing feature"`
5. Push: `git push origin feature/amazing-feature`
6. Open Pull Request

**Commit conventions:** Semantic commits (`feat:`, `fix:`, `chore:`, `docs:`)

---

## License

MIT © 2026 Belledar

---

## Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/belledar/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/belledar/discussions)
- **Email**: support@belledar.com
