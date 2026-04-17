---
name: Bitrix24 REST client tests and optional rate limit isolation
overview: Vitest for unwrapSdkEnvelope and callRestMethod; predictable error when BITRIX24_WEBHOOK_URL absent; optional move rate-limit state off module singleton.
branch: feature/responsive-migration
created: 2026-04-13
updated: 2026-04-13
version: 1
complexity: S
confidence: 92
confidenceSources:
  - client.ts lines 62-75 unwrap + callRestMethod + module lastCallTime (18-34)
  - client.test.ts lines 17-54 only exercise callWithRetry; no unwrap or callRestMethod
  - follow-up Phase D gap vs feature-responsive-migration--bitrix-follow-up-delivery.plan.md lines 91-106
impactScore: Medium
impactScoreValue: 8
riskLevel: Low
isProject: false
assumptions:
  - Tests mock @bitrix24/b24jssdk and $lib/server/bitrix-instrumentation (withBitrixSpan no-op) to avoid OTel in unit tests.
  - Missing-webhook test uses vi.resetModules + dynamic import after deleting env.BITRIX24_WEBHOOK_URL or overrides $env/dynamic/private per Vitest patterns in repo.
reflections: []
todos:
  - id: test-unwrap
    content: Unit-test unwrap path _data.result vs passthrough; export helper or test via callRestMethod
    status: completed
    dependencies: []
  - id: test-call-rest-method
    content: Vitest callRestMethod with mocked SDK returning SDK envelope; assert unwrapped shape
    status: completed
    dependencies:
      - test-unwrap
  - id: test-no-webhook
    content: Assert getSdk/callRestMethod throws when webhook URL empty/unset (message stable)
    status: completed
    dependencies: []
  - id: optional-rate-limiter
    content: Optional factory for rate limit state (per-repo or injectable clock) separate commit
    status: pending
    dependencies:
      - test-call-rest-method
      - test-no-webhook
---

# Phase D — REST client tests and optional rate limiter

## Phase 0 deviation (follow-up vs repo)

| Item | Planned (follow-up §D) | Actual | Confidence |
|------|------------------------|--------|------------|
| `callRestMethod` + `_data.result` unwrap tests | Steps 1–2 | Absent: `client.test.ts` only imports `callWithRetry` ```8:9:app/src/lib/server/bitrix24/client.test.ts``` | 95% |
| Missing `BITRIX24_WEBHOOK_URL` | Step 2 | Not covered | 95% |
| Rate limiter refactor | Optional step 3 | `lastCallTime` still module-scoped ```18:34:app/src/lib/server/bitrix24/client.ts``` | 95% |

## Goal

- **P0:** `unwrapSdkEnvelope` behavior locked by tests (direct export of pure function **or** indirect coverage through `callRestMethod`).
- **P0:** `callRestMethod` integration test: mocked `callMethod` returns SDK shape `{ _data: { result: T } }`, assertion is `{ result: T }` after unwrap.
- **P0:** When webhook URL is missing, callers get a **clear, stable** error before network (matches ```8:10:app/src/lib/server/bitrix24/client.ts```).
- **P1 (optional):** Rate limiting not tied to process-global `lastCallTime` — e.g. `createBitrixRateLimiter()` closure or pass `now()` for tests.

## Business context

Production catalog and CRM paths depend on `callRestMethod`; envelope mismatch or silent pass-through bugs are high-impact. Tests reduce regression risk without hitting Bitrix.

## Impact analysis

| Dimension | Score (1–4) | Note |
|-----------|---------------|------|
| User | 2 | Indirect (fewer production 500s from client bugs) |
| Business | 2 | Operator confidence in REST layer |
| Technical | 3 | Test harness + optional small refactor |
| Team | 1 | Clear contracts |

**Composite:** Medium (8)

## Decisions

