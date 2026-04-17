# Analysis: Bitrix24 catalog REST alignment (plan compliance)

**Date**: 2026-04-13  
**Analyzer**: Deep Code & Business Logic Analyzer  
**Scope**: `catalog.product.list` / `catalog.section.list` integration, mock parity, tests, diagnostics vs `.cursor/plans/feature-responsive-migration--bitrix-catalog-rest-alignment.plan.md` v1  
**Overall Confidence**: 91% (target: 90%; analysis of repo state vs plan complete)  
**Iterations Performed**: 2 (initial read + client/deep trace)  
**Associated Plan**: `.cursor/plans/feature-responsive-migration--bitrix-catalog-rest-alignment.plan.md` (v1)

**Note**: The analyzer command template references React/Redux/FSD rules; this repository is **SvelteKit 2 + Svelte 5 + Bitrix24 REST** per `AGENTS.md`. Validation uses actual stack only.

---

## Executive Summary

**Quality rating**: **C** — Mock path and normalization are coherent; production catalog calls still use filter/sort shapes the plan flags as divergent from trade-catalog REST docs, with hardcoded default `iblockId` 14.

**Confidence achievement**

- Target: 90%  
- Achieved: 91% (scope: plan vs code; not live Bitrix verification)  
- Status: Target met for **analysis completeness**; **plan execution** not started

**Plan compliance**

- Plan version: v1  
- Compliance score: **~12%** (2 / ~17 actionable specs partially or fully met — see Plan Compliance section)  
- Status: Major gap — plan frontmatter states blueprint / implementation deferred; code matches **pre-alignment** behavior

**Key findings** (severity × evidence)

1. **Critical — Plan / scope**: No implementation of `active` filter, `order` instead of `sort`, `catalog.catalog.list` discovery in smoke script, or product mock `active` parity (**Source**: `catalog.ts`, `mock-client.ts`, `bitrix-test-connection.mjs`; **Confidence**: 98%)  
2. **High — Operational**: Default `catalogIblockId()` **14** when env unset risks empty/wrong tenant data (**Source**: `catalog.ts:9-13`; **Confidence**: 95%)  
3. **High — Documentation drift**: `docs/bitrix/API.md` examples use `ACTIVE` and omit `order` alignment (**Source**: `docs/bitrix/API.md:53-56`; **Confidence**: 95%)  
4. **Medium — Tests**: `catalog.test.ts` locks in `ACTIVE` for sections; no assertion on product `callMethod` payload keys (**Source**: `catalog.test.ts:236-255`; **Confidence**: 92%)  
5. **Low — Positive**: `normalizeBitrixProductRow` already maps `iblockSectionId` / camelCase (**Source**: `catalog.ts:66-138`; **Confidence**: 95%)

**Priority actions**

1. Implement plan todos `bx-align-product-filter-order`, `bx-align-section-filter`, `bx-category-filter-section-field` in `catalog.ts`.  
2. Add `catalog.catalog.list` to `bitrix-test-connection.mjs` (`bx-discover-catalog-iblock`).  
3. Extend mock + `catalog.test.ts` for dual-key / `order` expectations; refresh `docs/bitrix/API.md`.

---

## Investigation Coverage

| Area | Status | Confidence | Sources | Iterations |
|------|--------|------------|---------|------------|
| Entry Points | Complete | 95% | `catalog/+page.server.ts`, `api/bitrix/*`, `+page.server.ts` | 1 |
| Business Logic | Complete | 93% | `catalog.ts`, `client.ts` | 2 |
| Data Flow | Complete | 92% | `getCached`, `callMethod`, mock switch | 2 |
| Dependencies | Complete | 90% | Imports in `catalog.ts`, `brands.ts` | 1 |
| Test Coverage | Complete | 88% | `catalog.test.ts` | 1 |
| Security | Complete | 85% | Webhook handling, no `dangerouslySetInnerHTML` in scope | 1 |
| Architecture | Complete | 94% | SvelteKit server modules | 1 |
| Standards | Partial | 65% | `.cursor/rules/*.mdc` **not present** in repo | 1 |
| Plan Compliance | Complete | 96% | Plan v1 vs files listed in plan | 1 |
| System Architecture Validation | Complete | 95% | Confirmed SvelteKit + `BITRIX24_MODE` mock routing | 1 |

