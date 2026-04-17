# Bitrix24 repository composition (single mode decision root)

**Branch**: `feature/responsive-migration`  
**Canonical**: this file.

## Objective

Replace scattered `BITRIX24_MODE` / mock branching across Bitrix domain modules with a **single composition root** that constructs a `BitrixRepository` (or equivalent facade). Production REST traffic uses a thin SDK client only; mock behavior is implemented by a dedicated mock repository backed by `mock/mock-client.ts` and fixtures. Routes and API handlers consume `event.locals.bitrix` (preferred) and never branch on mode.

## Success criteria

- [ ] Exactly one place reads `BITRIX24_MODE` (and related env) to choose implementation: `createBitrixRepository(env)` (or documented singleton wrapper). `hooks.server.ts` assigns the result to `event.locals.bitrix`.
- [ ] `app/src/lib/server/bitrix24/catalog.ts`, `brands.ts`, `blog.ts` contain **no** `(env.BITRIX24_MODE ?? 'mock')` / `isBitrixMockMode` / equivalent mode checks.
- [ ] `orders.ts` and `leads.ts` contain **no** mode reads and **no** imports of a mock-capable `callMethod`; `createOrder` / `createLead` are invoked through the same repository (or ports injected from it) so `api/checkout/+server.ts` and `contacts/+page.server.ts` keep working in mock and production.
- [ ] `client.ts` (or renamed REST module): **`callMethod` has no mock branch**; it only invokes the Bitrix SDK webhook path. Mock catalog, orders, and leads use `MockBitrixRepository` → `callMockMethod` / fixtures (including `sale.order.*`, `crm.lead.add`), not `callMethod`.
- [ ] `effectiveCatalogIblockId` (and mock catalog iblock resolution): **no mode read inside catalog logic**; mock vs REST strategy supplies iblock discovery behavior at factory/repository construction.
- [ ] Blog: **one public API** in `blog.ts`; duplicate `getBlogPosts` / `getBlogPostBySlug` removed from `catalog.ts`. `news/[slug]/+page.server.ts` imports blog helpers from `blog.ts` (not `catalog.ts`).
- [ ] **No** `client.ts` re-exports of `brands` / `blog` (and no new `catalog` → `client` → `brands` → `catalog` cycle). Route and API handlers do not import `catalog` / `brands` / `blog` / `orders` / `leads` for runtime calls; they use `event.locals.bitrix` (type-only imports from `types.ts` remain acceptable).
- [ ] `brands` does not introduce a new import cycle with `catalog`: either **one repository object** exposing both catalog + brands operations, or **injected catalog port** (e.g. `getProducts`) passed into brands factory from composition root.
- [ ] `pnpm run check` passes; `vitest run` for `app/src/lib/server/bitrix24` passes.

## Constraints

- Stack: SvelteKit 2, TypeScript strict, existing Redis cache keys/TTL for catalog lists where applicable.
- Do not leak webhook URLs, `BITRIX24_WEBHOOK_SECRET`, or other secrets into plans, logs, or test fixtures; use placeholders in docs and masked patterns in verification output (see [AGENTS.md](../../AGENTS.md)).
- English-only code and docs touched by this work.

## Blast radius

| Surface | Impact |
|---------|--------|
| `hooks.server.ts` | Every request gets `locals.bitrix`; failure to construct repository affects all Bitrix-backed pages and APIs. |
| Server routes / API | All listed `+page.server.ts` and `+server.ts` files must switch from static domain imports to `locals.bitrix` (or thin facades that only forward `locals`). |
| `client.ts` | Removing mock from `callMethod` breaks any caller that still imports it for mock mode; `orders` / `leads` / tests must migrate in the same change set. |
| Redis | Catalog caching must keep the same key semantics when moving iblock resolution behind the repository. |
| Tests | Vitest suites that set `BITRIX24_MODE` and rely on `callMethod` mock need mock repository or direct `callMockMethod`. |
| Out of scope | `app/src/routes/api/webhooks/bitrix/+server.ts` (cache invalidation only), Storybook/components that import only `types.ts` — no `locals` change. |

## Context

- Current mode checks: `catalog.ts` (`isBitrixMockMode`, duplicated blog block), `brands.ts`, `blog.ts` inline; `client.ts` `getMode` / `callMethod` mock branch; `client.ts` re-exports `brands` / `blog`.
- `news/[slug]/+page.server.ts` imports `getBlogPostBySlug` from `catalog.ts` (duplicate API).
- Blog behavior split: `blog.ts` uses **offset/limit**; `catalog.ts` copy uses **tag filter**, **sort by `publishedAt`**, **random delay** — must be merged in `blog.ts` (see Risks).
- `mock/mock-client.ts` `handleProductList` does not apply `iblockId` from filters (research note); optional hardening if required for fixture fidelity.

