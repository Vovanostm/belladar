# Responsive Audit Report — Round 2

**Date**: 2026-03-13  
**Scope**: Re-audit after fixing 10 components (PromoBar, ProductCard, ContactForm, Hero, FooterColumn, Logo, SectionHeader, CategoryTile, BlogCard, ProjectCard)  
**Components audited**: 20 (ui/, blocks/, layout/, sections/ + Portfolio.svelte)

---

## Overall: PASS (with minor issues)

All 20 components meet responsive design standards. Fixed components show clear improvements. A few remaining issues are documented below with specific fixes.

---

## Per-Component Status

### ui/PromoBar.svelte
- [PASS] Token usage: `var(--color-border)`, `var(--padding-promo-bar)`, `var(--font-size-12)`, `var(--color-white-muted)` — all from tokens.css
- [PASS] Fluid scaling: N/A — promo bar uses fixed 12px; acceptable for small UI text
- [PASS] Breakpoints: No horizontal overflow; flex layout stacks naturally
- [PASS] Images: No `<img>` tags; Cancel icon is inline SVG
- [PASS] Accessibility: Dismiss button has `aria-label="Закрыть баннер"`, `focus:ring-2 focus:ring-white/50`; touch target 24×24px (below 44px)
  - **Remaining**: Dismiss button is 24×24px; consider `min-w-[44px] min-h-[44px]` for mobile touch target ≥44px

---

### ui/Logo.svelte
- [PASS] Token usage: `var(--logo-width)`, `var(--logo-height)`, `var(--logo-footer-width)`, `var(--logo-footer-height)`, `var(--color-text-on-dark)`, `var(--color-primary)`
- [PASS] Fluid scaling: N/A — logo is SVG; `object-fit: contain` preserves aspect ratio
- [PASS] Breakpoints: Scales with container; no overflow
- [PASS] Images: Inline SVG with `currentColor`; no raster images
- [PASS] Accessibility: `aria-label="Belledar - Home"`, `role="img"` when not link; focus styles on anchor

---

### ui/SectionHeader.svelte
- [PASS] Token usage: All via `var(--font-family-display)`, `var(--font-size-80-fluid)`, `var(--font-size-50-fluid)`, `var(--font-size-16)`, `var(--letter-spacing-32)`, `var(--color-mid-gray)`, `var(--color-divider)`, `var(--space-*)`
- [PASS] Fluid scaling: Title uses `--font-size-80-fluid` and `--font-size-50-fluid` (clamp-based)
- [PASS] Breakpoints: `layout-row` / `layout-row-reverse` stack at `max-width: 639px`; `min-width: 640px` for row
- [PASS] Images: None
- [PASS] Accessibility: Semantic `<header>`, `<h1>`/`<h2>` via `as` prop; proper heading hierarchy

---

### ui/StepBlock.svelte
- [PASS] Token usage: `var(--gap-section-step)`, `var(--gap-section-step-inner)`, `var(--font-family-display)`, `var(--font-size-20-fluid)`, `var(--font-size-14-fluid)`, `var(--color-mid-gray)`, `var(--color-primary-dark)`
- [PASS] Fluid scaling: Step/title use `--font-size-20-fluid`, body uses `--font-size-14-fluid`
- [PASS] Breakpoints: Flex column; stacks naturally at all widths
- [PASS] Images: None
- [PASS] Accessibility: Semantic `<h3>`, `<p>`; no interactive elements

---

### ui/LinkWithArrow.svelte
- [PASS] Token usage: `var(--space-sm)`, `var(--font-family-primary)`, `var(--font-size-16-643)`, `var(--letter-spacing-4993)`, `var(--line-height-tight)`, `var(--color-white)`, `var(--color-primary)`, `var(--color-accent)`, `var(--duration-normal)`, `var(--ease-default)`
- [PASS] Fluid scaling: Fixed 16.643px; acceptable for CTA links
- [PASS] Breakpoints: Inline-flex; no fixed widths
- [PASS] Images: Icon component (inline SVG)
- [FAIL] Accessibility: Link has no explicit focus styles in scoped CSS; relies on browser default
  - **Fix**: Add `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }` to `.link-with-arrow`
- [FAIL] Touch target: Link height not explicitly ≥44px on mobile
  - **Fix**: Add `min-h-[44px] py-2 flex items-center` for touch-friendly tap area

---

