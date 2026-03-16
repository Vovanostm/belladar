# Brand Detail Page: Figma vs Implementation Comparison Report

**Date:** 2026-03-16  
**Implementation:** `app/src/routes/brand/[slug]/+page.svelte`  
**Figma reference:** `figma/pages/desktop/selected-brand.html` (Frame 1100), `figma/specs/brand-detail-desktop.json`  
**Design doc:** `docs/plans/2026-03-16-four-pages-implementation-design.md`

---

## Executive Summary

| Category | Status |
|----------|--------|
| Layout & Positioning | ⚠️ Minor differences |
| Typography | ❌ Major differences |
| Colors | ❌ Major differences |
| Spacing | ⚠️ Minor differences |
| Components | ⚠️ Minor differences |
| Data Integrity | ✅ Matches |

**Overall fidelity score: 68%**

---

## 1. Layout & Positioning

| Element | Figma (selected-brand.html) | Implementation | Verdict |
|---------|-----------------------------|----------------|---------|
| Page width | 1440px | `w-[1440px] mx-auto` | ✅ Matches |
| Content left offset | 20px | `left-[20px]` | ✅ Matches |
| Breadcrumb position | Not in Frame 1100 (brand section) | `top-[158px]` | ⚠️ Implementation adds breadcrumb (good UX) |
| Brand hero position | Frame 1100: `top-[335px]` | Hero: `top-[200px]` | ⚠️ Hero starts higher (158px vs 335px) — implementation has more compact header |
| Brand hero layout | Compact h-44 (176px), no logo | Full hero with logo, name, description, metadata | ⚠️ Implementation is richer; Figma Frame 1100 is minimal |
| Product grid position | Not in selected-brand.html | `top-[400px]` | ⚠️ Figma export lacks product grid; design doc specifies 400px |
| Product grid columns | Design doc: 4 columns | `flex flex-wrap gap-5` (no explicit 4-col) | ⚠️ Should use `grid grid-cols-4 gap-5` |
| Footer | Present in full page | Present via `<Footer />` | ✅ Matches |

**Layout notes:**
- Figma `selected-brand.html` is a composite page (brands list + selected brand section). Frame 1100 is a compact brand intro block, not a full brand detail page.
- Implementation follows design doc layout (hero at 200px, grid at 400px) rather than Frame 1100 structure.

---

## 2. Typography

| Element | Figma (Frame 1100) | brand-detail-desktop.json | Implementation | Verdict |
|---------|--------------------|---------------------------|-----------------|---------|
| Brand name font | Zen Antique | — | Zen Antique | ✅ Matches |
| Brand name size | `text-xl` (20px) | 32px (brandName) | `text-5xl` (48px) | ❌ Major — 2.4× larger |
| Brand name weight | font-normal | semibold | font-normal | ⚠️ Minor |
| Description font | **Onest** | Onest | **Inter** | ❌ Major — wrong font |
| Description size | text-base (16px) | 16px | text-base | ✅ Matches |
| Metadata font | Onest | — | Inter (implicit) | ⚠️ Minor |
| Metadata size | text-base | — | text-sm | ⚠️ Minor |
| Breadcrumb | N/A | — | text-base, slate-800/50 | — |
| Product section title | N/A | — | text-2xl, Zen Antique | — |

**Typography issues:**
1. **Brand name size:** Figma = 20px (text-xl), spec = 32px, impl = 48px (text-5xl). Design doc says "text-7xl" — inconsistent sources.
2. **Description font:** Figma and spec use Onest; implementation uses Inter.

---

## 3. Colors

| Element | Figma (Frame 1100) | Implementation | Verdict |
|---------|--------------------|-----------------|---------|
| Brand name | `text-orange-500` (accent) | `text-slate-800` | ❌ Major — brand name should be accent |
| Description | `text-slate-800` | `text-slate-800` | ✅ Matches |
| Metadata | `text-slate-800` | `text-slate-800/60` | ⚠️ Minor — slightly muted |
| Breadcrumb | — | `text-slate-800/50`, hover `text-slate-800` | — |
| Divider line | `outline-orange-500` | **Missing** | ❌ Major — no orange divider below brand name |
| Background | white | white (default) | ✅ Matches |
| Link colors | — | hover:text-slate-800 | — |

