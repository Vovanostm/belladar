# Bitrix24 follow-up delivery (production gaps + hardening)

**Branch**: `feature/responsive-migration`  
**Depends on**: [feature-responsive-migration--bitrix-repository.plan.md](./feature-responsive-migration--bitrix-repository.plan.md) (repository refactor landed)  
**Canonical**: this file for **remaining product work** after the repository milestone.

## Objective

Close gaps found in post-implementation review and browser smoke: **production** blog and brand surfaces must not 500 core routes; **mode selection** must be unambiguous; **tests** must cover REST paths and failure cases; optional **catalog media** fixes for Bitrix-hosted image URLs.

## Success criteria

- [ ] `GET /news` and `GET /news/[slug]` return **200** in `BITRIX24_MODE=production` **or** return a deliberate **503/404 + friendly page** with documented operator action (no uncaught throw from `createUnavailableBlogSlice`).
- [ ] `GET /brands` and `GET /brand/[slug]` behave consistently in production: either real brand data from Bitrix or the same deliberate degradation strategy as blog.
- [ ] `createBitrixRepository` treats `BITRIX24_MODE` safely: trim, case-normalize, treat empty string as **mock** (or document opposite in `.env.template` and enforce one rule).
- [ ] Vitest: `callRestMethod` / SDK envelope unwrap; missing `BITRIX24_WEBHOOK_URL` throws predictably; optional `createRestBitrixRepository` integration with mocked `B24Hook`.
- [ ] `pnpm run check` passes; `vitest run src/lib/server/bitrix24` passes.
- [ ] Smoke: home, catalog, news, brands in **mock** and **production** modes recorded in test plan or manual checklist.

## Constraints

- English-only code and user-facing copy where you touch strings.
- No secrets in plans or committed fixtures; mask webhooks in logs.
- Prefer **one** Bitrix source of truth per entity (iblock list, CRM, or external CMS) — document choice in `docs/bitrix/` in one short paragraph when implementing.

---

## Phase A — Factory and env normalization

**Why**: Review noted `BITRIX24_MODE=""` selects REST today (`(e.BITRIX24_MODE ?? 'mock') === 'mock'` is false for empty string).

**Files**

- `app/src/lib/server/bitrix24/create-bitrix-repository.ts`
- `app/.env.template` (document allowed values: `mock`, `production`; whitespace rules)

**Steps**

1. Add `normalizeBitrixMode(raw: string | undefined): 'mock' | 'production'` — trim, lowercase; map `''` and unknown values to **mock** or **production** per product decision (recommend: invalid → `mock` for local safety).
2. Use normalized mode in `createBitrixRepository` only.
3. Extend `create-bitrix-repository.test.ts` with cases: `undefined`, `''`, `'  mock  '`, `'PRODUCTION'`, garbage string.

**Done when**: Tests cover edge cases; template explains behavior.

---

## Phase B — Production blog

**Detailed plan:** [feature-responsive-migration--production-blog-news.plan.md](./feature-responsive-migration--production-blog-news.plan.md) (strategies B1–B4, file list, verification).

**Why**: `createUnavailableBlogSlice` throws; `/news` returns **500** when REST repo is active.

**Options** (pick one in implementation; document in `docs/bitrix/blog.md`):

| Option | Pros | Cons |
|--------|------|------|
| B1: Bitrix **iblock/list** for news (same portal) | Single stack | Mapping + fields |
| B2: **lists/news** or **crm** entity | If portal already uses it | Discovery |
| B3: **Static / MD** in repo or headless CMS | Fast | Out of Bitrix |
| B4: **Graceful empty**: routes catch “not implemented”, show empty state + banner | No Bitrix blog yet | Product/UX sign-off |

**Files (typical for B1/B2)**