| Topic | Decision |
|-------|----------|
| Export `unwrapSdkEnvelope` | **Export** from `client.ts` (or `client-envelope.ts`) for isolated unit tests — pure function, no secrets. Alternative: only e2e-style test via `callRestMethod` if team forbids export; prefer export for table-driven cases. |
| Mock chain | `vi.mock('@bitrix24/b24jssdk')` with configurable `callMethod`; `vi.mock('$lib/server/bitrix-instrumentation', () => ({ withBitrixSpan: (_m, _s, fn) => fn() }))` or equivalent so spans do not assert. |
| Missing URL | Use `vi.resetModules()`, set `process.env` / mocked `env`, `await import('./client?query=1')` pattern — align with existing Vitest + SvelteKit env tests in repo (`create-bitrix-repository.test.ts` if present). |
| Rate limiter P1 | Extract `createRateLimiter(ms)` returning `{ schedule(fn) }` or move `lastCallTime` into object created in `createRestBitrixRepository` and pass `callWithRetry` — **separate commit** after P0 tests green. |

## Architecture

```mermaid
flowchart TB
  subgraph tests [Vitest]
    U[unwrap tests]
    C[callRestMethod tests]
    W[no webhook test]
  end
  subgraph prod [client.ts]
    unwrap[unwrapSdkEnvelope]
    crm[callRestMethod]
    sdk[getSdk]
  end
  U --> unwrap
  C --> crm
  W --> sdk
```

## File changes

### Where: `/Users/vovanostm/learn/sub-dev/belledar/app/src/lib/server/bitrix24/client.ts`

**What:** Export `unwrapSdkEnvelope` (or split to `envelope.ts` re-exported). Keep `callRestMethod` signature unchanged.

**Why:** Testability without duplicating unwrap logic in specs.

**Pattern:** ```62:67:app/src/lib/server/bitrix24/client.ts``` — preserve branches for null, non-object, missing `_data`, missing `result`.

### Where: `/Users/vovanostm/learn/sub-dev/belledar/app/src/lib/server/bitrix24/client.test.ts`

**What:** Add `describe` blocks: (1) unwrap table: `_data.result` primitive and object; passthrough when no `_data`; (2) `callRestMethod` with mocked SDK returning envelope; (3) missing webhook throws. Retain existing `callWithRetry` tests.

**Why:** Close Phase D gap vs follow-up success criteria line 16–17.

### Where: `/Users/vovanostm/learn/sub-dev/belledar/app/src/lib/server/bitrix24/client-rate-limit.ts` (TO CREATE, optional P1)

**What:** `createRateLimiter(intervalMs)` holding `lastCallTime` in closure; `client.ts` uses it from a singleton or receives instance from repository factory.

**Why:** Tests can use `intervalMs: 0` or inject fake clock; multiple app instances in tests do not share one `lastCallTime` incorrectly **if** future multi-tenant split.

### Where: `/Users/vovanostm/learn/sub-dev/belledar/docs/bitrix/API.md`

**What:** One short subsection: envelope unwrap rule + rate limit is process-global unless P1 merged.

**Why:** Operator/debug alignment (optional if timeboxed).

## Commits

### Commit 1: [frontend] Добавил тесты unwrap и callRestMethod для Bitrix

- test-unwrap
- test-call-rest-method

### Commit 2: [frontend] Покрыл отсутствие webhook в Bitrix-клиенте

- test-no-webhook

### Commit 3: [frontend] Вынес rate limit Bitrix в фабрику

- optional-rate-limiter

## Verification

```bash
cd /Users/vovanostm/learn/sub-dev/belledar/app && pnpm run check
cd /Users/vovanostm/learn/sub-dev/belledar/app && pnpm exec vitest run src/lib/server/bitrix24/client.test.ts
```

## Risk mitigation

| Risk | Mitigation |
|------|------------|
| Flaky timing in rate tests | P0 tests do not depend on real sleep; P1 uses injected clock |
| env leakage between tests | `afterEach` restore env / isolate dynamic import |

## Relation to umbrella plan

Executable detail for **Phase D** in [feature-responsive-migration--bitrix-follow-up-delivery.plan.md](./feature-responsive-migration--bitrix-follow-up-delivery.plan.md). Umbrella **done-when** item “Phase D complete” maps to P0 todos here; P1 optional maps to “explicitly waived” if skipped.

## Version history

- **v1 — 2026-04-13:** Initial plan from `/custom/plan` (tests + optional rate limiter).