## Current state / gaps

| Area | Today | Gap |
|------|--------|-----|
| Mode | Many modules read `env.BITRIX24_MODE` | Single factory only |
| REST client | `callMethod` switches mock vs SDK | SDK-only `callMethod` on REST path |
| Catalog iblock | `effectiveCatalogIblockId` branches on mock | Factory chooses mock default vs `catalog.catalog.list` discovery |
| Blog | Duplicated in `catalog.ts` | Single `blog.ts`; fix `news/[slug]` import |
| Graph | `client` re-exports → cycle risk with `catalog` → `client` | Remove re-exports; repository composition |
| Request scope | `hooks.server.ts` has no Bitrix handle | Attach repository to `locals` |

## Approach

### 1. Types and repository surface

**Files (create/edit)**:

- **Create** `app/src/lib/server/bitrix24/repository-types.ts` (or colocate in `bitrix-repository.ts`): interfaces for catalog operations (`getProducts`, `getCategories`, `effectiveCatalogIblockId` if exposed, etc.), brands, blog, and any shared deps type for `getProducts` injection.
- **Edit** `app/src/app.d.ts`: extend `App.Locals` with `bitrix: import('...').BitrixRepository` (concrete type or interface).

**Dependency**: none.

### 2. REST-only SDK client

**Files**:

- **Edit** `app/src/lib/server/bitrix24/client.ts`: remove `getMode` mock branch from `callMethod`; remove `callMockMethod` import and mock path; keep rate limit, retry, envelope unwrap, tracing. Remove `isMockMode` if nothing legitimate remains, or restrict to factory-only internal use (prefer remove from public surface).
- **Remove** re-exports: `export { getBrands, ... } from './brands'` and `export { getBlogPosts, ... } from './blog'`; `export { sdk }` only if still needed — prefer internal to REST repository.

**Consumers**: **Edit** `app/src/lib/server/bitrix24/catalog.test.ts`, `client.test.ts`, `orders.test.ts`, `orders.ts`, `leads.ts` — any import expecting mock from `callMethod` must call mock repository or mock `callMockMethod` directly in tests.

### 3. Mock repository

**Files**:

- **Create** `app/src/lib/server/bitrix24/mock-bitrix-repository.ts` (name per project convention): implements catalog/brands/blog (and orders/leads if they currently use `callMethod` + mock) by delegating to `mock/mock-client.ts` and fixtures. Catalog slice uses **configured** `BITRIX24_CATALOG_IBLOCK_ID` / default `14` for mock iblock — **no** `BITRIX24_MODE` read here.
- **Edit** `app/src/lib/server/bitrix24/mock/mock-client.ts` (optional follow-up): if product fidelity requires, apply `filter.iblockId` / `filter.iblock_id` in `handleProductList` / `handleSectionList` when present.

### 4. REST repository

**Files**:

- **Create** `app/src/lib/server/bitrix24/rest-bitrix-repository.ts`: wraps SDK-only `callMethod`; implements same interfaces as mock. `effectiveCatalogIblockId` uses discovery via `catalog.catalog.list` when env iblock unset (current production behavior), without reading mode inside catalog helpers.

### 5. Factory (composition root)

**Files**:

- **Create** `app/src/lib/server/bitrix24/create-bitrix-repository.ts` (or `factory.ts`): `export function createBitrixRepository(env: ...): BitrixRepository` — **only** place that evaluates `BITRIX24_MODE ?? 'mock'` and instantiates mock vs REST implementation.
- **Document** in plan comment block or `AGENTS.md` / Bitrix skill (minimal): if `locals` is unavailable (scripts, one-off nodes), use `createBitrixRepository(env)` once per process for CLI — avoid duplicate singletons unless documented.

### 6. Refactor domain modules to be mode-agnostic

**Files**:

