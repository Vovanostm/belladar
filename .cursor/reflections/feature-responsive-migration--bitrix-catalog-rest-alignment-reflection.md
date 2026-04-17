---
trigger: analyze
branch: feature/responsive-migration
plan: .cursor/plans/feature-responsive-migration--bitrix-catalog-rest-alignment.plan.md
planVersion: 1
analysisReport: .cursor/researches/feature-responsive-migration--bitrix-catalog-rest-alignment-analysis.md
created: 2026-04-13
taxonomy: RBT + deviation
targetConfidence: 85
---

## Context

Analysis compared repository state to plan v1 (Bitrix trade catalog REST alignment). Plan overview states blueprint-only; all YAML todos remain `pending`.

## Roses- `normalizeBitrixProductRow` already tolerates camelCase and `iblockSectionId`, reducing migration friction for response shapes.
- `callMethod` cleanly switches mock vs SDK; tests and routes are easy to re-run after payload changes.

## Thorns

- Production list calls still use `ACTIVE`, `sort`, default iblock **14**, and `SECTION_ID` — matching pre-plan behavior, not plan Decisions 2–4.
- Smoke script does not list catalogs via `catalog.catalog.list`, so iblock mismatch is harder to diagnose on a new portal.

## Buds

- After implementation, run `pnpm run cache:clear` when Redis is enabled so stale empty lists do not mask fixes.
- Consider one integration test or scripted assertion on `callMethod` payload for `catalog.product.list` to lock `active` + `order`.

## Deviations (plan vs code)

| Type | Severity | Summary |
|------|----------|---------|
| Scope / non-implementation | Critical (for goals) | REST filter/order/discovery changes not in codebase |
| Documentation | High | `docs/bitrix/API.md` still documents `ACTIVE` |

**Root cause**: Plan explicitly deferred implementation; no defect in “wrong merge” — gap is **work not started**.

## Corrective guidance

1. Execute todos in dependency order from plan frontmatter (`bx-discover-catalog-iblock` before or in parallel with alignment as team prefers).  
2. Update `catalog.test.ts` to assert `filter.active` and `order` so regressions are caught.  
3. Refresh operator docs when code changes land.

## Quality verification

- Reflection grounded in cited analysis report and primary sources in `catalog.ts`, `mock-client.ts`, `bitrix-test-connection.mjs`, `catalog.test.ts`.
