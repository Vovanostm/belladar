---
kind: plan-review
plan: .cursor/plans/feature-responsive-migration--bitrix-catalog-rest-alignment.plan.md
branch: feature/responsive-migration
reviewedVersion: 1
resultingVersion: 2
created: 2026-04-13
---

## Roses

- File targets in the plan match the repository: `catalog.ts`, `mock-client.ts`, `catalog.test.ts`, `app/scripts/utils/bitrix-test-connection.mjs`, `docs/bitrix/API.md`, `docs/bitrix/SETUP.md` all exist under Belledar layout.
- Technical decisions (`iblockId`, `active`, `order` vs `sort`) align with Bitrix trade-catalog REST documentation verified in a prior review pass.
- Verification steps correctly anchor on `cd app`, `pnpm run check`, and Vitest for `catalog.test.ts`; `package.json` exposes `pnpm run bitrix:test` as a shorthand for the connection script.

## Thorns

- **Commit ordering (HIGH)**: Original "Commits" section grouped `bx-discover-catalog-iblock` in Commit 2 while todos require `bx-align-product-filter-order` and `bx-align-section-filter` to depend on discovery first. Teams merging by commit order could ship alignment before smoke discovery and waste debug time.
- **Review template mismatch (INFO)**: The `/custom/review-plan` command assumes React/FSD/Arc and a six-group import policy; Belledar `AGENTS.md` is SvelteKit-centric and does not define that matrix. Import compliance for this plan is "no new cross-layer violations" within existing `bitrix24` server modules rather than FSD package edges.
- **Pre-existing circular dependencies (MEDIUM)**: `npx madge --circular --extensions ts,svelte src/lib/server/bitrix24` reports `brands.ts → catalog.ts → client.ts` and `client.ts → mock/mock-client.ts → mock/fixtures/leads.ts → leads.ts`. Not introduced by this plan; any future refactor that re-exports through `client.ts` should avoid deepening cycles.

## Buds

- Prefer `pnpm run bitrix:test` in runbooks so operators do not mis-type `scripts/utils` paths.
- When implementing `order` for `catalog.section.list`, validate `asc`/`desc` casing against live portal if `DESC` appears in examples for sections.

## Root cause (HIGH finding)

Planning grouped changes by "REST alignment" vs "diagnostics" for narrative commits without re-checking YAML `dependencies`, producing a **process hazard** rather than a code defect.

## Severity summary

| Severity | Count | Topic |
|----------|-------|--------|
| CRITICAL | 0 | — |
| HIGH | 1 | Commit vs todo dependency order |
| MEDIUM | 1 | Madge cycles in bitrix24 |
| LOW | 1 | Typo `but0` in confidenceSources |
| INFO | 1 | FSD/import checklist N/A for Belledar |
