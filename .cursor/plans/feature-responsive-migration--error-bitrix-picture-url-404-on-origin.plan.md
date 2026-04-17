---
name: Bitrix picture URLs — 404, CORB, REST download SRC
overview: >-
  Bitrix may return DETAIL_PICTURE.SRC as catalog.product.download (path /rest/... on portal or full https URL).
  Leading-slash paths resolve on storefront origin (404). Full portal /rest/ URLs in img src get CORB (non-image body).
  Normalize in the catalog mapper: prefer /api/bitrix/media when file+product ids exist; fix resolvePictureSrc for /rest/;
  align proxy gate and operator docs.
branch: feature/responsive-migration
created: 2026-04-16
updated: 2026-04-16
version: 2
complexity: M
confidence: 90
confidenceSources:
  - Read app/src/lib/server/bitrix24/catalog.ts mapPictureToClientUrl (lines 142-153)
  - Read app/src/lib/server/bitrix24/bitrix-public-url.ts resolvePictureSrc
  - Read app/src/routes/+page.server.ts catalogCategories uses prod.image (lines 57-64)
  - Read app/src/routes/api/bitrix/media/+server.ts BITRIX24_MEDIA_PROXY gate (lines 11-19)
  - Desktop QA (Chrome DevTools): CORB on homepage category tiles; img url host bitrix24.ru path /rest/catalog.product.download
confidenceGaps:
  - Rare SRC shapes (query-only, different method name) may need helper tweak after one live JSON sample.
impactScore: High
impactScoreValue: 13
riskLevel: Moderate
isProject: false
assumptions:
  - When SRC matches REST download pattern and DETAIL_PICTURE.id + product id exist, storefront can serve bytes via existing media slice.
  - Operators accept BITRIX24_MEDIA_PROXY=1 for environments where Bitrix returns download URLs, unless plan implements a narrower auto-gate (see Decisions).
reflections: []
todos:
  - id: add-bitrix-download-src-detector
    content: Add pure helper isCatalogProductDownloadSrc (path or full URL) in bitrix-public-url.ts
    status: pending
    dependencies: []
  - id: fix-mapPicture-rest-download
    content: mapPictureToClientUrl — if detector(SRC) and pic.ID → catalogMediaProxyPath; else resolvePictureSrc
    status: pending
    dependencies: [add-bitrix-download-src-detector]
  - id: fix-resolvePictureSrc-relative-rest
    content: Prepend publicOrigin for /rest/... so same-origin 404 cannot occur when origin configured
    status: pending
    dependencies: [add-bitrix-download-src-detector]
  - id: align-proxy-gate-or-env-default
    content: Either document BITRIX24_MEDIA_PROXY=1 as required for download-SRC tenants OR narrow +server allowlist
    status: pending
    dependencies: [fix-mapPicture-rest-download]
  - id: tests-and-verify-network
    content: Unit tests for detector + mapper; manual Network no CORB on home category tiles with proxy on
    status: pending
    dependencies: [align-proxy-gate-or-env-default, fix-resolvePictureSrc-relative-rest]
---

## Version History

### v2 — 2026-04-16

Merged **desktop QA** finding: full `https://{portal}.bitrix24.…/rest/catalog.product.download?…` in `img` → **CORB** (count 2 on `/`). v1 covered relative `/rest/` on storefront origin → **404**. Single mapper + URL helper fix should address both. Todos rewritten for detector-first flow.

### v1 — 2026-04-16

Initial. Related UI: `feature-responsive-migration--catalog-bitrix-images.plan.md` (tiles); this file is **URL defect** only.

## Goal

Homepage **Каталог** tiles, product lists, and PDP images must load without **404**, **CORB**, or broken placeholders when Bitrix returns **REST download** URLs in `SRC`.

## Business Context

Category and product visuals match merchandising; broken tiles hurt trust and SEO (LCP on real images).

## Impact Analysis

| Dimension | Score | Note |
|-----------|-------|------|
| User | 4 | Visible broken or grey tiles |
| Business | 4 | Catalog story incomplete |
| Technical | 3 | Centralized mapper + small route/docs |
| Team | 2 | Clear env contract |

## Decisions