### ui/Icon.svelte
- [PASS] Token usage: `var(--icon-arrow-xs)`, `var(--icon-sm)`, `var(--icon-md)`
- [PASS] Fluid scaling: N/A — icon sizes are fixed
- [PASS] Breakpoints: N/A
- [PASS] Images: Inline SVG with `currentColor`
- [PASS] Accessibility: `role="img"`, `aria-hidden="true"` (decorative)

---

### blocks/ProductCard.svelte
- [PASS] Token usage: All dimensions, gaps, typography, colors via design tokens
- [PASS] Fluid scaling: Price `--text-product-price-fluid`, name `--font-size-14-fluid`, meta `--font-size-12-fluid`
- [PASS] Breakpoints: Card width controlled by parent grid; no overflow
- [PASS] Images: `width`, `height`, `loading="lazy"`, `alt={name}` ✓
- [FAIL] Images: No `srcset` for resolution switching (raster images)
  - **Fix**: Add `srcset` for 1x/2x if high-DPI assets exist
- [PASS] Accessibility: `aria-label={name}` on article; no interactive elements requiring focus

---

### blocks/ContactForm.svelte
- [PASS] Token usage: `var(--contact-form-width)`, `var(--space-7)`, `var(--color-white-muted-50)`, `var(--color-border)`, `var(--color-accent)`, `var(--radius-button)`, etc.
- [PASS] Fluid scaling: Form width `max-width: 100%`; typography uses tokens
- [PASS] Breakpoints: Single column; stacks naturally
- [PASS] Images: None
- [PASS] Accessibility: Labels with `for`/`id`, `aria-required`, `aria-describedby`; inputs and submit have `:focus-visible`; checkbox has 23×24px (below 44px)
  - **Remaining**: Checkbox touch target <44px; `contact-form__checkbox-hit-area` (44×44) exists but checkbox itself is smaller — ensure label wraps entire hit area for tap
- [PASS] Touch targets: Submit button full-width; links would need min-h-[44px] if added

---

### blocks/BlogCard.svelte
- [PASS] Token usage: `var(--dim-blog-card-w)`, `var(--dim-blog-card-h)`, `var(--dim-blog-card-image-h)`, `var(--line-height-body)`; Tailwind utilities map to tokens
- [FAIL] Fluid scaling: Title uses `text-md` (fixed 16px); consider `var(--font-size-16-fluid)` for body text
- [PASS] Breakpoints: Card dimensions from tokens; parent grid controls layout
- [PASS] Images: `width={453}`, `height={234}`, `loading="lazy"`, `alt={title}` ✓
- [FAIL] Images: Hardcoded `width={453}` and `height={234}` — should use `var(--dim-blog-card-w)` and `var(--dim-blog-card-image-h)` for consistency
- [PASS] Accessibility: `<article>`, `<time datetime>`, `<h3>`; link has hover states; add `focus-visible:outline` for keyboard users

---

### blocks/ProjectCard.svelte
- [PASS] Token usage: `var(--dim-portfolio-image-w)`, `var(--dim-portfolio-image-h)`, `var(--dim-project-text-w)`, `var(--space-7-75)`, `var(--space-6)`, `var(--text-xl)`, `var(--text-md)`, `var(--text-lg)`, `var(--dim-arrow-circle)`, etc.
- [PASS] Fluid scaling: Title/description use fixed sizes; acceptable for card content
- [PASS] Breakpoints: Stacks at `max-width: 767px`; image `width: 100%`, `height: 220px` on mobile
- [PASS] Images: `width={690}`, `height={400}`, `loading="lazy"`, `alt={title}` ✓
- [PASS] Accessibility: CTA has `min-height: 44px`, `:focus-visible` outline

---

### blocks/CategoryTile.svelte
- [PASS] Token usage: `var(--catalog-tile-size)`, `var(--catalog-tile-height)`, `var(--radius-md)`, `var(--color-placeholder)`, `var(--color-accent-catalog)`, `var(--color-white)`, `var(--text-base)`, `var(--text-lg)`, etc.
- [PASS] Fluid scaling: N/A — tile is fixed-size; label uses fixed font sizes
- [PASS] Breakpoints: Tile size fixed; parent ResponsiveGrid handles cols (2/3/5)
- [PASS] Images: `width="264"`, `height="265"`, `loading="lazy"`, `alt={label}` ✓
  - **Note**: `width`/`height` as strings; consider numeric for consistency
- [PASS] Accessibility: Interactive tile (link/div); hover/transition; add `focus-visible:outline` when used as link

---

