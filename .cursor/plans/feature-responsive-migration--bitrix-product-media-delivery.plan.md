---
name: Bitrix24 product media delivery (URLs + optional BFF proxy)
overview: >-
  Make product images reliable for SSR and the browser: resolve absolute picture URLs from Bitrix REST,
  optional env-based public portal base for relative SRC, and an optional gated server proxy when
  anonymous file fetches fail or same-origin is required. Complements category-tile image plan.
branch: feature/responsive-migration
created: 2026-04-16
updated: 2026-04-16
version: 2
complexity: M
confidence: 87
confidenceSources:
  - Read app/src/lib/server/bitrix24/catalog.ts (normalizePicture, transformProduct, select detailPicture)
  - Read `app/src/lib/server/bitrix24/client.ts` / `BITRIX24_WEBHOOK_URL` (webhook base only; no public origin today)
  - Read app/src/hooks.server.ts (event.locals.bitrix per request)
  - Glob app/src/routes/api/bitrix (no media route yet)
  - Read .cursor/plans/feature-responsive-migration--catalog-bitrix-images.plan.md (category scope; distinct)
confidenceGaps:
  - Production tenant may return detailPicture without SRC or with portal-only paths; verify once on live JSON.
  - catalog.product.download response shape (binary vs base64) must match Bitrix trade REST docs for chosen method params.
impactScore: Medium
impactScoreValue: 11
riskLevel: Moderate
isProject: false
assumptions:
  - Default path is direct Bitrix HTTPS URLs in img src; proxy is opt-in via env after operational proof.
  - Webhook has catalog scope; download method allowed for the same integration used by callRestMethod.
  - Relative SRC values, if any, resolve against portal origin (configurable), not localhost.
reflections: []
todos:
  - id: verify-live-detailpicture-json
    content: Capture anonymized production catalog.product.get/list JSON for detailPicture shape
    status: cancelled
    dependencies: []
  - id: add-bitrix-public-base-env
    content: Add optional BITRIX24_PUBLIC_ORIGIN in .env.template + typed helper to join relative SRC
    status: completed
    dependencies: []
  - id: resolve-absolute-picture-urls
    content: Apply URL resolution in normalizePicture or transformProduct; keep placeholder if still empty
    status: completed
    dependencies: [add-bitrix-public-base-env]
  - id: implement-opt-in-media-proxy
    content: TO CREATE api route streaming catalog.product.download via locals.bitrix; env gate + limits
    status: completed
    dependencies: [resolve-absolute-picture-urls]
  - id: wire-proxy-product-urls
    content: When proxy env on, emit storefront-relative image URLs referencing the new route
    status: completed
    dependencies: [implement-opt-in-media-proxy]
  - id: tests-and-docs-media
    content: Extend catalog tests; document decision tree in docs/bitrix (direct vs proxy)
    status: completed
    dependencies: [wire-proxy-product-urls]
---

## Version History

### v2 — 2026-04-16
Implementation complete: `bitrix-public-url.ts`, `media.ts`, catalog picture delivery, `GET /api/bitrix/media`, env template, `docs/bitrix/API.md`, tests. `verify-live-detailpicture-json` remains operator-owned (cancelled).

### v1 — 2026-04-16
Initial plan. Scope separated from `feature-responsive-migration--catalog-bitrix-images.plan.md` (homepage/category tiles).

## Final validation

All todos completed. `pnpm run check`: 0 errors. Vitest: `bitrix-public-url.test.ts`, `catalog.test.ts`, `create-bitrix-repository.test.ts` passed.

## Issues

- `verify-live-detailpicture-json`: Cancelled — no production JSON in CI; operators validate on staging when convenient.

## Goal

Product cards and PDPs must show Bitrix-backed images without developers mistakenly calling `localhost/rest/...`. Prefer **direct absolute URLs** from REST; add **server-side URL resolution** for relative `SRC`; offer an **optional BFF proxy** when the browser cannot fetch Bitrix files anonymously or when policy requires same-origin media.

## Business Context

Merchandising updates pictures in Bitrix; the storefront should render them without redeploy and without broken `img` src. SEO and LCP depend on valid, cacheable image URLs.

## Related plan

| Plan | Scope |
|------|--------|
| `feature-responsive-migration--catalog-bitrix-images.plan.md` | Section pictures + category tiles on home/catalog |
| This plan | **Product** `detailPicture` / gallery URLs and delivery mechanics |

## Decisions

1. **Primary strategy (professional default)**: Use `detailPicture.SRC` from `catalog.product.list` / `catalog.product.get` when it is a stable, anonymous **absolute** HTTPS URL.
2. **Secondary**: If `SRC` is relative or protocol-relative, resolve using **`BITRIX24_PUBLIC_ORIGIN`** (e.g. `https://portal.bitrix24.ru`), never infer from `localhost`.
3. **Tertiary (opt-in)**: `BITRIX24_MEDIA_PROXY=1` (or equivalent) exposes `GET` under `app/src/routes/api/bitrix/…` that calls Bitrix on the server and streams bytes with `Cache-Control` and size ceiling.
4. **Non-goals in v1**: Full CDN replication (S3/R2 sync); signed URL product for public CDN (future sub-plan if traffic warrants).

## Assumptions