- **Edit** `app/src/lib/server/bitrix24/catalog.ts`: strip `isBitrixMockMode` and blog block (lines ~383–428); accept `BitrixRepository` or a narrow `CatalogPort` passed from load functions **or** export functions that take `deps: { callMethod }` / repository as first parameter — **stakeholder preference**: repository from `locals` at route boundary; internal helpers remain pure where possible. Move `effectiveCatalogIblockId` strategy into repository construction (mock: sync default; REST: async discovery).
- **Edit** `app/src/lib/server/bitrix24/brands.ts`: remove mode checks; implement via repository methods **or** accept injected `getProducts` from same repository instance built in factory (breaks `brands` → `catalog` static import if catalog becomes repository-only).
- **Edit** `app/src/lib/server/bitrix24/blog.ts`: merge options from removed `catalog.ts` blog (`tag`, sort by `publishedAt`, optional delay). Support existing callers: `limit` + `offset` for list pagination (`news/+page`, `api/bitrix/blog-posts`), and `limit` + `tag` for `brands/+page.server.ts` if used — verify call sites and unify option type.
- **Edit** `app/src/lib/server/bitrix24/orders.ts`, `leads.ts`: stop importing `./client` `callMethod` directly; use repository-injected `callMethod` (REST only) or `callMockMethod` via mock repository slice so mock mode survives removal of the client mock branch.

### 7. Hooks and route/API wiring

**Files**:

- **Edit** `app/src/hooks.server.ts`: `import { env } from '$env/dynamic/private'` (same module as current Bitrix domain code). After `requestId` / `log`, set `event.locals.bitrix = createBitrixRepository(env)` so every `ServerLoad` / `RequestHandler` sees a per-request instance (or document a single cached instance if you intentionally reuse — default is per-request for safe env reads).
- **Edit** every server entry below: replace runtime imports from `catalog`, `brands`, `blog`, `orders`, `leads` with `event.locals.bitrix` (or a single re-export file that only forwards `locals` — **no** new mode checks in shims). Prefer `locals.bitrix.catalog.getProducts` style over resurrecting static `getProducts` that reads `env`.

**Route/API checklist** (reconcile with `rg` before merge; paths are current repo state):

- `app/src/routes/+layout.server.ts` — categories
- `app/src/routes/+page.server.ts` — products
- `app/src/routes/catalog/+page.server.ts`, `app/src/routes/catalog/[slug]/+page.server.ts`
- `app/src/routes/products/+page.server.ts`, `app/src/routes/products/[slug]/+page.server.ts`, `app/src/routes/product/[id]/+page.server.ts`
- `app/src/routes/brands/+page.server.ts`, `app/src/routes/brand/[slug]/+page.server.ts`
- `app/src/routes/news/+page.server.ts`, `app/src/routes/news/[slug]/+page.server.ts` — split: `getBlogPostBySlug` from `blog.ts` via repository; `getProducts` via repository catalog
- `app/src/routes/contacts/+page.server.ts` — leads
- `app/src/routes/api/checkout/+server.ts` — orders
- `app/src/routes/api/bitrix/products/+server.ts`, `product/[id]/+server.ts`, `categories/+server.ts`, `brands/+server.ts`, `blog-posts/+server.ts`

**Excluded from wiring**: imports of `import type { … } from '$lib/server/bitrix24/types'` in routes or Storybook — unchanged.

### 8. Tests and regression strategy

**Unit (required)**:

- **Edit** `app/src/lib/server/bitrix24/catalog.test.ts`, `client.test.ts`, `orders.test.ts` (and `leads` tests if present): construct `MockBitrixRepository` or stub REST `callMethod`; never depend on `callMethod` dispatching to `callMockMethod`.
- **Add** `app/src/lib/server/bitrix24/create-bitrix-repository.test.ts` (recommended): assert factory selects mock vs REST from `BITRIX24_MODE` only in this module.

**Integration / E2E (timeboxed)**:

- `cd app && pnpm run test:integration` — exercises Bitrix-backed flows with `BITRIX24_MODE=mock` ([AGENTS.md](../../AGENTS.md)); run after route wiring if CI or local time allows.
- `cd app && pnpm run test:e2e` — optional smoke if critical paths (catalog, checkout, contacts) were touched.

**Manual**: `pnpm run bitrix:test` against a non-production portal when validating production mode (masked output only).

## Risks and mitigations

| Risk | Mitigation |
|------|------------|
| **Blog parity**: merged `blog.ts` may change ordering, tagging, or latency vs either legacy path | Inventory call sites (`news/+page.server.ts`, `api/bitrix/blog-posts/+server.ts`, `brands/+page.server.ts`, stories). Preserve **sort by `publishedAt` desc**, **tag filter**, **pagination via offset/limit**; make **delay** configurable or align with `mock/delays.ts` for consistency. Add vitest cases for tag + offset + sort. |
| **Large route refactor** | Introduce repository first; migrate routes in a second pass within same PR if small, or document intermediate shim exports that delegate to `createBitrixRepository` only from hooks (avoid shims that reintroduce mode checks). |
| **Cache keys** | Ensure Redis cache still keys off iblock id + filters; repository should supply same iblock id semantics as today for REST. |
| **mock iblockId ignored** | If tests or catalog filters depend on iblock scoping in mock, implement filter in `mock-client.ts` or document limitation. |

