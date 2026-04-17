# Blog / news data source (production)

## Chosen strategy

| Phase | ID | Behavior |
|-------|-----|----------|
| **Now** | **B4** | Default: empty slice — `getBlogPosts` → `[]`, count `0`, `getBlogPostBySlug` → `null`. HTTP **200** on `/news` and `/api/bitrix/blog-posts`. |
| Optional | **B1** | `BITRIX24_BLOG_SOURCE=bitrix` and `BITRIX24_NEWS_IBLOCK_ID` set → `iblock.element.list` with mappers to `BlogPost`. Webhook must allow **iblock** (or equivalent) REST scope. |
| Later | **B3** | Static JSON in repo — not implemented. |

## Env (repository root `.env.template`)

| Variable | Values | Effect |
|----------|--------|--------|
| `BITRIX24_BLOG_SOURCE` | unset / `empty` / whitespace | Empty slice (B4). `static` is reserved → treated as empty until B3 exists. |
| `BITRIX24_BLOG_SOURCE` | `bitrix` | Use Bitrix iblock when `BITRIX24_NEWS_IBLOCK_ID` is a positive integer; otherwise falls back to empty slice. |
| `BITRIX24_NEWS_IBLOCK_ID` | e.g. `42` | **IBLOCK_ID** filter for `iblock.element.list`. |

`simulateDelay` is a mock-only hint; production slices do not delay.

## Current implementation notes (B1)

- List/detail: `iblock.element.list` with filter `IBLOCK_ID`, `ACTIVE: Y`; slug detail adds `CODE` when present on the portal.
- Element fields mapped: `ID`, `NAME`, `CODE`, `PREVIEW_TEXT`, `DETAIL_TEXT`, `DETAIL_PICTURE` / `PREVIEW_PICTURE`, `DATE_ACTIVE_FROM` / `DATE_CREATE`, `ACTIVE`. Optional list `total` from Bitrix is passed through when the SDK returns it.
- If the method is missing or the scope is wrong, routes and API are hardened to prefer **200** with empty data where appropriate (see `news` loaders and `api/bitrix/blog-posts`).

## Future: static content (B3)

Committed data under the app repo; no Bitrix dependency. Implement as `createStaticBlogSlice` or equivalent when product asks for Git-controlled copy.

## Operator checklist

- [ ] Production smoke: `GET /news` → 200, empty list acceptable
- [ ] `GET /news/{unknown}` → 404
- [ ] `GET /api/bitrix/blog-posts` → 200, JSON `{ posts, total }`

## Related docs

- [WEBHOOKS.md](./WEBHOOKS.md) — incoming webhook setup
- [API.md](./API.md) — REST usage notes