**Confidence trend**

- Iteration 1: 72% after `catalog.ts` + mock + tests  
- Iteration 2: 91% after `client.ts` `callMethod` and route grep

---

## Plan Compliance Analysis

**Plan reference**: `.cursor/plans/feature-responsive-migration--bitrix-catalog-rest-alignment.plan.md` v1  

**Compliance score**: **~12%** (approx. 2 partial matches / ~17 spec items from File Changes + Decisions)

**Interpretation**: Frontmatter `todos` are all `status: pending` and overview says blueprint-only — the gap is **expected** until `/custom/develop` executes.

### Matched / partial

| Spec | Implementation | Confidence |
|------|----------------|------------|
| Normalize API rows (camelCase, section id aliases) | `normalizeBitrixProductRow` uses `iblockSectionId`, `active`/`ACTIVE` | 95% |
| Section mock accepts `active` | `handleSectionList`: `filter.active ?? filter.ACTIVE` | 95% |

### Not implemented (verified)

| Plan item | Expected | Actual | Source |
|-----------|----------|--------|--------|
| Product filter `active` | `filter.active = 'Y'` | `filter.ACTIVE = 'Y'` | `catalog.ts:196-199` |
| Product sort | `order` object | `sort` string passed to API | `catalog.ts:224` |
| Section filter | `active` lowercase | `ACTIVE: 'Y'` | `catalog.ts:275` |
| Category filter field | `iblockSectionId` if needed | `SECTION_ID` | `catalog.ts:200` |
| Smoke: `catalog.catalog.list` | List iblocks | Only `catalog.product.list` | `bitrix-test-connection.mjs:19-24` |
| Mock product `active` | Accept `active` + `ACTIVE` | Only `f.ACTIVE` | `mock-client.ts:76-78` |
| Unit tests | Payload `active`, `order` | `ACTIVE` in `getCategories` expectation | `catalog.test.ts:246-254` |
| Docs | `active`, `order`, discovery | Example still `ACTIVE` | `docs/bitrix/API.md:53-56` |
| Optional `resolveCatalogIblockId` | From `catalog.catalog.list` | Hardcoded default **14** | `catalog.ts:9-13` |

### Deviations

#### Scope deviation: Blueprint not executed

**Severity**: Critical (for plan goals)  
**Confidence**: 98% — Verified  
**Plan reference**: File Changes + todos (all pending)  
**Actual**: Code unchanged relative to plan’s target REST contract  

**Description**: Integration still sends uppercase `ACTIVE`, uses `sort`, defaults iblock to 14, and omits `catalog.catalog.list` from the connection script.

**Impact**: Production catalog may remain empty or inconsistent with trade catalog when portal iblock or filter keys differ.

**Recommendation**: Execute plan todos in dependency order; run `pnpm run cache:clear` when Redis enabled after changes.

**Effort**: Medium (per plan commits1–3)

---

## Scope & Boundaries

**Analyzed files** (primary):

| File | Role | Confidence |
|------|------|------------|
| `app/src/lib/server/bitrix24/catalog.ts` | List/get products & categories | 98% |
| `app/src/lib/server/bitrix24/mock/mock-client.ts` | Mock REST | 96% |
| `app/src/lib/server/bitrix24/catalog.test.ts` | Unit tests | 95% |
| `app/src/lib/server/bitrix24/client.ts` | `callMethod`, mock gate | 95% |
| `app/scripts/utils/bitrix-test-connection.mjs` | Live smoke | 95% |
| `docs/bitrix/API.md` (header + catalog example) | Operator docs | 90% |

**Feature entry points**