- Mock mode keeps current `/images/...` SRC fixtures unchanged.
- Rate limiting and Redis catalog cache behavior remain; proxy responses may need shorter TTL headers independent of Redis product list TTL.

## Architecture

```mermaid
flowchart TD
  subgraph ssr [SvelteKit]
    L[+page.server.ts loads]
    Cat[catalog slice transformProduct]
    API[optional GET /api/bitrix/media/...]
    L --> Cat
    Cat -->|direct https SRC| IMG[browser img src]
    Cat -->|proxy mode| API
    API --> IMG
  end
  subgraph bx [Bitrix24]
    PL[catalog.product.list/get]
    DL[catalog.product.download]
  end
  Cat --> PL
  API --> DL
```

## Implementation Context

| Location | Current behavior |
|----------|------------------|
| `app/src/lib/server/bitrix24/catalog.ts` | `normalizePicture` requires `SRC`; `transformProduct` sets `image` from `DETAIL_PICTURE?.SRC` or placeholder |
| `app/src/lib/server/bitrix24/client.ts` | Uses `BITRIX24_WEBHOOK_URL` as webhook **base** only; does not expose portal origin for relative URLs |
| `app/src/routes/api/bitrix/*` | JSON APIs only; **no** binary media proxy |

## File Changes

### `.env.template` (repository root)
- **What**: Document optional `BITRIX24_PUBLIC_ORIGIN` and optional `BITRIX24_MEDIA_PROXY` (boolean).
- **Why**: Operators can fix relative `SRC` without code changes; proxy is explicit opt-in.
- **Pattern**: Existing Bitrix env block in `.env.template`.

### TO CREATE `app/src/lib/server/bitrix24/bitrix-public-url.ts` (or extend `client.ts`)
- **What**: `resolveBitrixPublicOrigin(env)` — prefer explicit env; optional safe parse of **origin only** from `BITRIX24_WEBHOOK_URL` (strip path; never log full URL). `absolutePictureUrl(src: string): string`.
- **Why**: Single place for URL policy; avoids duplicating string logic in `catalog.ts`.
- **Pattern**: Pure functions; no network; mask secrets in any future logging.

### `app/src/lib/server/bitrix24/catalog.ts`
- **What**: After `normalizePicture`, if `SRC` is relative, prefix `resolveBitrixPublicOrigin`. If proxy mode env on, replace `image` / `images[]` with app-relative URLs including stable ids (productId, fileId) for the proxy route.
- **Why**: SSR HTML and JSON APIs expose correct browser-fetchable URLs.
- **Pattern**: `normalizePicture` at lines 112–121; `transformProduct` at lines 208–226.

### TO CREATE `app/src/routes/api/bitrix/media/+server.ts` (or nested path matching product/file ids)
- **What**: `GET` handler: validate params, call repository method wrapping `catalog.product.download` (or documented equivalent), stream body, set `Content-Type` / `Cache-Control`, max bytes guard, 404 on missing.
- **Why**: BFF path when direct URLs fail.
- **Pattern**: Other `app/src/routes/api/bitrix/*/+server.ts` JSON handlers; use `event.locals.bitrix` from `hooks.server.ts` line 18.

### `app/src/lib/server/bitrix24/repository-types.ts` / `rest-bitrix-repository.ts` / `mock-bitrix-repository.ts`
- **What**: Add `downloadCatalogProductFile` (or narrow name) on repository if not present; mock returns 404 or tiny fixture buffer for tests.
- **Why**: Proxy route stays thin; Bitrix calls stay in repository layer.
- **Pattern**: Match existing slice composition in `create-bitrix-repository.ts`.

### `app/src/lib/server/bitrix24/catalog.test.ts` (and new route test if project pattern exists)
- **What**: Relative SRC + origin → absolute; proxy flag → URL shape; mock download error paths.
- **Why**: Regression on URL logic without live Bitrix.
- **Pattern**: Existing `catalog.test.ts` assertions.

### `docs/bitrix/API.md` or `docs/bitrix/SETUP.md`
- **What**: Short decision tree — when to set `BITRIX24_PUBLIC_ORIGIN`, when to enable proxy, common mistake `localhost/rest`.
- **Why**: Operator runbook.
- **Pattern**: Existing docs tone in `docs/bitrix/`.

## Commits

### Commit 1: [frontend] Добавил публичный origin Bitrix для картинок товаров
- add-bitrix-public-base-env
- resolve-absolute-picture-urls

### Commit 2: [frontend] Реализовал опциональный прокси медиа каталога Bitrix
- implement-opt-in-media-proxy
- wire-proxy-product-urls

### Commit 3: [frontend] Покрыл тестами и задокументировал доставку медиа
- tests-and-docs-media

## Verification

- `cd app && pnpm run check`
- Mock: product `image` still resolves; relative SRC tests pass with fake origin.
- Production staging: browser Network tab — `img` requests hit Bitrix host (direct) or `/api/bitrix/...` (proxy); no 404 from wrong host.
- Load: confirm rate limiter behavior when proxy enabled (avoid per-page image stampedede beyond Bitrix limits).

## Risk Mitigation

- **Proxy abuse**: GET only, required query shape, max output bytes, optional internal rate limit per IP.
- **Cache stampede**: `Cache-Control` on proxy responses; consider short browser cache + long CDN only if fronted.
- **Webhook exposure**: Proxy must not echo webhook URL or accept arbitrary outbound URLs.
