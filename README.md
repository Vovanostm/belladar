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
| **Production runtime** | `@sveltejs/adapter-node` | 5.x |
| **Observability** | OpenTelemetry, Grafana, Loki, Tempo, Prometheus | Docker Compose |

---

## Quick Start

### Prerequisites

- **Node.js** 20+ and pnpm 9+
- **Bitrix24 account** with REST API access (optional if `BITRIX24_MODE=mock`)
- **Redis** for production-like caching (optional locally; app falls back if unavailable)

### 1. Clone & Install

```bash
git clone https://github.com/yourusername/belledar.git
cd belledar/app
pnpm install
```

### 2. Configure Environment

```bash
cp ../.env.template .env
```

Edit `app/.env` and add your credentials:

**Belledar Bitrix24 portal — incoming REST webhook (scopes + URL):** [DevOps → incoming webhook #6](https://b24-c6qply.bitrix24.ru/devops/edit/in-hook/6/)

```env
# Paste the REST URL from the incoming webhook screen (must include catalog scope for the storefront)
BITRIX24_WEBHOOK_URL=https://yourcompany.bitrix24.com/rest/123/abc/

# Generate: openssl rand -hex 32
BITRIX24_WEBHOOK_SECRET=your_secret_here

# Trade catalog iblock passed to catalog.product.list / catalog.section.list (main products + sections).
# Optional: app defaults to 14 if unset. Must be the product catalog iblock, not the offers (SKU) catalog.
# BITRIX24_CATALOG_IBLOCK_ID=14

# Get from Upstash console: https://console.upstash.com
REDIS_URL=redis://default:password@host.upstash.io:6379
```

**`BITRIX24_CATALOG_IBLOCK_ID` (product iblock):** Call `catalog.catalog.list` in the portal REST generator (or `pnpm run bitrix:test`). On this project’s Bitrix portal, two trade catalogs appear: **id 14 / iblockId 14** — «Товарный каталог CRM» (main products); **id 16 / iblockId 16** — «Товарный каталог CRM (предложения)» with **`productIblockId: 14`**. For the storefront, `filter.iblockId` must be **14** (the main product catalog). **Do not** set **16** here — that row is the **offers/SKU** catalog tied to products in **14**. If the grid is still empty with `14`, the cause is usually REST filters (`active`, `order`, section id), cache, or data — not the wrong iblock for this portal.

**See [docs/bitrix/SETUP.md](docs/bitrix/SETUP.md) for detailed Bitrix24 setup instructions.**

### 3. Run Development Server

```bash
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
├── docker-compose.yml            # App + observability stack (web 8091, Grafana 8092)
├── docker-compose.local-otel-ports.yaml  # Optional: expose OTLP on localhost for dev
├── observability/                # Loki, Tempo, Promtail, Prometheus, Grafana provisioning
├── scripts/
│   └── deploy-remote.sh          # rsync + docker compose on a remote host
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
│   ├── REQUIREMENTS.md
│   └── LOGGING_AND_OBSERVABILITY_SPEC.md
├── .env.template                # Environment variables template (copy to app/.env)
└── README.md                    # This file
```

---

## Available Commands

Run from `app/`:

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
pnpm run test:e2e         # Fast E2E vs local dev (mock Bitrix); 2s Playwright timeouts; sample Bitrix routes only
pnpm run test:e2e:sweep   # Full Bitrix matrix (mock), same specs as prod sweep
pnpm run test:e2e:links   # click-internal-links only (longer timeouts)
pnpm run test:e2e:prod    # Full sweep vs production URL (sets E2E_FULL_BITRIX_SWEEP=1; see below)
pnpm run test:smoke:staging # E2E sweep vs staging URL (PLAYWRIGHT_STAGING_BASE_URL; server picks BITRIX24_MODE)
pnpm run test:regression  # Dev vs dev-baseline screenshots (tests/regression; mobile 375 + desktop 1440)
pnpm run test:figma-validation # Dev vs Figma export baselines (tests/figma-validation; same viewports)
pnpm run test:visual      # regression then figma-validation (combined gate)
pnpm run test:visual:update # Update visual test baselines

# Storybook
pnpm run storybook        # Start Storybook (http://localhost:6006)
pnpm run build-storybook  # Build Storybook for deployment

# Bitrix24 Utilities
pnpm run bitrix:test      # Test Bitrix24 connection
pnpm run cache:clear      # Clear Redis cache (when REDIS_URL is set)
```

From the repo root, Docker Compose brings up the app and observability stack:

```bash
docker compose up -d --build
```

- App: http://localhost:8091  
- Grafana: http://localhost:8092  

To send traces from a **local** dev server into the compose collector, use the override file and set `OTEL_EXPORTER_OTLP_ENDPOINT` as described in `.env.template`.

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

### Screenshot ownership and viewports

| Script | Test dirs | Compared against |
|--------|-----------|------------------|
| `pnpm run test:regression` | `tests/regression/` | `tests/visual/fixtures/dev-baseline/{mobile,desktop}/*.png` |
| `pnpm run test:figma-validation` | `tests/figma-validation/` | `tests/visual/fixtures/figma/{mobile,desktop}/*.png` |
| `pnpm run test:visual` | both of the above | sequential |

Playwright projects in `playwright.config.ts` use **375×667** (mobile) and **1440×900** (desktop) for these suites. For new Playwright specs, also validate the **1024px** boundary when layout behavior differs (see [AGENTS.md](AGENTS.md) responsive checklist). Update baselines deliberately: `UPDATE_SNAPSHOTS=1` only where your workflow documents it (e.g. `pnpm run test:storybook:update` for Storybook; regression/figma flows may use env on the specific `playwright test` invocation).

---

## Bitrix24 Integration

**Incoming REST webhook (this project’s portal):** [b24-c6qply … in-hook/6](https://b24-c6qply.bitrix24.ru/devops/edit/in-hook/6/) — set **catalog** (and other required) permissions, copy the webhook URL into `BITRIX24_WEBHOOK_URL`, redeploy or restart the app, then clear cache if needed.

### Product Catalog

Products are fetched from Bitrix24 via REST API and cached in Redis.

**Catalog iblock (`BITRIX24_CATALOG_IBLOCK_ID`):** Use the **main product** trade catalog iblock for `catalog.product.list` and `catalog.section.list`. On [b24-c6qply …](https://b24-c6qply.bitrix24.ru/devops/edit/in-hook/6/) that is **14**; the **16** entry is offers (SKU, `productIblockId` → 14) and is not a drop-in substitute for the storefront. Omit the env var to use the code default (**14**).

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

Production builds use **`@sveltejs/adapter-node`**. The default path in this repo is **Docker Compose** on your own host (VPS or local).

### Docker Compose (recommended for VPS)

1. Copy `.env.template` to `app/.env` and set production values (`BITRIX24_MODE=production`, `BITRIX24_WEBHOOK_URL`, `REDIS_URL`, etc.).
2. From the repository root:

```bash
docker compose up -d --build
```

Published ports (host): **8091** web, **8092** Grafana. OpenTelemetry export is wired to the in-stack collector; do not expose OTLP ports publicly without TLS and auth.

### Remote deploy (rsync + compose)

On your machine (SSH key to the server configured):

```bash
DEPLOY_HOST=<your-server-ip-or-hostname> ./scripts/deploy-remote.sh full
```

Commands: `sync` (copy `docker-compose.yml`, `observability/`, `app/` without `.env`), `up` (`docker compose up -d --build`), `status` (compose ps + HTTP checks with retries). Override `DEPLOY_USER`, `DEPLOY_REMOTE_SUBDIR` if needed.

### Production smoke (Playwright, real Bitrix)

Use this when the **deployed** app talks to **production** Bitrix (`BITRIX24_MODE=production` on the server). It runs the same route sweep as `tests/e2e/every-page.spec.ts` against your live `baseURL` (no mock, no local `vite`).

```bash
cd app
PLAYWRIGHT_PROD_BASE_URL='http://YOUR_HOST:8091' pnpm run test:e2e:prod
```

**Staging smoke:** same sweep against a non-prod host; set `PLAYWRIGHT_STAGING_BASE_URL` (trailing slash optional). The server must already run with the intended `BITRIX24_MODE` and credentials — Playwright does not start Vite or override `BITRIX24_MODE`.

```bash
cd app
PLAYWRIGHT_STAGING_BASE_URL='https://staging.example.com' pnpm run test:smoke:staging
```

**Blog/news:** if the portal has no active news posts, the default e2e behavior skips per-post `/news/{slug}` checks and does not require a non-empty blog API. To **fail** when there are zero posts (release gate), set `E2E_REQUIRE_BLOG_POSTS=1` for that run.

**Optional internal-link crawl on prod/staging:** set `PLAYWRIGHT_INCLUDE_LINK_SMOKE=1` (second Playwright project in `playwright.prod.config.ts` / `playwright.staging.config.ts`). Locally use `pnpm run test:e2e:links`. Cap entry paths with `PLAYWRIGHT_LINK_SMOKE_MAX_ENTRIES` (positive integer).

Use **HTTPS** and your public hostname when that is what customers use. The suite is long (all categories, brands, products, news); run from a trusted network and only with permission. HTML report: `app/playwright-report-prod/index.html` (production config) or `app/playwright-report-staging/index.html` (staging config).

**Release-grade Bitrix coverage:** see [prd/SDD_BITRIX24_PRODUCTION_TESTING.md](prd/SDD_BITRIX24_PRODUCTION_TESTING.md) (spec-driven gates: staging vs mock, gaps, traceability).

**Cursor / MCP / subagents (supervised passes):** For interactive browser validation, use the **Playwright MCP** server in Cursor (`browser_navigate`, `browser_snapshot`, etc.) or the **browser-visual-tester** / **qa-visual-performance** agents (see [.cursor/agents/orchestrator.md](.cursor/agents/orchestrator.md) — orchestrator sequences QA agents; it does not replace the scripted `test:e2e:prod` sweep). Typical flow: orchestrator classifies as a QA task → `qa-visual-performance` defines what to validate → `browser-visual-tester` or MCP executes against `PLAYWRIGHT_PROD_BASE_URL`.

### Observability, logs, and access (no secrets in git)

| Surface | URL / command | Purpose |
|--------|----------------|--------|
| **Web app (compose)** | Host port **8091** (e.g. `http://HOST:8091/`) | Storefront |
| **Grafana** | Host port **8092** (e.g. `http://HOST:8092/`) | Dashboards, Explore (Loki, Tempo, Prometheus) |
| **Stream logs** | `ssh USER@HOST` then `cd ~/belledar && docker compose logs -f web` | Live web container logs |
| **Single container** | `docker logs -f belledar-web-1 --since 30m` | Same, by container name |
| **Docker log file** | On server: `docker inspect belledar-web-1 --format '{{.LogPath}}'` | Raw JSON log path (read on host only) |

**Grafana Explore → Loki (all web logs):**

```text
{compose_project="belledar", compose_service="web"}
```

Refine:

- HTTP: `|= "http_request"` and optionally `| json`
- Bitrix: `|= "bitrix_request"` or `bitrix_request_error`

**Traces:** Grafana → Explore → **Tempo** — search by `trace_id` copied from JSON log lines when present.

**Metrics:** Open pre-provisioned dashboards (HTTP, Bitrix, overview); series use labels such as `compose_service="web"`.

**Logins and passwords (professional practice):**

- **Nothing** in this repository stores production Grafana or Bitrix secrets. Set them only on the server (or your secret manager).
- **Grafana:** Configure `GRAFANA_ADMIN_USER` and `GRAFANA_ADMIN_PASSWORD` in the environment used by `docker compose` on the host (see [.env.template](.env.template)). In production, set `GRAFANA_ANONYMOUS_ENABLED=false`. The admin password is chosen when you provision the stack; recover or rotate via your team’s password manager or server access policy — **do not** paste credentials into README, issues, or chat logs.
- **Bitrix24:** `BITRIX24_WEBHOOK_URL` and related values live in **`app/.env` on the server**; `deploy-remote.sh` **does not** rsync `.env` (see [scripts/deploy-remote.sh](scripts/deploy-remote.sh)). Use Bitrix24’s admin UI to rotate webhooks if needed.
- **SSH:** Use your normal `ssh USER@HOST` identity (keys), not a repo file.

**Full spec:** [prd/LOGGING_AND_OBSERVABILITY_SPEC.md](prd/LOGGING_AND_OBSERVABILITY_SPEC.md).

### Other hosts (Vercel, Cloudflare, etc.)

The project is configured for **Node** (`adapter-node`). Edge or serverless targets require switching the SvelteKit adapter and often swapping Redis access (e.g. HTTP-based clients). Treat that as a separate integration.

---

## Performance

### Targets (tune per environment)

| Metric | Target |
|--------|--------|
| **First Load (SSR)** | < 2s |
| **LCP (mobile)** | < 1.5s where measured in CI/visual tests |
| **API Response (cached)** | < 100ms |
| **API Response (uncached)** | depends on Bitrix24 |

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
- **[prd/LOGGING_AND_OBSERVABILITY_SPEC.md](prd/LOGGING_AND_OBSERVABILITY_SPEC.md)** — Logging, metrics, traces, Grafana

---

## Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test from `app/`: `pnpm run check && pnpm run test:visual`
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
