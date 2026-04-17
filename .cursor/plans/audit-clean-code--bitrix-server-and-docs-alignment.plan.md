---
name: Audit clean code — Bitrix server layer and documentation alignment
overview: Remove redundant Bitrix/catalog fetches in brands slice; address module-singleton rate limiter in client; align AGENTS.md and components AGENTS.md with app/package.json scripts and stack facts.
branch: TBD
created: 2026-04-16
updated: 2026-04-16
version: 1
---

# Audit clean code — Bitrix server layer and documentation alignment

## Objective

Improve **server-side data efficiency** and **client call serialization** in the Bitrix integration, and reconcile **documentation** with the actual npm scripts and tooling so agents and humans do not follow stale commands.

## Primary ownership (exclusive for parallel PRs)

- `app/src/lib/server/bitrix24/**`
- `app/src/routes/**/*.server.ts`
- `app/src/routes/api/**`
- `AGENTS.md` (repository root)
- `app/src/lib/components/AGENTS.md`
- `app/package.json` (scripts section only, unless dependency bump explicitly approved)

**Out of this plan’s primary edits:** `app/src/routes/**/*.svelte`, `app/src/lib/components/**/*.svelte` (except `AGENTS.md`), `app/src/app.css`

## Out of scope

- UI markup, Tailwind class refactors, Storybook snapshots
- Rotating or storing `BITRIX24_WEBHOOK_URL` and other secrets
- Production deploy or infrastructure changes

## P0 / P1 tasks (audit themes)

| Priority | Theme | Cited area | Action |
|----------|--------|------------|--------|
| P0 | Repeated fetches in brands slice | `app/src/lib/server/bitrix24/brands.ts` — `listCatalogBrands()` / `getBrandBySlug` / `getBrands` may re-scan products | Cache **per-request** or **memoize** catalog brand list for a single load invocation; avoid N× full product scans when one pass can feed `getBrands`, `getBrandBySlug`, and counts (respect existing `GetProductsFn` contract). |
| P0 | Rate limit on module singleton | `app/src/lib/server/bitrix24/client.ts` — `lastCallTime` module state | Follow through on injectable limiter or factory pattern (see existing rate-limit plan); keep tests deterministic with mockable clock. |
| P1 | Docs vs `package.json` | [AGENTS.md](../../AGENTS.md) vs [app/package.json](../../app/package.json) | List scripts in AGENTS only if they exist in `package.json`; add missing script docs or remove dead references in `app/src/lib/components/AGENTS.md`. |
| P1 | Cross-reference Bitrix skill | [.cursor/skills/belledar-bitrix24-api/SKILL.md](../../.cursor/skills/belledar-bitrix24-api/SKILL.md) | Ensure env names and modes match `create-bitrix-repository.ts` / `hooks.server.ts` after any client change. |

## Ordered steps

1. **Trace** `createRestBrandsSlice` call sites from `+page.server.ts` / APIs; count product list calls per request for brand index and brand detail.
2. **Refactor** `brands.ts` to reuse a single catalog-derived brand list (and product pass if needed) within one server request lifecycle; add unit tests in `brands.test.ts` for call counts or observable behavior.
3. **Client rate limit:** Implement factory or injected `now`/limiter per [feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md](./feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md) optional item; extend `client.test.ts` for concurrency semantics.
4. **Docs:** Diff `AGENTS.md` and `app/src/lib/components/AGENTS.md` script tables against `pnpm run` entries in `app/package.json`; update markdown to match.
5. Run verification; fix `pnpm run check` and test failures caused by edits in primary ownership (including markdown under `AGENTS.md` paths); keep `.svelte` edits out of this workstream per Done-when.

## Cross-plan coordination

- **Parallel-safe** with route and component audit plans **if** no file outside primary globs is edited.
- **Sequential:** If components plan adds new API consumers, merge **this** plan’s API contract changes first when response shapes change (rare — prefer backward-compatible refactors).
- **Relationship to prior plan:** Rate-limit test work may already be partially done — read [.cursor/plans/feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md](./feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md) before duplicating; this audit plan covers **residual singleton / brands fetch** debt.

## Verification

- `cd app && pnpm run check`
- `cd app && pnpm exec vitest run --project unit src/lib/server/bitrix24/brands.test.ts src/lib/server/bitrix24/client.test.ts`
- `cd app && pnpm run test:integration` when API or load behavior changes

## Done-when (binary)

- [ ] Brand-related server paths do not perform redundant full `getProducts` scans for the same request where a single pass suffices (asserted by test or documented call graph in PR).
- [ ] Rate limiting behavior remains correct under parallel calls in tests (no flaky timing without mocked clock).
- [ ] `AGENTS.md` and `app/src/lib/components/AGENTS.md` reference only existing `app/package.json` scripts for the described workflows.
- [ ] No edits to `app/src/lib/components/**/*.svelte` in this workstream.

## Quality gates

**Hard**

- `pnpm run check` failure → block merge.
- Bitrix unit tests failing → block merge.

**Soft**

- Integration tests skipped only if env not available; document in PR.

**Final gate bundle**

- `cd app && pnpm run check`
- `cd app && pnpm exec vitest run --project unit src/lib/server/bitrix24/`

**Escalation**

- After 2 failed vitest rounds on timing, switch to fake timers / injected clock; do not increase real sleeps in production code for tests.

## Workstream IDs (audit brainstorm)

- **W6** — brands slice repeated `getProducts` / catalog scans → this plan.
- **W8** — Bitrix `client.ts` singleton + `lastCallTime` rate limit → this plan.
- **W7 (docs)** — `AGENTS.md` / `components/AGENTS.md` vs `app/package.json` scripts → this plan.

## Context

- [AGENTS.md](../../AGENTS.md) — Bitrix modes, Redis, verification
- [.cursor/skills/belledar-bitrix24-api/SKILL.md](../../.cursor/skills/belledar-bitrix24-api/SKILL.md)
- [.cursor/skills/bitrix24-ecommerce-crm-rest/SKILL.md](../../.cursor/skills/bitrix24-ecommerce-crm-rest/SKILL.md)
- [.cursor/plans/feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md](./feature-responsive-migration--bitrix24-client-tests-rate-limit.plan.md)
