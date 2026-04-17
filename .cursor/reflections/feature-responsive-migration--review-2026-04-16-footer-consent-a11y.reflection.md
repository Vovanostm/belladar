# Plan review reflection — footer consent a11y

**Branch:** `feature/responsive-migration`  
**Plan:** `.cursor/plans/feature-responsive-migration--error-footer-consent-checkbox-a11y-invalid.plan.md` (v1→v2)  
**Date:** 2026-04-16

## Roses

- File path `app/src/lib/components/Footer.svelte` exists; checkbox `required` is present in **both** branches: POST form (lines 149–154) and stub `preventDefault` form (line 186), matching the plan’s “two blocks” intent.
- Scope is small (S), verification steps are measurable (a11y snapshot, `pnpm run check`).
- Belledar `AGENTS.md` does not impose React/FSD import rules from generic review templates; Svelte + `$lib` conventions apply.

## Buds

- Add an explicit decision in implementation: whether the **POST** branch (`enableForm && formAction`) keeps native `required` + server-side validation only, or also moves consent to submit-time validation for consistent a11y across modes.
- Optional: update `Footer.stories.svelte` if visual/story regression tests cover the footer form.

## Thorns

- **Pattern reference was wrong:** Plan asked to “Match `ContactForm.svelte`” for checkbox validation — `ContactForm.svelte` has **no** `checkbox` inputs (grep verified). Developers should not copy consent UX from ContactForm; fix footer in place or cite WAI-ARIA / MDN constrained validation patterns instead.
- **Generic `/custom/review-plan` import/madge criteria** target a React monorepo; this repo is SvelteKit — circular-import checks for `src/` are optional and not listed in root `AGENTS.md` for this change.

## Severity summary

| Severity | Count | Notes |
|----------|-------|--------|
| CRITICAL | 0 | Paths valid |
| HIGH | 1 | Incorrect ContactForm precedent — corrected in plan v2 |
| MEDIUM | 1 | Clarify two-branch (POST vs stub) behavior in plan |
| LOW | 0 | — |
| INFO | 1 | Review template vs Belledar stack mismatch |

## Outcome

**APPROVED_WITH_CHANGES** — Plan updated to v2: accurate line references, removal of ContactForm checkbox claim, explicit two-branch note.

## Addendum (plan v3 deep dive, 2026-04-16)

- **Only `/contacts`** uses `enableForm={true}`; `formAction` is `?/submit` only on that path — POST vs stub is deterministic.
- **Server** already returns `fail(400)` when `!agreed`; **no** `form` / `$page.form` wiring — removing `required` on POST without a client guard risks a **silent** failed submit. Plan v3 documents this and splits todos (stub vs POST + verification).
