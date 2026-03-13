# Responsive Audit Report

**Date**: 2026-03-13  
**Auditor**: responsive-auditor  
**Scope**: 19 components in `app/src/lib/components/` (ui/, blocks/, layout/, sections/)  
**Note**: `layout/Grid` does not exist; `molecules/ResponsiveGrid` is used by CatalogSection.

---

## Overall: FAIL

Multiple components have token deviations, missing image attributes, insufficient fluid typography, and accessibility gaps. See per-component findings below.

---

## 1. ui/Icon.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--icon-arrow-xs)`, `var(--icon-sm)`, `var(--icon-md)` with fallbacks |
| Fluid scaling | N/A | Icon sizes are fixed by design (13.315px, 16px, 24px) |
| Breakpoints | N/A | No layout changes |
| Image responsiveness | N/A | Inline SVG, uses `currentColor` ✓ |
| Accessibility | FAIL | Touch target: N/A (decorative icon); `aria-hidden="true"` ✓ |

**Findings**:
- [FAIL] Lines 75–87: Fallback values `13.315px`, `16px`, `24px` are hardcoded — tokens should be defined in design-system without fallbacks
  → Fix: Remove fallbacks; ensure `--icon-arrow-xs`, `--icon-sm`, `--icon-md` exist in design-system.css

---

## 2. ui/Logo.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--logo-width)`, `var(--logo-height)`, `var(--color-text-on-dark)`, `var(--color-primary)` |
| Fluid scaling | N/A | Logo SVG |
| Breakpoints | N/A | No layout changes |
| Image responsiveness | N/A | Inline SVG ✓ |
| Accessibility | PASS | `role="img"`, `aria-label="Belledar"` ✓ |

**Findings**:
- [PASS] All tokens reference CSS custom properties

---

## 3. ui/SectionHeader.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | FAIL | `--space-2` (line 54) — use `--space-2` (8px); `--font-regular` (line 60) — use `--font-weight-regular`; `--leading-none` (line 61) — use `--line-height-none`; `--tracking-6xl` (line 62) — use `--tracking-6xl`; `--text-md` (line 70) — not in tokens.css |
| Fluid scaling | PASS | Title uses `var(--font-size-80-fluid)` ✓ |
| Breakpoints | PASS | `@media (max-width: 767px)` stacks ✓ |
| Image responsiveness | N/A | No images |
| Accessibility | PASS | `header`, `h2`, `p` hierarchy ✓ |

**Findings**:
- [FAIL] Line 54: `--space-2` — design-system has `--space-2` (8px); `gap: var(--space-2, 8px)` uses fallback
  → Fix: Use `var(--space-2)` without fallback; ensure token is loaded
- [FAIL] Line 70: `var(--text-md)` — tokens.css uses `--font-size-*`; design-system has `--text-md` (16px). Verify design-system is loaded.
  → Fix: Use `var(--text-md)` or `var(--font-size-16-643)` per design token
- [FAIL] Line 62: `--tracking-6xl` — design-system has `--tracking-6xl` (line 110); tokens.css uses `--letter-spacing-*` naming
  → Fix: Align with design-system: use `var(--tracking-6xl)` if loaded

---

## 4. ui/LinkWithArrow.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--space-sm)`, `var(--font-size-16-643)`, `var(--letter-spacing-4993)`, etc. |
| Fluid scaling | FAIL | Font uses `--font-size-16-643` (fixed 1.0401875rem), not fluid
  → Fix: Use `var(--font-size-16-fluid)` or similar fluid token |
| Breakpoints | N/A | No layout changes |
| Image responsiveness | N/A | Inline Icon component |
| Accessibility | FAIL | No `:focus` styles on interactive `<a>` |
  → Fix: Add `:focus-visible` styles for keyboard users |

**Findings**:
- [FAIL] Lines 39–43: Font size is fixed — use fluid typography for responsive scaling
  → Fix: `font-size: var(--font-size-16-fluid)` or `var(--text-product-name-fluid)`