1. **Detection**: Treat `SRC` as download-API when pathname includes `catalog.product.download` (and optionally `fields[` query shape) — implement conservatively to avoid rewriting real CDN image URLs.
2. **Primary fix**: If **file id** and **product id** exist, emit **`/api/bitrix/media?...`** (same as proxy mode today) **whenever** `SRC` matches detector, not only when `BITRIX24_MEDIA_PROXY` is on — *or* require proxy flag: choose in todo `align-proxy-gate-or-env-default` (if flag required, mapper must not emit proxy URL when flag off → use placeholder or absolute portal URL attempt).
3. **Recommended product default**: Emit proxy path when detector matches + IDs present **and** keep `GET /api/bitrix/media` gated by `BITRIX24_MEDIA_PROXY` **only if** plan documents mandatory `=1` for production; **alternative** — allow media route in `production` Bitrix mode without extra flag (tighter validation + abuse limits). Pick one in implementation.

## Architecture

```mermaid
flowchart LR
  SRC[DETAIL_PICTURE.SRC]
  D{download URL pattern?}
  ID[file id + product id]
  P[/api/bitrix/media]
  R[resolvePictureSrc + publicOrigin]
  PH[placeholder]
  SRC --> D
  D -->|yes + ids| ID --> P
  D -->|yes no ids| PH
  D -->|no| R
```

## Implementation Context

| Location | Role |
|----------|------|
| ```57:64:app/src/routes/+page.server.ts``` | `imageSrc: prod?.image` — inherits `Product.image` from catalog mapper |
| ```142:153:app/src/lib/server/bitrix24/catalog.ts``` | `mapPictureToClientUrl` — single choke point |
| ```39:48:app/src/lib/server/bitrix24/bitrix-public-url.ts``` | `resolvePictureSrc` — `/rest/` must not stay host-relative on store |
| ```11:19:app/src/routes/api/bitrix/media/+server.ts``` | Returns 404 if proxy env off — must align with mapper behavior |

## File Changes

### `app/src/lib/server/bitrix24/bitrix-public-url.ts`

- **What**: `isCatalogProductDownloadSrc(src: string): boolean` (path + full URL). Extend `resolvePictureSrc`: if `s.startsWith('/rest/')` and `publicOrigin`, return `${publicOrigin}${s}`.
- **Why**: Same-origin 404 and consistent portal base for API-shaped paths.
- **Pattern**: Keep pure functions; add tests in `bitrix-public-url.test.ts`.

### `app/src/lib/server/bitrix24/catalog.ts`

- **What**: In `mapPictureToClientUrl`, if `isCatalogProductDownloadSrc(pic.SRC)` and `pic.ID` and `productId`, return `catalogMediaProxyPath` per **Decision 2/3** (respect proxy gate or always emit and document env).
- **Why**: `img` never points at raw Bitrix download REST URL.
- **Pattern**: ```142:153:app/src/lib/server/bitrix24/catalog.ts```

### `app/src/routes/api/bitrix/media/+server.ts` (optional)

- **What**: If choosing “allow in production without flag”, narrow `GET` allowlist + rate limit; else only update comments.
- **Why**: Mapper and route must agree.

### `.env.template` / `docs/bitrix/API.md`

- **What**: State that tenants returning download URLs need `BITRIX24_MEDIA_PROXY=1` (or document auto-behavior if implemented).
- **Why**: Operator runbook.

## Commits

### Commit 1: [frontend] Детектор и нормализация SRC catalog.product.download

- add-bitrix-download-src-detector
- fix-mapPicture-rest-download
- fix-resolvePictureSrc-relative-rest

### Commit 2: [frontend] Согласовал прокси медиа и документацию

- align-proxy-gate-or-env-default

### Commit 3: [frontend] Тесты и проверка сети для картинок Bitrix

- tests-and-verify-network

## Verification

- `pnpm run check`; extend `bitrix-public-url.test.ts` and `catalog.test.ts`.
- Browser: homepage **Каталог** tiles — **200** on image requests, **no CORB** issues in console.
- Optional: `/catalog`, PDP sample with Bitrix-backed product.

## Risk Mitigation

- **False positive detector**: Limit to `catalog.product.download` substring + optional query keys; add regression tests.
- **Abuse**: Keep `TOKEN_RE` / `FIELD_RE` on media route; do not broaden params without review.

## Issues

- None (v2 replaces open questions from v1 `decide-delivery-mode` with Decision block).