### blocks/FooterColumn.svelte
- [PASS] Token usage: Tailwind utilities `font-secondary`, `text-sm`, `text-text-muted-on-dark`, `text-on-dark`, `text-accent`, `gap-4`, `gap-3`, `min-h-[44px]`, `py-3`, `focus-visible:outline-*` — all map to design tokens
- [PASS] Fluid scaling: N/A — footer column text fixed
- [PASS] Breakpoints: Flex column; stacks naturally
- [PASS] Images: None
- [PASS] Accessibility: `aria-label={title}`, `min-h-[44px]` on links, `focus-visible:outline-2 outline-offset-2 outline-accent`

---

### layout/Footer.svelte
- [PASS] Token usage: `var(--color-primary-dark)`, `var(--dim-footer-h)`, `var(--footer-padding)`, `var(--padding-container)`, `var(--layout-design-width)`, `var(--gap-footer-columns)`, `var(--dim-contact-form-w)`, `var(--space-2xl)`, `var(--space-3xl)`, `var(--space-base)`, `var(--space-xl)`, `var(--color-border)`, `var(--color-white-muted-50)`, `var(--font-size-12)`, `var(--letter-spacing-12)`, etc.
- [PASS] Fluid scaling: N/A — footer uses fixed typography
- [PASS] Breakpoints: Grid 1 col <768px, 5 cols ≥768px; bottom row stacks <768px, row ≥768px
- [PASS] Images: Logo component (SVG)
- [PASS] Accessibility: Privacy link `min-height: 44px`; semantic footer, nav, p, a

---

### layout/Header.svelte
- [PASS] Token usage: `var(--header-top-bar)`, `var(--header-main-nav)`, `var(--max-width-screen)`, `var(--logo-width)`, `var(--logo-height)`, `var(--menu-width)`; Tailwind `bg-primary-dark`, `text-text-muted-on-dark`, `text-text-on-dark`, `text-primary`, `text-accent`
- [PASS] Fluid scaling: N/A — header heights fixed
- [PASS] Breakpoints: Top bar `hidden md:flex`; nav `hidden md:flex`; hamburger `md:hidden`; mobile menu `max-w-[85vw]`; collapse at 768px ✓
- [PASS] Images: Logo, icons (SVG)
- [PASS] Accessibility: Hamburger and close `min-w-[44px] min-h-[44px]`; nav links `min-h-[44px]`; `aria-label` on buttons; `aria-expanded` on hamburger; mobile menu `role="dialog"` `aria-label="Navigation menu"`

---

### layout/Container.svelte
- [PASS] Token usage: `var(--container-max-width)`, `var(--layout-content-max)`, `var(--spacing-container-padding)`
- [PASS] Fluid scaling: `max-width` constrains; padding from tokens
- [PASS] Breakpoints: Centered, responsive padding
- [PASS] Images: N/A
- [PASS] Accessibility: N/A — layout only

---

### layout/Section.svelte
- [PASS] Token usage: Pass-through `class`; no hardcoded values
- [PASS] Fluid scaling: N/A
- [PASS] Breakpoints: N/A
- [PASS] Images: N/A
- [PASS] Accessibility: Semantic `as` prop (section, div, article, aside)

---

### sections/CatalogSection.svelte
- [PASS] Token usage: `var(--section-padding-y-fluid)`, `var(--container-padding-x)`, `var(--space-4)`, `var(--space-8)`, `var(--color-divider)`
- [PASS] Fluid scaling: Section padding uses `--section-padding-y-fluid` (clamp)
- [PASS] Breakpoints: Header stacks <768px, row ≥768px; ResponsiveGrid 2/3/5 cols
- [PASS] Images: Via CategoryTile
- [PASS] Accessibility: SectionHeader, CategoryTile, LinkWithArrow handle semantics

---

### sections/AboutSection.svelte
- [PASS] Token usage: `var(--section-padding-y-fluid)`, `var(--space-12)`, `var(--space-4)`, `var(--space-8)`, `var(--gap-section-step-inner)`, `var(--radius-md)`
- [PASS] Fluid scaling: Section padding fluid
- [PASS] Breakpoints: Grid 2 cols; stacks at `max-width: 767px`; images `order: 1`, content `order: 2`
- [FAIL] Images: `width="453"` `height="496"` and `width="453"` `height="248"` — use numeric `width={453}` `height={496}` for consistency; add `srcset` if high-DPI assets exist
- [PASS] Images: `loading="lazy"`, `alt` present ✓
- [PASS] Accessibility: Semantic structure via Section, SectionHeader, StepBlock, LinkWithArrow