- [FAIL] No focus styles on interactive link
  → Fix: Add `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }`

---

## 5. ui/PromoBar.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | FAIL | `text-white` (Tailwind) — use `var(--color-white)`; `py-2.5 px-6` — use `var(--space-*)`; `gap-4` — use `var(--space-4)` |
| Fluid scaling | FAIL | `text-base` — fixed 16px; should use fluid
  → Fix: Use `var(--font-size-16-fluid)` or similar |
| Breakpoints | N/A | No responsive layout |
| Image responsiveness | N/A | No images |
| Accessibility | FAIL | Close button `size-6` (24×24px) < 44px touch target
  → Fix: `min-w-[44px] min-h-[44px]` |

**Findings**:
- [FAIL] Lines 36–37: Tailwind classes — `text-white`, `py-2.5`, `px-6`, `gap-4` — use arbitrary values; prefer tokens
  → Fix: Use `text-[var(--color-white)]`, `padding: var(--space-2) var(--space-6)`, `gap: var(--space-4)`
- [FAIL] Line 42: Close button `size-6` (24×24px) < 44px touch target
  → Fix: `min-w-[44px] min-h-[44px]` for mobile accessibility
- [PASS] Focus styles present: `focus:ring-2 focus:ring-white/50`

---

## 6. ui/StepBlock.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--gap-section-step)`, `var(--font-size-20-fluid)`, `var(--font-size-14-fluid)`, etc. |
| Fluid scaling | PASS | Title and body use fluid tokens ✓ |
| Breakpoints | N/A | No layout changes |
| Image responsiveness | N/A | No images |
| Accessibility | PASS | `h3`, `p` hierarchy ✓ |

**Findings**:
- [PASS] All checks pass

---

## 7. blocks/ProductCard.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--dim-product-card-large-w)`, `var(--color-image-placeholder)`, etc. |
| Fluid scaling | FAIL | Font sizes `--font-size-16`, `--font-size-14`, `--font-size-12` are fixed
  → Fix: Use fluid tokens where appropriate |
| Breakpoints | FAIL | Fixed widths (452px, 335px) — no responsive adaptation at 320px/768px
  → Fix: Add `max-width: 100%` and media queries for mobile |
| Image responsiveness | FAIL | Missing `width`, `height`; no `srcset`
  → Fix: Add `width` and `height`; add `srcset` for responsive images |
| Accessibility | PASS | `article`, `aria-label={name}` ✓ |

**Findings**:
- [FAIL] Lines 43–45: `<img>` missing `width` and `height`
  → Fix: Add `width` and `height`; e.g. `width="452" height="587"` for large variant
- [FAIL] No `srcset` for resolution switching
  → Fix: Add `srcset` for 1x, 2x if multiple image sizes available
- [FAIL] Fixed card dimensions (452×683, 335×527) — overflow risk at 320px
  → Fix: Add `max-width: 100%` and responsive grid in parent

---

## 8. blocks/CategoryTile.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--catalog-tile-size)`, `var(--radius-md)`, etc. |
| Fluid scaling | FAIL | `--text-base` (14px), `--text-lg` (20px) — fixed
  → Fix: Use fluid tokens where appropriate |
| Breakpoints | FAIL | Fixed 264×265px — may overflow at 320px
  → Fix: Add `max-width: 100%` and responsive grid |
| Image responsiveness | FAIL | `<img>` missing `width`, `height`, `loading="lazy"`
  → Fix: Add `width="264" height="265"`, `loading="lazy"` |
| Accessibility | FAIL | No focus styles when used as `<a>`
  → Fix: Add `:focus-visible` styles |

**Findings**:
- [FAIL] Line 42: `<img src={image} alt={label} class="category-tile__image" />` — missing `width`, `height`, `loading="lazy"`
  → Fix: Add `width="264" height="265" loading="lazy"`
- [FAIL] When `href` — no focus styles
  → Fix: Add `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }`

