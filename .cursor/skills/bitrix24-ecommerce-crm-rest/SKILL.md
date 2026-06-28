---
name: bitrix24-ecommerce-crm-rest
description: "Bitrix24 REST for Belledar: single BITRIX24_WEBHOOK_URL (incoming), devops list UI path, catalog/sale/CRM rights, dotenv probes without reading secrets. Bitrix\u2192app cache webhook."
---

# Bitrix24 e‑commerce + CRM (REST operator)

## Belledar — env layout and LLM rules

- **Where variables live**: Runtime values are in **`app/.env`** (gitignored). **Committed reference only**: [`.env.template`](../../../.env.template) at **repo root** — copy names from there; never commit real URLs or secrets.
- **Forbidden for LLM / skill**: Open, read, or print `app/.env`, webhook URLs, path segments, or `BITRIX24_WEBHOOK_SECRET`. Do not paste hook URLs into chat. Use **variable names** and **scripts** only.
- **Allowed verification**: Run from **`app`** so Node resolves paths correctly:
  - `cd app && node scripts/utils/bitrix-test-connection.mjs` — loads `app/.env` via `dotenv` ([script](../../../app/scripts/utils/bitrix-test-connection.mjs)); prints **hostname only**, probes `catalog.catalog.list`, `catalog.product.list`, and **`catalog.price.list`** for the sample product; does not print secrets.
  - `cd app && pnpm run bitrix:backfill-images -- --dry-run` (or `node scripts/utils/bitrix-backfill-product-detail-pictures.mjs --dry-run`) — copies **`previewPicture` → `detailPicture`** for active products missing detail (REST `catalog.product.download` + `catalog.product.update` with `fileData`). Add `--placeholder` to set a minimal PNG when preview is missing. Incoming webhook must allow **catalog** writes; run **`pnpm run cache:clear`** if `REDIS_URL` is set after changes.