- Pages: `app/src/routes/catalog/+page.server.ts`, `app/src/routes/products/+page.server.ts`, `app/src/routes/+page.server.ts` (**Confidence**: 94%)  
- APIs: `app/src/routes/api/bitrix/products/+server.ts`, `.../categories/+server.ts` (**Confidence**: 95%)

**External**

- `@bitrix24/b24jssdk` — production `callMethod` (**Source**: `client.ts:1-2,230-237`; **Confidence**: 95%)

---

## Business Logic Flow

### User journey (catalog list)

1. Route loaders call `getProducts` / `getCategories` (**e.g.** `catalog/+page.server.ts`).  
2. `getCached` wraps fetch with Redis TTL when configured.  
3. `callMethod('catalog.product.list' | 'catalog.section.list', params)` → mock or SDK (**Source**: `catalog.ts:192-233`, `client.ts:230-237`; **Confidence**: 95%).

### Critical rules

| Rule | Source | Confidence |
|------|--------|------------|
| Active products filter uses `ACTIVE: 'Y'` in request | `catalog.ts:196-199` | 98% |
| Sections filter uses `ACTIVE: 'Y'` | `catalog.ts:275` | 98% |
| Default iblock 14 if env missing | `catalog.ts:9-13` | 98% |
| Mock products filtered by `f.ACTIVE` only | `mock-client.ts:76-78` | 98% |

### Side effects

| Trigger | Effect | Source | Confidence |
|---------|--------|--------|------------|
| `getProducts` cache miss | Bitrix `catalog.product.list` | `catalog.ts:205-225` | 95% |
| `getCategories` cache miss | Bitrix `catalog.section.list` | `catalog.ts:273-276` | 95% |

---

## System Architecture Validation

| System | Understanding | Validation |
|--------|----------------|------------|
| SvelteKit server load | `+page.server.ts` → `catalog.ts` | Verified |
| Bitrix mode switch | `BITRIX24_MODE` mock → `callMockMethod` | `client.ts:230-232` |
| Unfamiliar `.async.tsx` / FSD | Not used in this repo | N/A |

**Tooling**: `npx madge --circular` not run — module boundary is small; **Confidence**: 80% that no critical cycles exist in this slice (speculative if broader app has cycles).

---

## Architecture Overview

### Data flow (actual)

```mermaid
flowchart LR
  R["Routes +page.server.ts / +server.ts"] --> CAT["catalog.getProducts / getCategories"]
  CAT --> REDIS["getCached"]
  REDIS --> CM["callMethod"]
  CM --> M["mock: callMockMethod"]
  CM --> SDK["production: B24Hook.callMethod"]
```

**Sources**: `catalog.ts:192-233,263-301`, `client.ts:230-237`

### Call chain (product list)

```mermaid
sequenceDiagram
  participant Route as Route loader
  participant Cat as getProducts
  participant Cache as getCached
  participant CM as callMethod
  participant B24 as Bitrix or mock
  Route->>Cat: getProducts(params)
  Cat->>Cache: getCached(key, fetcher)
  Cache->>Cat: fetcher on miss
  Cat->>CM: catalog.product.list params
  CM->>B24: REST or mock
  B24-->>Cat: result / result.products
  Cat-->>Route: Product[]
```

---

## Detailed Findings

### Critical

### Plan execution: REST alignment not applied

**Severity**: Critical (relative to plan goals)  
**Confidence**: 98% — Verified  
**Plan reference**: Decisions 2–3, File Changes `catalog.ts`  
**Source**: `app/src/lib/server/bitrix24/catalog.ts:196-225,275`

**Description**: `getProducts` still sets `ACTIVE`, passes `sort`, and uses `SECTION_ID` for category filter. `getCategories` uses `ACTIVE` in filter.

**Impact**: Empty or incorrect catalog in production when API expects `active` / `order` / `iblockSectionId` per plan.

**Recommendation**: Implement plan todos; verify with live portal and `bitrix-test-connection.mjs`.

**Effort**: Medium

### High

### Hardcoded default catalog iblock 14