---

## 9. blocks/BlogCard.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | FAIL | `w-[453px]`, `h-[287px]`, `w-[453px]`, `h-[234px]` — hardcoded
  → Fix: Use `var(--dim-blog-card-w)`, `var(--dim-blog-card-h)`, etc. |
| Fluid scaling | FAIL | `text-sm`, `text-md` — fixed
  → Fix: Use fluid tokens |
| Breakpoints | FAIL | Fixed 453×287px — overflow at 320px
  → Fix: `max-width: 100%` |
| Image responsiveness | FAIL | Missing `width`, `height`; no `srcset`
  → Fix: Add `width="453" height="234"`, `srcset` if available |
| Accessibility | PASS | `article`, `time datetime`, `h3` ✓ |

**Findings**:
- [FAIL] Lines 22–24, 51–52: Hardcoded `w-[453px]`, `h-[287px]`, `w-[453px]`, `h-[234px]`
  → Fix: Use `var(--dim-blog-card-w)`, `var(--dim-blog-card-h)`, `var(--dim-blog-card-image-h)` from design-system
- [FAIL] Lines 28–29, 52–53: `<img>` missing `width`, `height`
  → Fix: Add `width="453" height="234"`
- [FAIL] Fixed dimensions — overflow at 320px
  → Fix: `max-w-full` on container

---

## 10. blocks/ProjectCard.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--dim-portfolio-image-w)`, `var(--space-7-75)`, etc. |
| Fluid scaling | FAIL | `--text-xl`, `--text-md`, `--text-lg` — fixed
  → Fix: Use fluid tokens where appropriate |
| Breakpoints | PASS | `@media (max-width: 767px)` stacks ✓ |
| Image responsiveness | FAIL | Missing `width`, `height`; no `srcset`
  → Fix: Add `width="690" height="400"` |
| Accessibility | PASS | CTA `min-height: 44px` ✓; focus styles on CTA link needed |

**Findings**:
- [FAIL] Lines 34–36: `<img>` missing `width`, `height`
  → Fix: Add `width="690" height="400"`
- [FAIL] Line 168: `height: 220px` — hardcoded
  → Fix: Use `var(--space-*)` or token
- [FAIL] CTA link lacks `:focus-visible`
  → Fix: Add focus styles for keyboard users

---

## 11. blocks/ContactForm.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | FAIL | `--contact-form-width` — design-system has `--contact-form-width`; checkbox `width: 23px; height: 24px` (lines 170–171) — hardcoded
  → Fix: Use token or define in design-system |
| Fluid scaling | FAIL | `--text-sm` — fixed
  → Fix: Use fluid tokens |
| Breakpoints | N/A | Form width 320px; `max-width: 100%` ✓ |
| Image responsiveness | N/A | No images |
| Accessibility | FAIL | Checkbox 23×24px < 44px touch target
  → Fix: Increase touch target area (e.g. padding) |

**Findings**:
- [FAIL] Lines 170–171: `width: 23px; height: 24px` — hardcoded
  → Fix: Use `var(--checkbox-size)` or `min-width: 44px; min-height: 44px` with visual scaling
- [FAIL] Checkbox touch target < 44px
  → Fix: Add `min-width: 44px; min-height: 44px` with visual `width/height` or padding
- [PASS] Focus styles on input and submit ✓

---

## 12. blocks/FooterColumn.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Tailwind maps to design-system tokens |
| Fluid scaling | FAIL | `text-sm` — fixed
  → Fix: Use fluid tokens |
| Breakpoints | N/A | Vertical stack |
| Image responsiveness | N/A | No images |
| Accessibility | PASS | Links `min-h-[44px]` ✓; `aria-label` ✓ |

**Findings**:
- [FAIL] Links lack `:focus-visible` styles
  → Fix: Add `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2`

---

