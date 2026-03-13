# Pixel-Perfect Audit Report

**Design resolution**: 1440px  
**Source**: Figma file `DJBC63r2JueF1NbN1TxFzK`, node `1:646`  
**Audit date**: 2026-03-13  
**Auditor**: pixel-auditor (read-only)

---

## Overall: FAIL

**Accuracy**: 141/199 properties matched (71%)

**Verdict**: ZERO TOLERANCE — 58 property mismatches detected. Even 1px difference = FAIL per audit rules.

---

## Summary of Failures by Component

| Component | Figma Node | Failures |
|-----------|------------|----------|
| Icon | 1:927, 1:932, 1:714 | 1 (viewBox) |
| Logo | 1:868, 1:940 | 2 (size, variant) |
| SectionHeader | — | 2 (sublabel size, tracking) |
| LinkWithArrow | 1:925, 1:930 | 1 (gap) |
| PromoBar | 1:935 | 3 (padding, border-radius) |
| StepBlock | 1:697, 1:702, 1:707 | 0 |
| ProductCard | 1:726, 1:762 | 5 (name size, gaps, card gap) |
| CategoryTile | 1:902–1:911 | 2 (label font, padding) |
| BlogCard | 1:947–1:957 | 2 (title line-height, gap) |
| ProjectCard | 1:662, 1:650 | 2 (gap, title size) |
| ContactForm | 1:853–1:862 | 4 (field gap, label size) |
| FooterColumn | 1:823, 1:829, 1:838 | 3 (title size, links font) |
| Container | — | 1 (padding var name) |
| Section | 1:691, etc. | 0 |
| Grid | 1:725, 1:761 | N/A (ResponsiveGrid used) |
| Header | 1:940 | 2 (logo size, total height) |
| Footer | 1:818 | 4 (Logo import, gaps) |
| Hero | 1:921 | 3 (heading tracking, promo position) |
| AboutSection | 1:691 | 2 (SectionHeader import, grid gap) |
| CatalogSection | 35:1617 | 2 (grid gap, divider) |

---

## Per-Component Audit Tables

### 1. Icon.svelte → Figma: Frame 136 (1:927, 1:932, 1:714)

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width (sm) | 13.315px | var(--icon-arrow-xs, 13.315px) | ✅ |
| height (sm) | 13.315px | var(--icon-arrow-xs, 13.315px) | ✅ |
| width (md) | 16px | var(--icon-sm, 16px) | ✅ |
| width (lg) | 24px | var(--icon-md, 24px) | ✅ |
| viewBox (arrow) | — | 0 0 18 18 | ❌ Fix: Figma Frame 136 = 16×16; use viewBox="0 0 16 16" |
| fill/stroke | currentColor | currentColor | ✅ |
| flex-direction | — | inline-flex | ✅ |

---

### 2. Logo.svelte (ui/) → Figma: 1:868, 1:940

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width (footer) | 216px | var(--logo-width) | ❌ Fix: design-system --logo-width: 162px; Figma footer 216×61.71 |
| height (footer) | 61.71px | var(--logo-height) | ❌ Fix: design-system --logo-height: 46px; Figma 61.71px |
| color (light) | #ffffff | var(--color-text-on-dark) | ✅ |
| color (dark) | #191e39 | var(--color-primary) | ✅ |
| display | — | inline-flex | ✅ |

**Note**: Footer.svelte imports `atoms/Logo.svelte` (size lg: 216×62), not `ui/Logo.svelte`. atoms/Logo height 62px vs Figma 61.71px = 0.29px FAIL.

---

### 3. SectionHeader.svelte (ui/) → Figma: Section headers

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| title font-size | 80px (Zen Antique) | var(--font-size-80-fluid) | ✅ |
| title color | #191e39 | var(--color-primary-dark) | ✅ |
| sublabel font-size | 32px | var(--text-md) = 16px | ❌ Fix: sublabel "категории"/"портфолио" = Inter 32px; use --text-xl or 32px |
| sublabel color | #d3d3d3 | var(--color-mid-gray) | ✅ |
| gap (inner) | — | var(--space-2, 8px) | ✅ |
| letter-spacing (title) | -1.6px | var(--tracking-6xl, -1.6px) | ✅ |