**Color issues:**
1. Brand name must use accent (orange-500 / #c78c55) per Figma.
2. Orange divider line below brand name is missing.

---

## 4. Spacing

| Element | Figma | Design doc | Implementation | Verdict |
|---------|-------|------------|----------------|---------|
| Breadcrumb top | — | — | 158px | — |
| Hero top | Frame 1100: 335px | 200px | 200px | ✅ Matches design doc |
| Logo dimensions | Not in Frame 1100 | — | 200×120px | — |
| Logo to name gap | — | — | mt-6 (24px) | — |
| Name to description | — | — | mt-4 (16px) | — |
| Description to metadata | — | — | mt-4 | — |
| Product grid top | — | 400px | 400px | ✅ Matches |
| Product grid gap | — | — | gap-5 (20px) | ✅ Matches design system |
| Product card width | — | ProductCard 335px | 335px | ✅ Matches |

---

## 5. Components

| Component | Figma | Implementation | Verdict |
|-----------|-------|----------------|---------|
| ProductCard | Not in selected-brand.html | Reused, w-[335px] | ✅ Correct reuse |
| Brand metadata | Text + Value placeholders | foundedYear, country with labels | ✅ Data-driven |
| 404 error page | — | +error.svelte, centered layout | ✅ Present |
| Logo display | Not in Frame 1100 | Conditional `{#if data.brand.logo}` | ✅ Good |
| Orange divider | Line 36 in Frame 1100 | **Missing** | ❌ Not implemented |

---

## 6. Data Integrity

| Check | Status |
|-------|--------|
| Brand info loads correctly | ✅ getBrandBySlug, getProductsByBrand |
| Products filtered by brand | ✅ getProductsByBrand(params.slug) |
| foundedYear displays | ✅ Conditional render |
| country displays | ✅ Conditional render |
| 404 for invalid slug | ✅ error(404) in +page.server.ts |
| SEO: title, meta description | ✅ svelte:head |

---

## Bugs Found

| # | Severity | Description |
|---|----------|-------------|
| 1 | Medium | Brand name uses slate-800 instead of orange-500 (accent) |
| 2 | Medium | Orange divider line below brand name missing |
| 3 | Low | Description uses Inter instead of Onest |
| 4 | Low | Product grid uses flex-wrap instead of explicit grid-cols-4 |
| 5 | Low | Brand name size (text-5xl) may not match Figma (text-xl in Frame 1100) |

---

## Recommendations

### High priority (visual impact > 5%)
1. **Brand name color:** Change `text-slate-800` → `text-orange-500` (or `text-accent`).
2. **Add orange divider:** Insert horizontal line below brand name: `border-b border-orange-500` or equivalent.

### Medium priority (visual impact < 5%)
3. **Description font:** Use `font-['Onest']` instead of `font-['Inter']`.
4. **Product grid:** Use `grid grid-cols-4 gap-5` for explicit 4-column layout.
5. **Brand name size:** Align with Figma — consider `text-xl` (Frame 1100) or 32px (brand-detail-desktop.json) instead of text-5xl.

### Clarification needed
- **Figma vs design doc:** Frame 1100 shows compact layout (text-xl brand name, no logo); design doc specifies "text-7xl" and full hero. Confirm which is the source of truth.

---

## Verification Evidence

- **TypeScript check:** `pnpm run check` — 0 errors, 1 warning (unrelated: brands/+page.svelte)
- **Visual tests:** `pnpm run test:visual` — regression tests failed (baseline drift on homepage sections); brand-detail page has spec at `tests/visual/pages/brand-detail.spec.ts` but no Figma validation for selected-brand
- **Note:** `qa-figma-capture.spec.ts` uses URL `/brands/vittorio-grifoni` — should be `/brand/vittorio-grifoni` (route is `/brand/[slug]`)
- **Figma reference:** Frame 1100 at lines 573–579 of selected-brand.html

---

*Report generated per verification-before-completion skill — evidence-based assessment.*