## 13. layout/Container.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--layout-content-max)`, `var(--spacing-container-padding)` |
| Fluid scaling | N/A | Layout only |
| Breakpoints | PASS | `max-width` + responsive padding ✓ |
| Image responsiveness | N/A | No images |
| Accessibility | N/A | Layout wrapper |

**Findings**:
- [PASS] All checks pass

---

## 14. layout/Section.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | N/A | Pass-through class only |
| Fluid scaling | N/A | Layout only |
| Breakpoints | N/A | No layout |
| Image responsiveness | N/A | No images |
| Accessibility | N/A | Semantic wrapper |

**Findings**:
- [PASS] Minimal component; no issues

---

## 15. layout/Header.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | FAIL | `style="--header-top-bar: 44px"` (line 47), `style="--header-main-nav: 88px"` (line 68) — inline overrides; `px-5` — use token
  → Fix: Use `var(--header-top-bar)` from design-system |
| Fluid scaling | N/A | Header heights fixed |
| Breakpoints | PASS | `md:hidden` / `hidden md:flex` at 768px ✓ |
| Image responsiveness | N/A | Logo is SVG |
| Accessibility | FAIL | Nav links lack `:focus-visible`; `w-6 h-6` (24px) icons < 44px
  → Fix: Add focus styles; increase icon touch targets or wrap in larger hit area |

**Findings**:
- [FAIL] Lines 47, 68: Inline `style` overrides — design-system already has `--header-top-bar`, `--header-main-nav`
  → Fix: Remove inline styles; use CSS vars from design-system
- [FAIL] Lines 86–89: Nav links lack `:focus-visible`
  → Fix: Add `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`
- [FAIL] Lines 95–124: Icon buttons `w-6 h-6` (24px) < 44px
  → Fix: `min-w-[44px] min-h-[44px]` for touch targets
- [PASS] Hamburger and mobile menu `min-w-[44px] min-h-[44px]` ✓

---

## 16. layout/Footer.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--color-primary-dark)`, `var(--color-border)`, etc. |
| Fluid scaling | FAIL | `--font-size-12` — fixed
  → Fix: Use fluid tokens |
| Breakpoints | PASS | `@media (min-width: 768px)` 5-col grid ✓ |
| Image responsiveness | N/A | Logo is SVG |
| Accessibility | PASS | `footer__privacy` `min-height: 44px` ✓; FooterColumn links 44px ✓ |

**Findings**:
- [FAIL] Line 84: `--footer-padding` — design-system has `--footer-padding`; verify `--layout-design-width` — tokens.css has it
  → Fix: Ensure `--layout-design-width` is loaded (design-system or tokens)
- [FAIL] Privacy link lacks `:focus-visible`
  → Fix: Add focus styles

---

## 17. sections/Hero.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--dim-hero-h)`, `var(--padding-hero-content-x)`, etc. |
| Fluid scaling | FAIL | `--text-2xl` (line 106) — fixed 40px; mobile uses `clamp(24px, 5vw, var(--text-2xl))` (line 141) — partial
  → Fix: Use `var(--text-h2-fluid)` or similar |
| Breakpoints | PASS | `@media (max-width: 767px)` centers ✓ |
| Image responsiveness | FAIL | Hero `<img>` missing `width`, `height`, `loading`
  → Fix: Add `width` and `height`; `loading="eager"` for above-fold |
| Accessibility | PASS | `h1` ✓ |

**Findings**:
- [FAIL] Lines 34–37: Hero background `<img>` missing `width`, `height`, `loading`
  → Fix: Add `width="1440" height="805" loading="eager"` (above-fold)
- [FAIL] Line 117: `gap: 34px` — hardcoded
  → Fix: Use `var(--gap-hero-cta)` or similar from design-system
- [FAIL] Line 95: `padding-bottom: 80px` — hardcoded
  → Fix: Use `var(--space-20)` or token

---