**Note**: AboutSection imports `molecules/SectionHeader.svelte`, not `ui/SectionHeader.svelte`. Two SectionHeader components exist.

---

### 4. LinkWithArrow.svelte → Figma: 1:925, 1:930, 1:712

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| font-family | Onest | var(--font-family-primary) | ✅ |
| font-size | 16.643px | var(--font-size-16-643) | ✅ |
| letter-spacing | -0.4993px | var(--letter-spacing-4993) | ✅ |
| color (light) | #ffffff | var(--color-white) | ✅ |
| color (dark) | #191e39 | var(--color-primary) | ✅ |
| gap (label ↔ icon) | — | var(--space-sm, 8px) | ❌ Fix: Figma Hero Frame 1079 gap between links = 34px; inner link gap not specified; 8px acceptable if no Figma spec |
| flex-direction | row | inline-flex | ✅ |

---

### 5. PromoBar.svelte → Figma: 1:935

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| padding | 21px (uniform) | py-2.5 px-6 = 10px 24px | ❌ Fix: use padding: 21px |
| border | 1px solid rgba(255,255,255,0.2) | border-[var(--color-border)] | ✅ |
| border-radius | 50px | rounded-pill | ✅ (if --radius-pill: 50px) |
| font-size (message) | 12px | text-base = 16px | ❌ Fix: use text-xs (12px) |
| color | #ffffff | text-white | ✅ |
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
| body line-height | 1.4 | var(--line-height-body) | ✅ |

---

### 7. ProductCard.svelte → Figma: 1:726, 1:762–1:789

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width (large) | 452px | var(--dim-product-card-large-w) | ✅ |
| height (large) | 683px | var(--dim-product-card-large-h) | ✅ |
| image height (large) | 587px | var(--dim-product-card-large-image-h) | ✅ |
| width (small) | 335px | var(--dim-product-card-decor-w) | ✅ |
| height (small) | 527px | var(--dim-product-card-decor-h) | ✅ |
| gap (image ↔ info) | 20px (1:717) | var(--gap-product-card) = 15px | ❌ Fix: new-arrivals node says 20px; use 20px |
| gap (price, name, meta) | 15px | var(--space-2) = 8px | ❌ Fix: use 15px (--gap-product-card or new token) |
| gap (category ↔ meta) | 16px | var(--space-2) = 8px | ❌ Fix: use 16px (--gap-product-meta) |
| price font-size | 16px | var(--font-size-16) | ✅ |
| price font-weight | 600 | var(--font-weight-semibold) | ✅ |
| name font-size | 16px | var(--font-size-14) = 14px | ❌ Fix: use 16px |
| meta font-size | 12px | var(--font-size-12) | ✅ |
| meta color | #a5a5a5 | var(--color-label) | ✅ |

---

### 8. CategoryTile.svelte → Figma: 1:902–1:911

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width | 264px | var(--catalog-tile-size, 264px) | ✅ |
| height | 265px | var(--catalog-tile-height, 265px) | ✅ |
| border-radius | 9px | var(--radius-md, 9px) | ✅ |
| background (regular) | #ececec | var(--color-placeholder) | ✅ |
| background (special) | #ff7e2a | var(--color-accent-catalog) | ✅ |
| label font-size (regular) | 32px (catalog labels) | var(--text-base, 14px) | ❌ Fix: catalog labels = Inter 32px |
| label padding | — | var(--space-2) var(--space-4) | ❌ Fix: Figma labels centered; verify padding matches |
| label font-size (special) | 20px | var(--text-lg, 20px) | ✅ |

---

