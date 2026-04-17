# Plan review reflection — production Bitrix catalog data

**Branch:** feature/responsive-migration  
**Plan:** `.cursor/plans/feature-responsive-migration--production-bitrix-dev-catalog.plan.md`  
**Review date:** 2026-04-12  
**Method:** Independent verification + parallel explore subagents (paths, `catalog.ts` line claims, AGENTS.md scope).

## Roses (what is solid)

- All primary code paths cited in the plan exist; `catalog.ts` line numbers for `iblockId: 14`, `result` / `result.products` (92–94), and `transformProduct` (9–28) match the current tree.
- Architecture claim is correct: `/catalog`, homepage `+page.server.ts`, and layout share `getProducts` / `getCategories` from `app/src/lib/server/bitrix24/catalog.ts`.
- `bitrix-test-connection.mjs` does use `response.result?.products` and lowercase `name` in logging; aligns with the plan’s diagnosis story.
- Root `AGENTS.md` describes SvelteKit + Atomic Design, not React/FSD; import “6-group” rules from the external review template do not apply to this repo.

## Buds (opportunities)

- `app/package.json` already exposes `pnpm run bitrix:test` and `pnpm run cache:clear`; the plan can reference these instead of only raw `node` paths.
- After introducing `BITRIX24_CATALOG_IBLOCK_ID`, update `bitrix-test-connection.mjs` (currently hardcoded `iblockId: 14`) so local diagnosis matches the app.

## Thorns (risks / corrections)

- **Path error (critical for implementers):** The plan said optional `app/.env.template`; the repo keeps **`/.env.template` at repository root**, not under `app/`.
- **Verification command:** Prefer `cd app && pnpm run test:unit -- src/lib/server/bitrix24/catalog.test.ts` over a generic `pnpm exec vitest` note.
- **Cache clearing:** `cache-clear.mjs` deletes **all** Redis keys when `REDIS_URL` is set; document that it is a blunt instrument for debugging empty lists.
- **Detail endpoint:** `getProductById` also uses `transformProduct`; if live `catalog.product.get` returns camelCase, the same normalizer may be required there (plan focused on list + homepage but detail pages can stay broken).
- **Pre-existing circular deps (info):** `madge --circular` on `app/src/lib/server/bitrix24` reports `brands.ts ↔ catalog.ts ↔ client.ts` and a chain through `mock-client`; not introduced by this plan but relevant if future refactors touch `client.ts` exports.

## Severity summary| Level | Count | Notes |
|----------|-------|--------|
| CRITICAL | 0     |       |
| HIGH     | 1     | Wrong `.env.template` path in plan |
| MEDIUM   | 2     | Wire review commands (`bitrix:test`, `cache:clear`); sync test script iblock with env |
| LOW      | 1     | Mention `getProductById` normalization |
| INFO     | 2     | AGENTS.md vs template; madge cycles |

## Verdict

**APPROVED_WITH_CHANGES** — plan is feasible and aligned with the codebase after path and verification updates.