## 18. sections/AboutSection.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--section-padding-y-fluid)`, `var(--space-12)`, etc. |
| Fluid scaling | N/A | SectionHeader, StepBlock handle typography |
| Breakpoints | PASS | `@media (max-width: 767px)` stacks ✓ |
| Image responsiveness | PASS | `width`, `height`, `loading="lazy"` ✓ |
| Accessibility | PASS | SectionHeader, StepBlock semantic ✓ |

**Findings**:
- [PASS] Images have `width`, `height`, `loading="lazy"` ✓
- [FAIL] No `srcset` for resolution switching
  → Fix: Add `srcset` if multiple image sizes available

---

## 19. sections/CatalogSection.svelte

| Check | Result | Details |
|-------|--------|---------|
| Token usage | PASS | Uses `var(--section-padding-y-fluid)`, `var(--container-padding-x)`, etc. |
| Fluid scaling | N/A | SectionHeader, CategoryTile handle typography |
| Breakpoints | PASS | `grid-cols-2 sm:grid-cols-3 lg:grid-cols-5` ✓ |
| Image responsiveness | N/A | CategoryTile handles images |
| Accessibility | FAIL | LinkWithArrow lacks focus styles |

**Findings**:
- [FAIL] Line 91: `--color-divider` with fallback `#e5e5e5` — hardcoded fallback
  → Fix: Use `var(--color-divider)` without fallback
- [PASS] Responsive grid ✓

---

## Summary of Fixes

### High priority
1. **Image attributes**: Add `width`, `height`, `loading` to all `<img>` (ProductCard, CategoryTile, BlogCard, ProjectCard, Hero, CategoryTile).
2. **Touch targets**: Ensure all interactive elements ≥ 44px (PromoBar close, Header icons, ContactForm checkbox).
3. **Focus styles**: Add `:focus-visible` to all interactive elements (links, buttons, form controls).

### Medium priority
4. **Token usage**: Replace hardcoded values with `var(--token)` (BlogCard dimensions, Hero gap/padding, Icon fallbacks).
5. **Fluid typography**: Use fluid tokens (e.g. `--font-size-*-fluid`) for body text where appropriate.

### Low priority
6. **Image srcset**: Add `srcset` for responsive images where multiple sizes exist.
7. **320px breakpoint**: Add `max-width: 100%` to fixed-width cards to prevent overflow.

---

## Component Checklist Reference

| Component | Token | Fluid | Breakpoints | Images | A11y |
|-----------|-------|-------|-------------|--------|------|
| Icon | ⚠ | N/A | N/A | N/A | ✓ |
| Logo | ✓ | N/A | N/A | N/A | ✓ |
| SectionHeader | ⚠ | ✓ | ✓ | N/A | ✓ |
| LinkWithArrow | ✓ | ✗ | N/A | N/A | ✗ |
| PromoBar | ✗ | ✗ | N/A | N/A | ✗ |
| StepBlock | ✓ | ✓ | N/A | N/A | ✓ |
| ProductCard | ✓ | ✗ | ✗ | ✗ | ✓ |
| CategoryTile | ✓ | ✗ | ✗ | ✗ | ✗ |
| BlogCard | ✗ | ✗ | ✗ | ✗ | ✓ |
| ProjectCard | ✓ | ✗ | ✓ | ✗ | ✓ |
| ContactForm | ⚠ | ✗ | ✓ | N/A | ✗ |
| FooterColumn | ✓ | ✗ | N/A | N/A | ⚠ |
| Container | ✓ | N/A | ✓ | N/A | N/A |
| Section | N/A | N/A | N/A | N/A | N/A |
| Header | ✗ | N/A | ✓ | N/A | ✗ |
| Footer | ✓ | ✗ | ✓ | N/A | ⚠ |
| Hero | ✓ | ✗ | ✓ | ✗ | ✓ |
| AboutSection | ✓ | N/A | ✓ | ✓ | ✓ |
| CatalogSection | ✓ | N/A | ✓ | N/A | ⚠ |

Legend: ✓ Pass | ✗ Fail | ⚠ Partial | N/A Not applicable
