# Delivery quality gates (review, automation, browser)

**Branch**: any  
**Audience**: humans + orchestrator / `/custom/orchestrate`  
**Canonical**: process checklist; **no application code** required by this file alone.

## Objective

Every behavior-changing or user-visible delivery must close **G1–G3** before calling the work done.

## Gates

| ID | Gate | Minimum evidence |
|----|------|-------------------|
| G1 | **Review** | `code-reviewer` or parallel `review-changes` (architecture, tests, standards); verdict PASS / PASS_WITH_ISSUES / FAIL in thread or Status table |
| G2 | **Automation** | `pnpm run check` (Belledar `app/`) + scoped tests (`vitest`, e2e if touched); PASS/FAIL + one failure excerpt |
| G3 | **Browser or HTTP** | Playwright MCP / DevTools / `curl` on changed routes; **200** or **documented** expected non-200; if skipped, **reason** (CI headless only, no server, user waiver) |

## Belledar quick smoke URLs

- Base: `http://127.0.0.1:5674` (see `AGENTS.md` dev port)
- `/`, `/catalog`, `/news`, `/brands`, `/contacts`, sample `/products/[slug]` or `/product/[id]`

## Mode matrix

Run smoke twice when Bitrix is involved:

| `BITRIX24_MODE` | Expect |
|-----------------|--------|
| `mock` | All Bitrix-backed pages should **200** (fixtures) |
| `production` | Catalog/product may **200** with webhook; blog/brands may fail until follow-up plan — then **200** or intentional degradation |

## Artifacts

- Reflection or short note under `.cursor/reflections/` optional  
- Link **follow-up** plans: [feature-responsive-migration--bitrix-follow-up-delivery.plan.md](./feature-responsive-migration--bitrix-follow-up-delivery.plan.md)

## Done-when

- [ ] Template above copied into PR description or release notes when relevant
- [ ] No “complete” without G1–G3 row filled