**Severity**: High  
**Confidence**: 95% — Verified  
**Source**: `app/src/lib/server/bitrix24/catalog.ts:9-13`

**Description**: `BITRIX24_CATALOG_IBLOCK_ID` unset → `14`. Plan: discover via `catalog.catalog.list` or document env.

**Impact**: Wrong iblock → empty lists despite inventory.

**Recommendation**: Smoke script + env documentation (`bx-discover-catalog-iblock`, `bx-docs-env-iblock`).

**Effort**: Low–Medium

### Documentation contradicts planned contract

**Severity**: High  
**Confidence**: 95% — Verified  
**Source**: `docs/bitrix/API.md:53-56`

**Description**: Example shows `ACTIVE` in filter; plan mandates lowercase `active` and `order`.

**Impact**: Operators misconfigure; repeats root cause.

**Recommendation**: Update docs with plan-aligned examples.

**Effort**: Low

### Medium

### Mock product list lacks `filter.active` parity

**Severity**: Medium  
**Confidence**: 96% — Verified  
**Source**: `app/src/lib/server/bitrix24/mock/mock-client.ts:76-78`

**Description**: Only `f.ACTIVE` checked; plan requires accepting `active` for mock/tests alignment.

**Impact**: After production shape change, mock may diverge unless updated.

**Recommendation**: `bx-mock-filter-parity`

**Effort**: Low

### Low

### Row normalization already supports API field variants

**Severity**: Low (positive)  
**Confidence**: 95% — Verified  
**Source**: `app/src/lib/server/bitrix24/catalog.ts:66-138`

**Description**: Reduces risk when `select` and response shapes change.

---

## Quality Metrics

### Code complexity

| Metric | Value | Status |
|--------|-------|--------|
| Cyclomatic complexity (per function) | Not measured | N/A — manual count omitted |

### Test coverage (this feature slice)

| Category | Status | Source |
|----------|--------|--------|
| `getProducts` / `getCategories` behaviors | Partial — no strict `callMethod` arg match for products | `catalog.test.ts` |
| Mock parity for future `active` | Gap | `mock-client.ts` |

### Standards compliance

| Standard | Note |
|----------|------|
| Repo `.cursor/rules` | Path absent — games-frontend rule set from command template **not applied** |

---

## Security Audit

No XSS or raw HTML rendering in analyzed paths. Webhook URL truncated in smoke script (**Source**: `bitrix-test-connection.mjs:17`; **Confidence**: 88%). Full production security review out of scope.

---

## Refactoring Roadmap

### Phase 1: Align REST (immediate)

1. Apply plan `catalog.ts` filter/order/section field changes.  
2. Update `bitrix-test-connection.mjs` for `catalog.catalog.list`.

### Phase 2: Parity and tests

1. Mock dual-key filters; extend `catalog.test.ts` payloads.

### Phase 3: Docs and verification

1. `docs/bitrix/API.md`, `SETUP.md`; manual `/catalog` + cache clear.

---

## Open Questions

| Question | Confidence |
|----------|------------|
| Exact live Bitrix response when both `ACTIVE` and `active` sent — tenant-specific? | 40% — needs live call |
| Whether `sort` is ignored vs causes empty result on this portal | 45% — plan assumes contract mismatch |

---

## Sources Index

### Code

- `app/src/lib/server/bitrix24/catalog.ts`  
- `app/src/lib/server/bitrix24/mock/mock-client.ts`  
- `app/src/lib/server/bitrix24/catalog.test.ts`  
- `app/src/lib/server/bitrix24/client.ts`  
- `app/scripts/utils/bitrix-test-connection.mjs`  
- `app/src/routes/catalog/+page.server.ts`  
- `app/src/routes/api/bitrix/products/+server.ts`  
- `app/src/routes/api/bitrix/categories/+server.ts`

### Docs / plan

- `docs/bitrix/API.md`  
- `.cursor/plans/feature-responsive-migration--bitrix-catalog-rest-alignment.plan.md` v1

---

**End of Analysis Report**
