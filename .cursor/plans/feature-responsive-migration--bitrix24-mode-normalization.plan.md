---
name: BITRIX24_MODE normalization
overview: Trim, case-insensitive parsing, safe defaults for empty/unknown values; tests and .env.template alignment.
branch: feature/responsive-migration
created: 2026-04-13
updated: 2026-04-13
version: 1
complexity: S
confidence: 92
confidenceSources:
  - Phase 2 Read create-bitrix-repository.ts:9-13 (current strict equality)
  - Phase 2 Read create-bitrix-repository.test.ts (two cases only)
  - Phase 2 Read .env.template:9-12 (documents mock | production)
  - Follow-up plan Phase A (empty string selects REST bug)
impactScore: Low
impactScoreValue: 5
riskLevel: Low
isProject: false
assumptions:
  - Unknown values after normalization map to mock (safe default; avoids accidental live API when typo).
  - No new env var; behavior change only for empty string and whitespace (currently REST).
reflections: []
todos:
  - id: add-normalize-fn
    content: Export normalizeBitrix24Mode and use in createBitrixRepository
    status: pending
    dependencies: []
  - id: extend-unit-tests
    content: Vitest cases for trim, empty, case, unknown
    status: pending
    dependencies:
      - add-normalize-fn
  - id: update-env-template
    content: Document normalization rules in .env.template for BITRIX24_MODE
    status: pending
    dependencies:
      - add-normalize-fn
---

# BITRIX24_MODE normalization

## Goal

Make `BITRIX24_MODE` parsing **predictable**: trim, case-insensitive match to `mock` | `production`, and explicit rules for **empty** and **unknown** values. Update unit tests and `.env.template` so operators and CI do not misconfigure mode.

## Business context

Empty `BITRIX24_MODE` currently yields `(e.BITRIX24_MODE ?? 'mock') === 'mock` → **false** for `''`, so the app selects **REST** without a webhook — confusing and risky. Normalization fixes that class of bugs.

## Architecture

Single source of truth: a pure function used only by `createBitrixRepository` (composition root). No scattered mode reads elsewhere.

```mermaid
flowchart LR
  env["$env BITRIX24_MODE"]
  norm["normalizeBitrix24Mode"]
  factory["createBitrixRepository"]
  mock["createMockBitrixRepository"]
  rest["createRestBitrixRepository"]
  env --> norm
  norm --> factory
  factory --> mock
  factory --> rest
```

## Decisions

| Topic | Decision |
|-------|----------|
| Empty / whitespace-only | After trim, treat as **mock** (local-safe default). |
| Case | Compare **lowercase** (`mock`, `production` only). |
| Unknown strings (e.g. `dev`, `staging`) | Map to **mock**; document in template. Alternative (stricter): log once and use mock — optional, not required for v1. |
| API surface | Export `normalizeBitrix24Mode` for tests and potential reuse (e.g. scripts); keep `BitrixRepositoryEnv` unchanged except internal use. |

## Assumptions

- `hooks.server.ts` continues passing `env` from `$env/dynamic/private`; values are strings when set.
- No change to Playwright env injection beyond documented allowed literals.

## Implementation context

- **Current**: `createBitrixRepository` uses `(e.BITRIX24_MODE ?? 'mock') === 'mock'` — empty string is not coerced to default, so `''` selects REST (see file).
- **Tests**: ```4:16:app/src/lib/server/bitrix24/create-bitrix-repository.test.ts``` cover only `'mock'` and `'production'`.
- **Template**: ```9:12:.env.template``` lists modes; needs normalization paragraph.

## File changes

### Where: `app/src/lib/server/bitrix24/create-bitrix-repository.ts`

**What**: Add `export function normalizeBitrix24Mode(raw: string | undefined): 'mock' | 'production'` — trim, empty → `'mock'`, lowercase, accept only `mock` and `production`, else `'mock'`. Call it inside `createBitrixRepository`: `if (normalizeBitrix24Mode(e.BITRIX24_MODE) === 'mock')`.

**Why**: Single place for rules; fixes `''` and `MOCK` / ` Production `.

**Pattern**: Pure function, no `env` import; matches repository factory scope.

### Where: `app/src/lib/server/bitrix24/create-bitrix-repository.test.ts`

**What**: Table-driven or separate `it()` for: `undefined`; `''`; `'   '`; `'mock'`, `'MOCK'`, `' mock '`; `'production'`, `'PRODUCTION'`; unknown e.g. `'staging'` → mock path (assert via `blog.getBlogPosts()` resolves vs rejects). Keep existing two tests or fold into table.

**Why**: Lock behavior against regressions.

**Pattern**: Existing vitest style, no new deps.

### Where: `.env.template`

**What**: Under `BITRIX24_MODE` block, add bullets: allowed values `mock` | `production` (case-insensitive); trimmed; empty or unknown → **mock**; production requires webhook.

**Why**: Operator clarity; matches runtime.

**Pattern**: Comment-only; English per repo docs.

## Commits

Belledar uses semantic English commits ([AGENTS.md](../../AGENTS.md)); adjust if team uses another convention.

### Commit 1: feat: normalize BITRIX24_MODE in bitrix factory

- add-normalize-fn
- extend-unit-tests

### Commit 2: chore: document BITRIX24_MODE rules in env template

- update-env-template

## Verification

```bash
cd app && pnpm run check
cd app && pnpm exec vitest run src/lib/server/bitrix24/create-bitrix-repository.test.ts
```

Manual: set `BITRIX24_MODE=` empty in local `app/.env` (do not commit), restart dev — expect mock behavior (no live Bitrix without webhook).

## Risk mitigation

| Risk | Mitigation |
|------|------------|
| CI uses `BITRIX24_MODE=PRODUCTION` | Lowercase match preserves behavior. |
| Intentional non-mock experimental value | Unknown → mock; document; revisit if needed. |

## Links

- [feature-responsive-migration--bitrix-follow-up-delivery.plan.md](./feature-responsive-migration--bitrix-follow-up-delivery.plan.md) Phase A (superseded in detail by this plan for normalization scope)