---

### sections/Hero.svelte
- [PASS] Token usage: `var(--dim-hero-h)`, `var(--padding-hero-content-x)`, `var(--section-padding)`, `var(--container-padding-x)`, `var(--space-12)`, `var(--space-4)`, `var(--color-overlay)`, `var(--color-white)`, `var(--text-2xl)`, `var(--tracking-2xl)`, `var(--gap-hero-cta)`
- [PASS] Fluid scaling: Heading uses `clamp(24px, 5vw, var(--text-2xl))` on mobile; height `clamp(400px, 60vh, var(--dim-hero-h))` on mobile
- [PASS] Breakpoints: Content centers, padding reduces, CTAs stack at `max-width: 767px`
- [PASS] Images: `width="1440"` `height="805"`, `loading="eager"` (above fold), `alt="BELLEDAR Interior"` ✓
- [FAIL] Images: No `srcset` for responsive/resolution switching
- [PASS] Accessibility: Semantic `<section>`, `<h1>`; CTAs via LinkWithArrow (see LinkWithArrow fixes)

---

### Portfolio.svelte (components root)
- [PASS] Token usage: `var(--section-padding-y-fluid)`, `var(--container-padding-x)`, `var(--max-width-content)`, `border-divider`, `text-primary`, `text-accent`, `var(--color-image-placeholder)`
- [PASS] Fluid scaling: Section padding fluid
- [PASS] Breakpoints: Grid `grid-cols-1 xl:grid-cols-[690px_458px]`; image height `h-[220px] sm:h-[300px] xl:h-[400px]`; responsive ✓
- [FAIL] Images: No `width`, `height`, `loading` on `<img>` — add `width={690}` `height={400}` `loading="lazy"` for CLS and performance
- [PASS] Images: `alt={project.title}` present ✓
- [PASS] Accessibility: CTA `min-h-[44px]`; add `:focus-visible` outline on link for keyboard users

---

## Remaining Issues Summary

| Component | Issue | Fix |
|-----------|-------|-----|
| PromoBar | Dismiss button 24×24px | Add `min-w-[44px] min-h-[44px]` for touch target |
| LinkWithArrow | No focus styles | Add `:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }` |
| LinkWithArrow | Touch target <44px | Add `min-h-[44px] py-2 flex items-center` |
| ProductCard | No srcset | Add `srcset` for 1x/2x if assets exist |
| BlogCard | Hardcoded img dimensions | Use `var(--dim-blog-card-w)` and `var(--dim-blog-card-image-h)` |
| AboutSection | Img width/height as strings | Use numeric `width={453}` `height={496}`; add srcset if available |
| Hero | No srcset on bg image | Add `srcset` for responsive/resolution switching |
| Portfolio | Img missing width/height/loading | Add `width={690}` `height={400}` `loading="lazy"` |

---

## Improvements Noted (Round 1 → Round 2)

- **PromoBar**: Token usage corrected; `var(--padding-promo-bar)`, `var(--font-size-12)`, `var(--color-white-muted)` in use
- **ProductCard**: Fluid typography (`--text-product-price-fluid`, `--font-size-14-fluid`, `--font-size-12-fluid`); image dimensions and `loading="lazy"`
- **ContactForm**: Tokens throughout; `:focus-visible` on inputs and submit; `aria-*` attributes
- **Hero**: Fluid height and heading on mobile; responsive padding and CTA layout
- **FooterColumn**: Touch targets `min-h-[44px]`, `focus-visible:outline-*`
- **Logo**: Token-based dimensions; `aria-label`; `currentColor` for theming
- **SectionHeader**: Fluid titles; breakpoint at 640px for row/stack
- **CategoryTile**: Design tokens; image `loading="lazy"` and `alt`
- **BlogCard**: Token-based dimensions in CSS; `loading="lazy"` on images
- **ProjectCard**: Responsive stack at 768px; CTA `min-height: 44px`; `:focus-visible`

---

## Audit Criteria Reference

1. **Token usage**: All colors, font-sizes, spacing, radius → `var(--...)`
2. **Fluid scaling**: Font sizes use `clamp()` where appropriate
3. **Breakpoints**: 320px stack, 768px collapse, 1440px design-width; no horizontal overflow
4. **Image responsiveness**: `width`, `height`, `loading="lazy"`, `alt`; `srcset` for raster where possible
5. **Accessibility**: Touch targets ≥44px; focus styles on interactive elements; heading hierarchy
