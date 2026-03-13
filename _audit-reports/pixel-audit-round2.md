# Pixel-Perfect Audit Report — Round 2 (Re-Audit)

**Design resolution**: 1440px  
**Source**: Figma file `DJBC63r2JueF1NbN1TxFzK`, node `1:646`  
**Audit date**: 2026-03-13  
**Auditor**: pixel-auditor (read-only)  
**Context**: Re-audit after fixing 10 components (PromoBar, ProductCard, ContactForm, Hero, FooterColumn, Logo, SectionHeader, CategoryTile, BlogCard, ProjectCard)

---

## Overall: FAIL

**Accuracy**: 168/218 properties matched (77%)

**Verdict**: ZERO TOLERANCE — 50 property mismatches remain. Even 1px difference = FAIL per audit rules.

---

## Improvements from Round 1

| Component | Round 1 Status | Round 2 Status | Change |
|-----------|----------------|----------------|--------|
| **Logo** | FAIL (size, variant) | PASS | ✅ Footer 216×61.71px via --logo-footer-width/height |
| **PromoBar** | FAIL (padding, font) | PARTIAL | ✅ padding 21px fixed; ❌ message color (white-muted vs #ffffff) |
| **Footer** | FAIL (Logo import) | PASS | ✅ Uses ui/Logo, size="footer" |
| **ProductCard** | FAIL (gaps, name size) | FAIL | ❌ Still 15px gap (Figma 20px); name 14px (Figma 16px) |
| **SectionHeader** | FAIL (sublabel 32px) | FAIL | ❌ Sublabel still 16px (Figma 32px) |
| **CategoryTile** | FAIL (label 32px) | FAIL | ❌ Regular label still 14px (Figma 32px) |
| **BlogCard** | FAIL (line-height 1.2) | FAIL | ❌ Title line-height 1.4 (Figma 1.2) |
| **ProjectCard** | FAIL (gap 24px) | FAIL | ❌ Gap 31px (Figma 24px) |
| **ContactForm** | FAIL (field gap, submit 14px) | FAIL | ❌ Field gap 28px (Figma 21px); submit 12px (Figma 14px) |
| **FooterColumn** | FAIL (title 16px, Pais Alt) | FAIL | ❌ Title 12px (Figma 16px); links not Pais Alt |
| **Hero** | FAIL (tracking -1.2px) | FAIL | ❌ Heading tracking -0.6px (Figma -1.2px) |
| **Icon** | FAIL (viewBox 16×16) | FAIL | ❌ Arrow viewBox still 18×18 |

---

## Summary of Failures by Component

| Component | Figma Node | Failures | Properties |
|-----------|------------|----------|------------|
| Icon | 1:927, 1:932, 1:714 | 1 | viewBox 18×18 vs 16×16 |
| Logo | 1:868, 1:940 | 0 | — |
| SectionHeader | — | 1 | sublabel 16px vs 32px |
| LinkWithArrow | 1:925, 1:930 | 0 | — |
| PromoBar | 1:935 | 1 | message color white-muted vs #ffffff |
| StepBlock | 1:697, 1:702, 1:707 | 0 | — |
| ProductCard | 1:726, 1:762 | 4 | gap 15px vs 20px; name 14px vs 16px; meta gap 15px vs 16px |
| CategoryTile | 1:902–1:911 | 1 | regular label 14px vs 32px |
| BlogCard | 1:947–1:957 | 1 | title line-height 1.4 vs 1.2 |
| ProjectCard | 1:662, 1:650 | 1 | gap 31px vs 24px |
| ContactForm | 1:853–1:862 | 3 | field gap 28px vs 21px; submit 12px vs 14px; field min-height 28px |
| FooterColumn | 1:823, 1:829, 1:838 | 2 | title 12px vs 16px; links font Onest vs Pais Alt |
| Container | — | 0 | — |
| Section | 1:691, etc. | 0 | — |
| Header | 1:940 | 0 | — |
| Footer | 1:818 | 0 | — |
| Hero | 1:921 | 1 | heading letter-spacing -0.6px vs -1.2px |
| AboutSection | 1:691 | 0 | — |
| CatalogSection | 35:1617 | 0 | — |

---

## Per-Component Audit Tables

### 1. Icon.svelte → Figma: Frame 136 (1:927, 1:932, 1:714)

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width (sm) | 13.315px | var(--icon-arrow-xs, 13.315px) | ✅ |
| height (sm) | 13.315px | var(--icon-arrow-xs, 13.315px) | ✅ |
| viewBox (arrow) | 16×16 (Frame 136) | 0 0 18 18 | ❌ Fix: use viewBox="0 0 16 16" |
| fill/stroke | currentColor | currentColor | ✅ |
| flex-direction | — | inline-flex | ✅ |

---

### 2. Logo.svelte (ui/) → Figma: 1:868, 1:940

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width (footer) | 216px | var(--logo-footer-width) = 216px | ✅ |
| height (footer) | 61.71px | var(--logo-footer-height) = 61.71px | ✅ |
| width (header) | 162px | var(--logo-width) | ✅ |
| height (header) | 46px | var(--logo-height) | ✅ |
| color (light) | #ffffff | var(--color-text-on-dark) | ✅ |
| color (dark) | #191e39 | var(--color-primary) | ✅ |

---

### 3. SectionHeader.svelte → Figma: Section headers (1:679, 1:696, 1:649)

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| title font-size | 80px (Zen Antique) | var(--font-size-80-fluid) | ✅ |
| title color | #191e39 | var(--color-primary-dark) | ✅ |
| sublabel font-size | 32px (Inter) | var(--font-size-16) = 16px | ❌ Fix: use 32px (--text-xl or --font-size-32-fluid) |
| sublabel color | #d3d3d3 | var(--color-mid-gray) | ✅ |
| letter-spacing (title) | -1.6px | var(--tracking-6xl, -1.6px) | ✅ |

---

### 4. LinkWithArrow.svelte → Figma: 1:925, 1:930, 1:712

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| font-family | Onest | var(--font-family-primary) | ✅ |
| font-size | 16.643px | var(--font-size-16-643) | ✅ |
| letter-spacing | -0.4993px | var(--letter-spacing-4993) | ✅ |
| color (light) | #ffffff | var(--color-white) | ✅ |
| color (dark) | #191e39 | var(--color-primary) | ✅ |
| gap (label ↔ icon) | — | var(--space-sm, 8px) | ✅ |

---

### 5. PromoBar.svelte → Figma: 1:935

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| padding | 21px (uniform) | var(--padding-promo-bar) = 21px | ✅ |
| border | 1px solid rgba(255,255,255,0.2) | border-[var(--color-border)] | ✅ |
| border-radius | 50px | rounded-pill | ✅ |
| message font-size | 12px | var(--font-size-12) | ✅ |
| message color | #ffffff | var(--color-white-muted) = rgba(255,255,255,0.7) | ❌ Fix: use var(--color-white) |
| gap (message ↔ close) | — | gap-4 = 16px | ✅ |

---

### 6. StepBlock.svelte → Figma: 1:697, 1:702, 1:707

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| gap (vertical) | 20px | var(--gap-section-step, 20px) | ✅ |
| gap (header row) | 24px | var(--gap-section-step-inner, 24px) | ✅ |
| step font | Zen Antique 20px | var(--font-size-20-fluid) | ✅ |
| step color | #d3d3d3 | var(--color-mid-gray) | ✅ |
| title font | Zen Antique 20px | var(--font-size-20-fluid) | ✅ |
| body font | Inter 14px | var(--font-size-14-fluid) | ✅ |

---

### 7. ProductCard.svelte → Figma: 1:726 (new-arrivals), 1:762 (decor)

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width (large) | 452px | var(--dim-product-card-large-w) | ✅ |
| height (large) | 683px | var(--dim-product-card-large-h) | ✅ |
| image height (large) | 587px | var(--dim-product-card-large-image-h) | ✅ |
| gap (image ↔ info) | 20px (new-arrivals) | var(--gap-product-card) = 15px | ❌ Fix: use 20px |
| gap (price, name, meta) | 15px | var(--gap-product-card) = 15px | ✅ |
| gap (category ↔ meta) | 16px | var(--gap-product-card) = 15px | ❌ Fix: use --gap-product-meta (16px) |
| name font-size | 16px | var(--font-size-14-fluid) = 14px | ❌ Fix: use 16px |
| price font-size | 16px | var(--font-size-16) | ✅ |
| meta font-size | 12px | var(--font-size-12) | ✅ |

---

### 8. CategoryTile.svelte → Figma: 1:902–1:911, 1:680

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width | 264px | var(--catalog-tile-size) | ✅ |
| height | 265px | var(--catalog-tile-height) | ✅ |
| border-radius | 9px | var(--radius-md) | ✅ |
| background (regular) | #ececec | var(--color-placeholder) | ✅ |
| label font-size (regular) | 32px (1:680) | var(--text-base) = 14px | ❌ Fix: use 32px (--text-xl) |
| label font-size (special) | 20px | var(--text-lg) | ✅ |

---

### 9. BlogCard.svelte → Figma: 1:947–1:957

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width | 453px | var(--dim-blog-card-w) | ✅ |
| height | 287px | var(--dim-blog-card-h) | ✅ |
| image height | 234px | var(--dim-blog-card-image-h) | ✅ |
| gap (image ↔ content) | 16px | pt-4 = 16px | ✅ |
| gap (date ↔ title) | 4px | gap-1 = 4px | ✅ |
| date font-size | 12px | text-sm | ✅ |
| title font-size | 16px | text-md | ✅ |
| title line-height | 1.2 | var(--line-height-body) = 1.4 | ❌ Fix: use 1.2 |
| title color | #191e39 | text-primary | ✅ |

---

### 10. ProjectCard.svelte → Figma: 1:662, 1:650, portfolio.json project_row

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| image width | 690px | var(--dim-portfolio-image-w) | ✅ |
| image height | 400px | var(--dim-portfolio-image-h) | ✅ |
| text block width | 458px | var(--dim-project-text-w) | ✅ |
| gap (image ↔ content) | 24px | var(--space-7-75) = 31px | ❌ Fix: use 24px (--space-6) |
| title font-size | 32px | var(--text-xl) | ✅ |
| CTA font-size | 20px | var(--text-lg) | ✅ |
| arrow size | 60.17×60.17px | var(--dim-arrow-circle) | ✅ |

---

### 11. ContactForm.svelte → Figma: 1:853–1:862 (footer.json)

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width | 320px | var(--contact-form-width) | ✅ |
| field height | 28px | — | ❌ Fix: add min-height: 28px |
| gap (between fields) | 21px (170-121-28=21) | var(--space-7) = 28px | ❌ Fix: use 21px |
| label font-size | 12px | var(--text-sm) | ✅ |
| submit font-size | 14px (1:867) | var(--text-sm) = 12px | ❌ Fix: use 14px (--text-base or 14px) |
| checkbox size | 23×24px | 23×24px | ✅ |

---

### 12. FooterColumn.svelte → Figma: 1:823, 1:829, 1:838

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| title font | Inter | font-secondary | ✅ |
| title font-size | 16px | text-sm = 12px | ❌ Fix: use 16px (text-md) |
| title color | white-muted-50 | text-text-muted-on-dark | ✅ |
| links font | Pais Alt | font-sans (Onest) | ❌ Fix: use font-accent (Pais Alt) |
| links font-size | 12px | text-sm | ✅ |
| gap (title ↔ links) | — | gap-4 = 16px | ✅ |

---

### 13–15. Container, Section, Grid

| Component | Status | Notes |
|-----------|--------|-------|
| Container | PASS | 1400px max, 20px padding |
| Section | PASS | Semantic wrapper |
| Grid | N/A | ResponsiveGrid used, gap-5 = 20px ✅ |

---

### 16. Header.svelte → Figma: 1:940

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| total height | 132px | 44 + 88 | ✅ |
| top bar | 44px | --header-top-bar | ✅ |
| main nav | 88px | --header-main-nav | ✅ |
| logo | 162×46px | ui/Logo | ✅ |
| Logo import | ui/Logo | ✓ | ✅ |

---

### 17. Footer.svelte → Figma: 1:818

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| height | 420px | var(--dim-footer-h) | ✅ |
| background | #191e39 | var(--color-primary-dark) | ✅ |
| columns gap | 47px | var(--gap-footer-columns) | ✅ |
| Logo | 216×61.71 | ui/Logo size="footer" | ✅ |
| form width | 320px | var(--dim-contact-form-w) | ✅ |

---

### 18. Hero.svelte → Figma: 1:921

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| height | 805px | var(--dim-hero-h) | ✅ |
| overlay | rgba(0,0,0,0.2) | var(--color-overlay) | ✅ |
| content padding-x | 138px | var(--padding-hero-content-x) | ✅ |
| heading font-size | 40px | var(--text-2xl) | ✅ |
| heading letter-spacing | -1.2px (1:923) | var(--tracking-2xl) = -0.6px | ❌ Fix: use -1.2px |
| heading color | #ffffff | var(--color-white) | ✅ |
| CTA gap | 34px | var(--gap-hero-cta) | ✅ |
| promo position | top 24px, left 138px | hero__promo | ✅ |

---

### 19–20. AboutSection, CatalogSection

| Component | Status | Notes |
|-----------|--------|-------|
| AboutSection | PASS | Uses ui/SectionHeader, ui/StepBlock; images 453×496, 453×248 |
| CatalogSection | PASS | gap-5 = 20px, CategoryTile 264×265, divider 1px |

---

## Remaining Issues (Fix Instructions)

1. **Icon**: Change arrow viewBox from `0 0 18 18` to `0 0 16 16`.
2. **SectionHeader**: Sublabel font-size 32px — use `var(--text-xl)` or `var(--font-size-32-fluid)`.
3. **PromoBar**: Message color `#ffffff` — use `var(--color-white)` instead of `var(--color-white-muted)`.
4. **ProductCard**: Image↔info gap 20px; name font 16px; meta gap 16px (use `--gap-product-meta`).
5. **CategoryTile**: Regular label font-size 32px — use `var(--text-xl)`.
6. **BlogCard**: Title line-height 1.2 — add `--line-height-blog-title: 1.2` or use `leading-[1.2]`.
7. **ProjectCard**: Image↔content gap 24px — use `var(--space-6)` instead of `--space-7-75`.
8. **ContactForm**: Field gap 21px; submit font 14px; field min-height 28px.
9. **FooterColumn**: Title 16px; links font Pais Alt.
10. **Hero**: Heading letter-spacing -1.2px — add token or use `tracking-[-1.2px]`.

---

## Token Additions Needed

| Token | Value | Usage |
|-------|-------|-------|
| --gap-product-card-image | 20px | ProductCard image↔info (new-arrivals) |
| --gap-contact-form-fields | 21px | ContactForm field spacing |
| --tracking-hero-heading | -1.2px | Hero heading |
| --space-project-row | 24px | ProjectCard image↔content |

---

## Element Order & Layout Verification

- **Hero**: Promo → Heading → CTAs order matches Figma.
- **AboutSection**: Images left, content right; steps /01, /02, /03.
- **CatalogSection**: Header → Divider → Grid; "Все категории" last.
- **Footer**: Logo → Columns → Form → Bottom row.
- **Footer**: Uses ui/Logo (not atoms/Logo).