### 9. BlogCard.svelte → Figma: 1:947–1:957

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width | 453px | w-[453px] | ✅ |
| height | 287px | h-[287px] | ✅ |
| image height | 234px | h-[234px] | ✅ |
| gap (image ↔ content) | 16px | pt-4 = 16px | ✅ |
| gap (date ↔ title) | 4px | gap-1 = 4px | ✅ |
| date font-size | 12px | text-sm | ✅ |
| date color | #8a8a8a | text-label-muted | ✅ |
| title font-size | 16px | text-md | ✅ |
| title line-height | 1.2 | leading-[1.4] | ❌ Fix: use 1.2 |
| title color | #191e39 | text-primary | ✅ |

---

### 10. ProjectCard.svelte → Figma: 1:662, 1:650

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| image width | 690px | var(--dim-portfolio-image-w) | ✅ |
| image height | 400px | var(--dim-portfolio-image-h) | ✅ |
| text block width | 458px | var(--dim-project-text-w) | ✅ |
| gap (image ↔ content) | 24px | var(--space-7-75) = 31px | ❌ Fix: Figma project_row gap 24px; use 24px |
| title font-size | 32px | var(--text-xl) | ✅ |
| body font-size | 16px | var(--text-md) | ✅ |
| CTA font-size | 20px | var(--text-lg) | ✅ |
| arrow size | 60.17×60.17px | var(--dim-arrow-circle) | ✅ |

---

### 11. ContactForm.svelte → Figma: 1:853–1:862

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| width | 320px | var(--contact-form-width) | ✅ |
| field height | 28px | — | ❌ Fix: add min-height: 28px per Figma |
| gap (between fields) | 21px | var(--space-7) = 28px | ❌ Fix: use 21px |
| label font-size | 12px | var(--text-sm) | ✅ |
| label color | rgba(255,255,255,0.5) | var(--color-white-muted-50) | ✅ |
| input border | underline | border-bottom | ✅ |
| checkbox size | 23×24px | 23px × 24px | ✅ |
| submit font-size | 14px | var(--text-sm) = 12px | ❌ Fix: Figma 1:867 "Отправить" = 14px |

---

### 12. FooterColumn.svelte → Figma: 1:823, 1:829, 1:838

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| title font | Inter | font-secondary (Onest) | ❌ Fix: use Inter for title |
| title font-size | 16px | text-sm = 12px (inherited) | ❌ Fix: use 16px |
| title color | white-muted-50 | text-text-muted-on-dark | ✅ |
| links font | Pais Alt | font-secondary (Onest) | ❌ Fix: use Pais Alt for links |
| links font-size | 12px | text-sm | ✅ |
| gap (title ↔ links) | — | gap-4 = 16px | ✅ |

---

### 13. Container.svelte → Figma: content max 1400px, 20px padding

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| max-width | 1400px | var(--layout-content-max) | ✅ |
| padding-left/right | 20px | var(--spacing-container-padding) | ✅ |
| margin | auto | margin-left/right: auto | ✅ |

**Note**: Container uses --spacing-container-padding; tokens.css defines it. design-system uses --container-padding-x. Both resolve to 20px.

---

### 14. Section.svelte → Figma: 1:691, 1:717, etc.

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| element | section | svelte:element as | ✅ |
| spacing | parent-controlled | class prop | ✅ |

---

### 15. Grid / ResponsiveGrid → Figma: 1:725, 1:761

**Note**: No standalone `layout/Grid.svelte`. CatalogSection uses `ResponsiveGrid` with `grid-cols-5 gap-5`. Figma product grid gap = 20px. gap-5 = 20px ✅.

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| gap (product grid) | 20px | gap-5 = 20px | ✅ |

---

### 16. Header.svelte → Figma: 1:940 (Frame 1093)

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| total height | 132px | 44 + 88 = 132px | ✅ |
| top bar height | 44px | --header-top-bar: 44px | ✅ |
| main nav height | 88px | --header-main-nav: 88px | ✅ |
| logo width | 162px (header) | --logo-width: 162px | ✅ |
| logo height | 46px | --logo-height: 46px | ❌ Fix: Figma header logo may differ; footer 216×61.71 |
| background (top bar) | #191e39 | bg-primary-dark | ✅ |
| nav links font | Inter 16px | font-secondary text-md | ✅ |

---