## Verification

**Grep gates** (from repo root; expect **no matches** in domain modules except factory):

```bash
rg "BITRIX24_MODE|isBitrixMockMode" app/src/lib/server/bitrix24 --glob '!**/create-bitrix-repository.ts'
```

(Adjust exclusion to the single factory file path you introduce.)

```bash
rg "getMode\(\)|isMockMode" app/src/lib/server/bitrix24/client.ts
```

Expect: no `getMode` / `isMockMode` and no `callMockMethod` import in `client.ts`.

```bash
rg "getBlogPosts|getBlogPostBySlug" app/src/lib/server/bitrix24/catalog.ts
```

Expect: no blog exports from `catalog.ts`.

```bash
rg '\./(brands|blog)' app/src/lib/server/bitrix24/client.ts
```

Expect: no `./brands` or `./blog` import paths in `client.ts` (re-exports removed).

```bash
rg 'from \$lib/server/bitrix24/(catalog|brands|blog|orders|leads)' app/src/routes
```

Expect: **no** runtime imports of those modules under `routes/` (type-only lines from `types.ts` are allowed — if this pattern false-positives on `types`, narrow with a second pass or exclude `types` explicitly).

**Typecheck**:

```bash
cd app && pnpm run check
```

**Unit tests (Bitrix24)**:

```bash
cd app && pnpm exec vitest run src/lib/server/bitrix24
```

**Optional**: `pnpm run test:e2e` and/or `pnpm run test:integration` per §8 after route wiring.

## Quality gates

**Hard**

- `pnpm run check` fails after edits.
- `vitest run src/lib/server/bitrix24` fails.
- New `BITRIX24_MODE` checks appear outside the factory module.
- `callMethod` in REST client still dispatches to `callMockMethod`.
- `catalog.ts` still exports blog functions or imports blog-only concerns from wrong module.

**Soft**

- `mock-client` iblock filter not implemented if no test proves need; document in `docs/bitrix/` or module README one line.

**Final gate bundle**

- `cd app && pnpm run check`
- `cd app && pnpm exec vitest run src/lib/server/bitrix24`
- All grep gates in §Verification (including routes + `client` re-exports)
- When routes changed: `cd app && pnpm run test:integration` if available in CI/local workflow

**Escalation**

- Max two correction iterations on test failures; then report failing file + assertion + last command output (no secrets).

## Done-when

- [ ] `event.locals.bitrix` typed in `app.d.ts` and set in `hooks.server.ts` using `$env/dynamic/private` + `createBitrixRepository(env)`.
- [ ] Factory-only mode selection; domain grep gates clean.
- [ ] `client.ts` REST-only; mock via `MockBitrixRepository` including orders/leads methods used by checkout and contacts.
- [ ] Blog unified in `blog.ts`; `news/[slug]` uses repository/`blog` for `getBlogPostBySlug` and repository catalog for `getProducts`; no blog exports in `catalog.ts`.
- [ ] No `client.ts` re-exports of `brands`/`blog`; no new circular dependency between brands and catalog; no runtime `catalog`/`brands`/`blog`/`orders`/`leads` imports under `app/src/routes/` (except `types.ts` type-only).
- [ ] `pnpm run check` and `vitest run src/lib/server/bitrix24` pass; integration tests run or explicitly waived with reason.

## Follow-up plans

- [feature-responsive-migration--bitrix-follow-up-delivery.plan.md](./feature-responsive-migration--bitrix-follow-up-delivery.plan.md) — production blog/brands, env normalization, REST tests, catalog image URLs.
- [feature-responsive-migration--delivery-quality-gates.plan.md](./feature-responsive-migration--delivery-quality-gates.plan.md) — mandatory review, automation, browser/HTTP smoke.

## Archived material

None (new plan).

## Plan verification

- **Date**: 2026-04-13  
- **Agent**: plan-verifier (orchestrated hardening pass)  
- **Changes**: Added blast radius; explicit `orders`/`leads` success criteria and mock coverage; concrete route/API checklist; `hooks.server.ts` env module; expanded test strategy (`test:integration` / e2e); verification gates for `client` re-exports and route imports; tightened Done-when and secrets wording.