- `app/src/lib/server/bitrix24/blog.ts` — add `createRestBlogSlice(callMethod)` mirroring list/detail REST contracts.
- `app/src/lib/server/bitrix24/rest-bitrix-repository.ts` — wire `createRestBlogSlice` instead of `createUnavailableBlogSlice`.
- `app/src/lib/server/bitrix24/repository-types.ts` — only if signatures change.
- `app/src/routes/news/+page.server.ts`, `news/[slug]/+page.server.ts` — map Bitrix errors to `error()` with correct status if needed.

**Done when**: Production smoke: `/news` **200** (with data or empty state per B4); API `api/bitrix/blog-posts` aligned.

---

## Phase C — Production brands

**Why**: `createRestBrandsSlice` throws on `getBrands`, `getBrandBySlug`, `getProductsByBrand`; only `getProductCountsByBrand` works via catalog.

**Approach**

1. **Minimum**: Derive brand list from **catalog products** (distinct `PROPERTY_BRAND` + slug heuristic) so `/brands` and `/brand/[slug]` work without a separate Bitrix “brands” entity — document limitation.
2. **Full**: If portal has **highloadblock** or **iblock** for brands, implement `catalog`/`crm` list and map to `Brand` type.

**Files**

- `app/src/lib/server/bitrix24/brands.ts` — replace `na` stubs in REST path with real or derived implementation.
- Tests for derived-brand behavior if minimum path.

**Done when**: `/brands` and `/brand/[slug]` **200** in production smoke (or same graceful degradation as blog if product defers).

---

## Phase D — REST client tests and rate limiter (optional hardening)

**Detailed plan:** [feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md](./feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md) (unwrap + `callRestMethod`, missing webhook, optional rate-limit factory).

**Why**: Review flagged module-level `lastCallTime` in `client.ts` coupling all requests in one process.

**Files**

- `app/src/lib/server/bitrix24/client.ts`
- `app/src/lib/server/bitrix24/client.test.ts`

**Steps**

1. Add tests for `callRestMethod` with mocked SDK returning `_data.result` envelope.
2. Test `getSdk()` when `BITRIX24_WEBHOOK_URL` is missing (clear error message, no network).
3. **Optional**: move rate-limit state behind a factory `createRestClientContext()` injected per repository instance (larger refactor — separate commit).

**Done when**: Client tests cover unwrap + missing URL; rate limiter decision documented if deferred.

---

## Phase E — Catalog product images (Bitrix download URLs)

**Why**: Browser smoke showed **404** on paths like `/rest/catalog.product.download?...` — storefront origin is not Bitrix; relative image URLs from API must be rewritten to absolute portal URLs or proxied.

**Files** (discover during implementation)

- `app/src/lib/server/bitrix24/catalog.ts` (normalization) or dedicated `image-url.ts`
- Possibly `app/src/routes/...` proxy route (only if product approves)

**Done when**: Catalog and product detail show images in production without console spam; document required env (e.g. public portal base URL) in `.env.template`.

---

## Verification

```bash
cd app && pnpm run check
cd app && pnpm exec vitest run src/lib/server/bitrix24
```

**Manual / browser** (both modes):

- `BITRIX24_MODE=mock`: `/`, `/catalog`, `/news`, `/brands`
- `BITRIX24_MODE=production` + valid webhook: same routes after Phases B–C (or acceptable degradation)

---

## Risks

| Risk | Mitigation |
|------|------------|
| Bitrix blog entity unknown on portal | Phase B option B4 first; then iterate to B1 |
| Brand slugs collide | Use id-based URLs or portal `CODE` field |
| Image URL rewrite breaks CDN | Feature-flag proxy |

---

## Done-when (summary)

- [ ] Phase A complete (mode normalization + tests).
- [ ] Phase B complete (blog production or graceful UX).
- [ ] Phase C complete (brands production or derived + documented).
- [ ] Phase D complete or explicitly waived with ticket.
- [ ] Phase E complete or spun off to a separate plan if scope explodes.

---

## Archived / superseded

None.