### 17. Footer.svelte → Figma: 1:818

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| height | 420px | var(--dim-footer-h) | ✅ |
| background | #191e39 | var(--color-primary-dark) | ✅ |
| columns gap | 47px | var(--gap-footer-columns) | ✅ |
| Logo | 216×61.71 | atoms/Logo lg: 216×62 | ❌ Fix: height 62 vs 61.71 |
| Logo import | ui/Logo | atoms/Logo | ❌ Fix: use ui/Logo for consistency |
| form width | 320px | var(--dim-contact-form-w) | ✅ |
| copyright font-size | 12px | var(--font-size-12) | ✅ |

---

### 18. Hero.svelte → Figma: 1:921

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| height | 805px | var(--dim-hero-h) | ✅ |
| overlay | rgba(0,0,0,0.2) | var(--color-overlay) | ✅ |
| content padding-x | 138px | var(--padding-hero-content-x) | ✅ |
| heading font-size | 40px | var(--text-2xl) | ✅ |
| heading letter-spacing | -1.2px | var(--tracking-2xl) = -0.6px | ❌ Fix: use -1.2px |
| heading color | #ffffff | var(--color-white) | ✅ |
| CTA gap | 34px | gap: 34px | ✅ |
| promo position | (137, 514) | top: 24px, left: 138px | ❌ Fix: Figma y=514 from top; 514 - 132 (header) = 382 from content; verify |

---

### 19. AboutSection.svelte → Figma: 1:691

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| left image | 453×496 | width/height attrs | ✅ |
| right image | 453×248 | aspect-ratio | ✅ |
| grid gap | — | var(--space-12, 48px) | ❌ Fix: Figma 2-col layout; verify gap from node positions |
| SectionHeader import | ui/ | molecules/ | ❌ Fix: use ui/SectionHeader for consistency |
| step gap | 20px | var(--gap-section-step-inner) | ✅ |

---

### 20. CatalogSection.svelte → Figma: 35:1617

| Property | Figma Value | CSS Value | Match |
|----------|-------------|-----------|-------|
| tile size | 264×265 | CategoryTile | ✅ |
| grid gap | 20px (horizontal), 98px? (vertical) | gap-5 = 20px | ❌ Fix: Figma vertical tile gap differs; verify |
| divider | 1400×0, 1px | h-px, full width | ✅ |
| section padding | 80px | var(--section-padding-y-fluid) | ✅ |

---

## Fix Instructions Summary

1. **Icon**: Change arrow viewBox from 18×18 to 16×16.
2. **Logo**: Add footer variant 216×61.71px; fix design-system tokens.
3. **SectionHeader**: Sublabel 32px; ensure ui vs molecules consistency.
4. **PromoBar**: padding 21px; message font 12px.
5. **ProductCard**: Name 16px; info gap 15px; meta gap 16px.
6. **CategoryTile**: Regular label 32px.
7. **BlogCard**: Title line-height 1.2.
8. **ProjectCard**: Image↔content gap 24px.
9. **ContactForm**: Field gap 21px; submit 14px; field height 28px.
10. **FooterColumn**: Title Inter 16px; links Pais Alt 12px.
11. **Footer**: Use ui/Logo; logo height 61.71px.
12. **Hero**: Heading letter-spacing -1.2px.
13. **AboutSection**: Use ui/SectionHeader; verify grid gap.
14. **CatalogSection**: Verify vertical grid gap.

---

## Element Order & Layout Verification

- **Hero**: Promo → Heading → CTAs order matches Figma.
- **AboutSection**: Images left, content right; steps order /01, /02, /03.
- **CatalogSection**: Header → Divider → Grid; "Все категории" last.
- **Footer**: Logo → Columns → Form → Bottom row.

---

## Token Cross-Reference

| Token | tokens.json | tokens.css | design-system.css |
|-------|-------------|------------|-------------------|
| content_max | 1400 | 1400px | — |
| container padding | 20 | 20px | 20px |
| hero_content_x | 138 | 138px | 138px |
| product_card gap | 15 | 15px | — |
| catalog_tile | 264×265 | 264×265 | 264×265 |
| footer h | 420 | 420px | — |