- **One incoming webhook → `BITRIX24_WEBHOOK_URL`**: Full base URL from Bitrix (path `/rest/{userId}/{code}/…`). Used only here for app→Bitrix REST in [`client.ts`](../../../app/src/lib/server/bitrix24/client.ts) (`B24Hook.fromWebhookUrl`). Required when `BITRIX24_MODE=production`.
- **Where it appears in Bitrix**: Integrations list **`https://{portal}/devops/list/`** (e.g. [devops list on a cloud portal](https://b24-c6qply.bitrix24.ru/devops/list/)); incoming webhook is created under **Developer resources** / ready-made scenarios, then copy the URL into `app/.env`.
- **Incoming webhook rights (RU UI)**: enable **Торговый каталог** (catalog), **Интернет-магазин** (sale), **CRM** (crm). Add **iblock** if blog/news REST is used.
- **Bitrix incoming UI has no separate “secret” field for REST**: The webhook **code** is in the URL path. **`BITRIX24_WEBHOOK_SECRET`** is **not** from that form — operator-generated for **Belledar’s** `/api/webhooks/bitrix` only (see below).
- **Bitrix → Belledar (cache invalidation)**: Outgoing webhook target `{PUBLIC_SITE_URL}/api/webhooks/bitrix` with HTTP header **`X-Webhook-Secret`** = **`BITRIX24_WEBHOOK_SECRET`** in `app/.env` (`openssl rand -hex 32`). Handler: [`api/webhooks/bitrix/+server.ts`](../../../app/src/routes/api/webhooks/bitrix/+server.ts). If Bitrix cannot send custom headers, use a proxy that adds `X-Webhook-Secret`.
- **Mode**: `BITRIX24_MODE` → `mock` \| `production`.
- **Catalog id**: `BITRIX24_CATALOG_IBLOCK_ID` optional; default **14** in test script if unset.
- **Blog/news**: `BITRIX24_BLOG_SOURCE`, `BITRIX24_NEWS_IBLOCK_ID` — [belledar-bitrix24-api](../belledar-bitrix24-api/SKILL.md).
- **Rate limit**: `BITRIX24_RATE_LIMIT_MS` in [`client.ts`](../../../app/src/lib/server/bitrix24/client.ts).

| Env name | Role |
|----------|------|
| `BITRIX24_WEBHOOK_URL` | Only incoming webhook base → all server REST calls to Bitrix |
| `BITRIX24_WEBHOOK_SECRET` | Belledar `/api/webhooks/bitrix` header verification; not the Bitrix REST URL |
| `BITRIX24_MODE` | `mock` \| `production` |
| `BITRIX24_CATALOG_IBLOCK_ID` | Trade catalog `iblockId` (default 14) |
| `BITRIX24_PUBLIC_ORIGIN` | Portal origin for relative `/upload/…` picture SRC (optional; else derived from webhook URL) |
| `BITRIX24_MEDIA_PROXY` | `0`/`false`/`no`/`off` disables `/api/bitrix/media`; when unset and `BITRIX24_MODE=production`, proxy is **on** (browser-safe images) |
| `BITRIX24_PRICE_CATALOG_GROUP_ID` | Optional; pick one `catalogGroupId` from `catalog.price.list` for storefront price |
| `BITRIX24_PRICE_CURRENCY` | Optional; default `RUB` when choosing a price row |
| `PUBLIC_SITE_URL` | Origin for Bitrix outgoing webhook URL |

SDK unwrap and mocks: [belledar-bitrix24-api](../belledar-bitrix24-api/SKILL.md).

## Canon

- Docs root: [apidocs.bitrix24.com](https://apidocs.bitrix24.com/)
- Prefer **incoming webhook** for server→Bitrix calls inside one account; **outgoing webhook** for Bitrix→your URL on events.
- Some methods need **admin** or are **unavailable** on webhooks (see each method page). Never expose full webhook URLs in chat/logs.

## Incoming webhook (create + call)

1. UI: **Applications** → **Developer resources** → **Ready-made scenarios** → **Other** → **Incoming webhook** (entries also visible at **`/devops/list/`** on the portal).
2. Set **name**, tick **Торговый каталог**, **Интернет-магазин**, **CRM** (and **iblock** if needed for news/blog), save.
3. Base URL shape: `https://{portal}/rest/{userId}/{secret}/{method}.json` — append `?field=value` or send **POST JSON** body per method (generator in UI shows exact shape).

| Bitrix UI (RU) | REST scope | Methods (examples) |
|----------------|------------|---------------------|
| Торговый каталог | catalog | `catalog.catalog.list`, `catalog.section.*`, `catalog.product.*` |
| Интернет-магазин | sale | `sale.basket.*`, `sale.order.*` |
| CRM | crm | `crm.item.*`, `crm.lead.*` (legacy) |
| User profile | user | `user.*` |
| Инфоблоки (if used) | iblock | `iblock.*` |

4. **Test**: UI **Execute** on a read method (`catalog.catalog.list`) before writing data.

### Example: call from automation

```http
POST https://EXAMPLE.bitrix24/rest/1/SECRET/catalog.product.add.json
Content-Type: application/json

{
  "fields": {
    "iblockId": 14,
    "name": "SKU display name",
    "active": "Y",
    "iblockSectionId": 42,
    "xmlId": "ext-10001",
    "code": "chair-oak"
  }
}
```

Replace `EXAMPLE`, `SECRET`, ids. Match **field names** to the method page ([catalog.product.add](https://apidocs.bitrix24.com/api-reference/catalog/product/catalog-product-add.html)).

## Outgoing webhook (event → your server)

1. UI: same section → **Outgoing webhook**.
2. Set **handler URL** (public HTTPS), pick **event** (e.g. `ONCRMLEADADD`, `CATALOG.PRODUCT.ON.ADD`).
3. Store **verification token** from Bitrix; reject requests missing valid token.
4. Expect **POST** `application/x-www-form-urlencoded` or form-like `$_REQUEST` payload with keys like: `event`, `data`, `ts`, `auth` (see [local webhooks](https://apidocs.bitrix24.com/local-integrations/local-webhooks.html)).
5. Open **network/firewall** from Bitrix cloud to your host if delivery fails.

Catalog product events index: [catalog product events](https://apidocs.bitrix24.com/api-reference/catalog/product/events/index.html).

## Catalog bootstrap (trade catalog)

1. **Resolve catalog row**: `catalog.catalog.list` → read `iblockId` (and related ids) for the storefront catalog you target.
2. **Section**: `catalog.section.add` with `iblockId`, `name`, optional `iblockSectionId` (parent), `code`, `xmlId`, `active`.
3. **Product**: `catalog.product.add` with at least `iblockId`, `name`; set `iblockSectionId` and/or section links per method doc; use `xmlId`/`code` for sync keys; images often **base64** fields per doc.
4. **Read lists** (storefront): `catalog.product.list` — filters use keys like **`active: "Y"`**, sort via structured **`order`**; section filter commonly **`iblockSectionId`** (verify on [catalog.product.list](https://apidocs.bitrix24.com/api-reference/catalog/product/catalog-product-list.html)).

```json
{
  "filter": { "iblockId": 14, "active": "Y", "iblockSectionId": 42 },
  "order": { "id": "desc" },
  "select": ["id", "name", "iblockSectionId", "active"]
}
```

5. **Prices / offers**: if SKUs are split to offers, follow **Prices** / **Offers** sections in catalog docs (do not assume single-method checkout without reading those pages).

## CRM (capture leads/deals as SPA owner)

- **Create lead (preferred)**: `crm.item.add` with `"entityTypeId": 1` and `fields` ([crm.item.add](https://apidocs.bitrix24.com/api-reference/crm/universal/crm-item-add.html)).
- **Legacy**: `crm.lead.add` — treat as **deprecated** in new work; migrate callers to `crm.item.add` when touching code.
- **Custom fields**: respect `useOriginalUfNames` / UF naming from the same doc.

```json
{
  "entityTypeId": 1,
  "fields": {
    "title": "Site form: design order",
    "NAME": "Ann",
    "LAST_NAME": "K.",
    "PHONE": [{ "VALUE": "+10000000000", "VALUE_TYPE": "WORK" }],
    "EMAIL": [{ "VALUE": "a@ex.com", "VALUE_TYPE": "WORK" }],
    "SOURCE_ID": "WEB"
  }
}
```

Adjust fields to your portal’s required/status/source dictionaries (`crm.status.list`, etc., per CRM docs if stages fail).

## Online store (sale)

- Namespace overview: [sale](https://apidocs.bitrix24.com/api-reference/sale/index.html).
- **Orders** usually assume **basket / basket items** first; read [sale.order.add](https://apidocs.bitrix24.com/api-reference/sale/order/sale-order-add.html) and related **basket** methods before implementing checkout—do not “attach lines” blindly without the doc sequence.
- Typical scalars on orders include **site id** (`lid`, often `s1`), **person type**, **currency** — confirm on method page for your edition.

## LLM checklist (short)

- [ ] Pick **incoming** vs **outgoing** flow.
- [ ] Match **permission** set to every method you will call.
- [ ] Run **`catalog.catalog.list`** before **`*.add`** to pin `iblockId`.
- [ ] Use method pages for **exact** field casing and required admin flag.
- [ ] For events, verify **symbolic event name** on the official event page.
- [ ] Never read or paste `app/.env` contents, webhook URLs, or secrets; run `cd app && node scripts/utils/bitrix-test-connection.mjs` for masked connectivity only.
- [ ] Belledar: align **incoming** Bitrix permissions with methods used in [`rest-bitrix-repository.ts`](../../../app/src/lib/server/bitrix24/rest-bitrix-repository.ts) / slices; align **outgoing** events with [`api/webhooks/bitrix`](../../../app/src/routes/api/webhooks/bitrix/+server.ts) handlers.
