---
name: belledar-bitrix24-api
description: >-
  Work with Belledar’s Bitrix24 REST integration (incoming webhooks, catalog,
  orders, env, SDK quirks). Use when touching app/src/lib/server/bitrix24,
  BITRIX24_* env, catalog or order APIs, or debugging empty catalog vs live portal.
---

# Belledar Bitrix24 REST API

## When to use

- Changing or debugging `app/src/lib/server/bitrix24/**`
- `BITRIX24_MODE`, `BITRIX24_WEBHOOK_URL`, `BITRIX24_CATALOG_IBLOCK_ID`, cache, empty lists
- Adding or adjusting `catalog.*`, `sale.*`, `crm.*` calls
- Comparing behavior to [Bitrix24 REST docs](https://apidocs.bitrix24.com/)

## Security

- Do not read committed secrets; do not print full webhook URLs or tokens. Mask like `${TOKEN.slice(0,5)}...` only if logging is unavoidable.
- `app/.env` is gitignored; never paste production values into markdown or issues.

## Architecture (this repo)

| Piece | Role |
|-------|------|
| [`create-bitrix-repository.ts`](app/src/lib/server/bitrix24/create-bitrix-repository.ts) | Reads `BITRIX24_MODE` and optional blog env (`BITRIX24_BLOG_SOURCE`, `BITRIX24_NEWS_IBLOCK_ID`); returns mock or REST repository |
| [`client.ts`](app/src/lib/server/bitrix24/client.ts) | `callRestMethod`: production SDK only (`B24Hook` + rate limit + retry); **unwraps** `_data.result` → `{ result }` |
| [`mock-bitrix-repository.ts`](app/src/lib/server/bitrix24/mock-bitrix-repository.ts), [`rest-bitrix-repository.ts`](app/src/lib/server/bitrix24/rest-bitrix-repository.ts) | Compose catalog, blog, brands, orders, leads slices |
| [`catalog.ts`](app/src/lib/server/bitrix24/catalog.ts) | `createCatalogSlice` — `getProducts`, `getCategories`, `getProductById`; wire `active`, `order`, `iblockSectionId` |
| [`orders.ts`](app/src/lib/server/bitrix24/orders.ts), [`leads.ts`](app/src/lib/server/bitrix24/leads.ts) | `createOrdersSlice` / `createLeadsSlice` — `sale.order.*`, `crm.lead.add`; expect `response.result` after unwrap on REST path |
| [`mock/mock-client.ts`](app/src/lib/server/bitrix24/mock/mock-client.ts) | Same method names as Bitrix REST for mock repository |

## SDK response shape

`@bitrix24/b24jssdk` often returns `{ _data: { result, time, ... }, _status, ... }`. REST slices assume **`(await callRestMethod(...)).result`**. Unwrapping is centralized in `client.ts`; do not read `_data` in feature code.

## Trade catalog REST conventions

Per [catalog.product.list](https://apidocs.bitrix24.com/api-reference/catalog/product/catalog-product-list.html):

- **Filter**: include **`iblockId`**; use **`active: 'Y'`** (lowercase field), not `ACTIVE`
- **Sort**: pass **`order`** (e.g. `{ sort: 'desc' }`, `{ purchasingPrice: 'asc' }`), not a free-form `sort` string to the wire
- **Section filter on products**: **`iblockSectionId`**, not legacy `SECTION_ID` in the request
- **Resolve catalog id**: `catalog.catalog.list` — main CRM product catalog is often `iblockId` **14**; offers/SKU catalog may be another row (`productIblockId` points to parent). Set `BITRIX24_CATALOG_IBLOCK_ID` to the **product** catalog row’s `iblockId`

## Webhook setup (operator)

1. Bitrix24 → **Developers** (or **Приложения**) → **Integrations** → **Incoming webhook**
2. Grant at least **catalog** for product/section lists; **sale** if checkout is used
3. Copy base URL through `/rest/.../` (trailing slash as used in code/env)
4. Put in `app/.env` on each environment; redeploy; if Redis caches lists, run `cd app && pnpm run cache:clear`

## Local smoke

```bash
cd app && node scripts/utils/bitrix-test-connection.mjs
```

Uses `dotenv` and a small `catalog.product.list` probe; extend locally for `catalog.catalog.list` if diagnosing iblock mismatch.

## Homepage “Каталог” tiles

[`+page.server.ts`](app/src/routes/+page.server.ts) builds up to **9** root-category tiles plus the orange CTA. A root category qualifies if **any** product exists in that section **or** a descendant section. Images come from the first matching product in the subtree or fallbacks.

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| Always empty lists in production, webhook works in browser generator | Stale unwrap or wrong `result` path — verify `callMethod` unwrap; ensure deployed code matches |
| Empty after deploy | Old Redis cache; flush or wait TTL |
| 0 products but UI shows catalog in Bitrix | Wrong webhook (no catalog scope), wrong `iblockId`, or filter typo (`active` / `order`) |
| Mock works, prod fails | Env not loaded in SSR container; `BITRIX24_MODE` not `production` |

## References in repo

- [`docs/bitrix/API.md`](docs/bitrix/API.md), [`docs/bitrix/WEBHOOKS.md`](docs/bitrix/WEBHOOKS.md), [`docs/bitrix/SETUP.md`](docs/bitrix/SETUP.md)
- Root [`AGENTS.md`](AGENTS.md) — Bitrix24 section and Redis flush
