# Plan review: error-brands-group-empty-name-throws

**Branch:** feature/responsive-migration  
**Plan:** `.cursor/plans/feature-responsive-migration--error-brands-group-empty-name-throws.plan.md`  
**Reviewed:** 2026-04-16

## RBT

### Roses

- Target file `app/src/routes/brands/+page.server.ts` exists; imports use `$types` and `$lib/server/bitrix24/types` consistent with SvelteKit conventions.
- Letter filter and reduce already guard empty first character (`first ? … : '#'`, `if (!first) return false`).
- `getBrands` implementation in `app/src/lib/server/bitrix24/brands.ts` is test-covered (`brands.test.ts`); good place to extend if fixing at source.

### Buds

- Harden route filter with `b.name?.trim()` (and reuse a small `displayName` helper) so runtime nullish `name` cannot throw before grouping.
- Optional: extract `groupBrandsByFirstLetter(brands: Brand[])` into `$lib` for a fast Vitest unit test without mounting SvelteKit load.
- Optional: align `filterBrandsBySearch` with the same defensive `name` access if brands can ever be malformed upstream.

### Thorns

- Plan v1 **Goal / confidenceSources** implied no pre-reduce filter; codebase already has `brands.filter((b) => b.name.trim().length > 0)` — reviewers could implement duplicate logic or miss the real nullish-`name` failure mode.
- Review command template (FSD, `madge`, `__monolithic_deps__`) does not match Belledar `AGENTS.md` (SvelteKit + `$lib`); circular `madge` check is N/A (`madge` not in `app/package.json`).

## Severity summary

| ID | Severity | Finding |
|----|----------|---------|
| H1 | HIGH | Plan baseline out of sync with repo: filter exists; fix should emphasize optional chaining / malformed rows, not “add filter from scratch”. |
| M1 | MEDIUM | No existing `+page.server` Vitest pattern; plan should name a concrete test file or extraction strategy. |
| L1 | LOW | “Structured log once per request” needs logger import path (`app/src/lib/server/logger.ts` or existing pattern). |
| I1 | INFO | `Brand.name` is typed `string`; runtime JSON/API gaps still warrant defensive code. |

## Root cause (H1)

Plan was written against an older snapshot; repository gained `b.name.trim().length > 0` but not `?.`, so the documented bug shape (“`undefined.toUpperCase()`”) is imprecise — the throw is `Cannot read properties of undefined (reading 'trim')` when `name` is missing.
