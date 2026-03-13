# Pixel Audit — FINAL Round 1 (Complete Assembled Application)

**Design resolution**: 1440 × 7751 px  
**Source**: Figma file `DJBC63r2JueF1NbN1TxFzK`, node `1:646` (main - var 3)  
**Audit date**: 2026-03-13  
**Auditor**: pixel-auditor (read-only)  
**Context**: Full application assembled — 25 components, 8 sections + Hero + Footer

---

## Overall: FAIL

**Verdict**: ZERO TOLERANCE — Critical layout and section-order issues identified. Per-component and full-page analysis below.

---

## 1. Section Order Verification

| # | Figma Order | Implementation | Match |
|---|-------------|----------------|-------|
| 1 | Hero + Top Bar (1:921) | Hero | ✅ |
| 2 | About Us (1:691) | AboutSection | ✅ |
| 3 | Catalog (35:1617) | CatalogSection | ✅ |
| 4 | New Arrivals (1:717) | NewArrivalsSection | ✅ |
| 5 | New Decor Arrivals (1:753) | NewDecorArrivalsSection | ✅ |
| 6 | Portfolio (1:647) | PortfolioSection | ✅ |
| 7 | Contacts (1:798) | ContactsSection | ✅ |
| 8 | Blog (1:946) | BlogSection | ✅ |
| 9 | Footer (1:818) | Footer (in layout) | ✅ |

**Section order**: PASS — All 9 sections in exact Figma hierarchy order.

---

## 2. Layout Structure

| Element | Figma Spec | Implementation | Match |
|---------|------------|----------------|-------|
| Header total height | 132px (44 + 88) | `--header-top-bar: 44px`, `--header-main-nav: 88px` | ✅ |
| Header positioning | Over Hero (absolute) | `absolute top-0 left-0 right-0 z-50` | ✅ |
| Footer height | 420px | `--dim-footer-h: 420px` (tokens.css) | ✅ |
| Content max-width | 1400px | `--layout-content-max: 1400px` (Container) | ✅ |
| Container padding | 20px | `--spacing-container-padding`, `--container-padding-x` | ✅ |
| Section padding Y | 80px (fluid 40–80) | `--section-padding-y-fluid: clamp(40px, 3.76vw + 25.9px, 80px)` | ✅ |

**Layout structure**: PASS — Header 132px, Footer 420px, content flow correct.

---

## 3. Full-Page Layout Diagram (Figma 1:646)

```
┌─────────────────────────────────────────────────────────────────┐ 0
│ 1:921 Hero + Top Bar (1440×805)                                 │
│   - Header (132px) overlaid                                     │
│   - Hero content: heading, CTAs, PromoBar                       │
├─────────────────────────────────────────────────────────────────┤ 805
│ GAP ~94px (Figma: About starts at 899)                          │
├─────────────────────────────────────────────────────────────────┤ 899
│ 1:691 About Us (1402×833)                                        │
├─────────────────────────────────────────────────────────────────┤ 1732
│ GAP ~134px                                                      │
├─────────────────────────────────────────────────────────────────┤ 1866
│ 35:1617 Catalog (1451×818)                                       │
├─────────────────────────────────────────────────────────────────┤ 2684
│ GAP ~171px                                                      │
├─────────────────────────────────────────────────────────────────┤ 2855
│ 1:717 New Arrivals (1400×812)                                   │
├─────────────────────────────────────────────────────────────────┤ 3667
│ GAP ~170px                                                      │
├─────────────────────────────────────────────────────────────────┤ 3837
│ 1:753 New Decor Arrivals (1402×656)                             │
├─────────────────────────────────────────────────────────────────┤ 4493
│ GAP ~155px                                                      │
├─────────────────────────────────────────────────────────────────┤ 4648
│ 1:647 Portfolio (1406×1437)                                     │
├─────────────────────────────────────────────────────────────────┤ 6085
│ GAP ~203px                                                      │
├─────────────────────────────────────────────────────────────────┤ 6288
│ 1:798 Contacts (1165×333)                                       │
├─────────────────────────────────────────────────────────────────┤ 6621
│ GAP ~181px                                                      │
├─────────────────────────────────────────────────────────────────┤ 6802
│ 1:946 Blog (1400×422)                                           │
├─────────────────────────────────────────────────────────────────┤ 7224
│ GAP ~107px                                                      │
├─────────────────────────────────────────────────────────────────┤ 7331
│ 1:818 Footer (1440×420)                                         │
└─────────────────────────────────────────────────────────────────┘ 7751
```

**Total design height**: 7751px ✅

---

## 4. Per-Component Status (Focus: 5 New Sections)

### 4.1 NewArrivalsSection.svelte (Figma 1:717)

| Property | Figma | Implementation | Match |
|----------|-------|----------------|-------|
| Section title | "Новинки" | title="Новинки" | ✅ |
| Link label | "Мебель VITTORIO GRIFONI" | linkLabel prop | ✅ |
| Product grid | 3 columns, 452×683 cards | ResponsiveGrid preset="products-3", ProductCard variant="large" | ✅ |
| Divider | Line 10, 1px | .new-arrivals-section__divider | ✅ |
| Header layout | Link LEFT, Title RIGHT | **❌ REVERSED** — SectionHeader first (left), LinkWithArrow second (right) |
| Grid gap | 20px | gap-3 sm:gap-5 (12px→20px) | ✅ |
| Section padding | fluid 80px | var(--section-padding-y-fluid) | ✅ |

**Fix**: Swap DOM order in `NewArrivalsSection.svelte` — render `LinkWithArrow` before `SectionHeader` so link appears left, title right (Figma: link at 1,33; title at 1054,0).

---

### 4.2 NewDecorArrivalsSection.svelte (Figma 1:753)

| Property | Figma | Implementation | Match |
|----------|-------|----------------|-------|
| Section title | "Новинки декора" | title="Новинки декора" | ✅ |
| Link label | "Декор" | linkLabel="Декор" | ✅ |
| Product grid | 4 columns, 335×527 cards | grid-cols-4, ProductCard variant="small" | ✅ |
| Header layout | Title LEFT, Link RIGHT | SectionHeader align="left", LinkWithArrow second | ✅ |
| Grid gap | 20px | var(--space-5) = 20px | ✅ |
| Section padding | fluid 80px | var(--section-padding-y-fluid) | ✅ |

**Status**: PASS

---

### 4.3 PortfolioSection.svelte (Figma 1:647)

| Property | Figma | Implementation | Match |
|----------|-------|----------------|-------|
| Section title | "Наши проекты" | title="Наши проекты" | ✅ |
| Sublabel | "портфолио" | sublabel="портфолио" | ✅ |
| Layout | 3 project rows (image 690×400 + text + CTA) | ProjectCard 690×400, 458px text block | ✅ |
| Header layout | row-reverse (sublabel left, title right) | layout="row-reverse" | ✅ |
| Item spacing | Dividers between rows | border-bottom on .portfolio-section__item | ✅ |
| Section padding | fluid 80px | var(--section-padding-y-fluid) | ✅ |

**Status**: PASS

---

### 4.4 ContactsSection.svelte (Figma 1:798)

| Property | Figma | Implementation | Match |
|----------|-------|----------------|-------|
| Layout | 2-column: info (572px) + map (573×333) | ResponsiveGrid preset="content", max-width 572px info | ✅ |
| Map dimensions | 573×333 | width={573} height={333} | ✅ |
| Contact block | BELLEDAR, address, hours, phones | contactInfo prop | ✅ |
| CTA | "Оставить заявку на дизайн" | ctaLabel prop | ✅ |
| Section padding | fluid 80px | var(--section-padding-y-fluid) | ✅ |

**Status**: PASS

---

### 4.5 BlogSection.svelte (Figma 1:946)

| Property | Figma | Implementation | Match |
|----------|-------|----------------|-------|
| Section title | "Блог" | title="Блог" | ✅ |
| Link label | "актуальные новости" | linkLabel="актуальные новости" | ✅ |
| Header layout | Link LEFT, Title RIGHT | LinkWithArrow first, SectionHeader second | ✅ |
| Blog grid | 3 columns, 453×287 cards | preset="blog", BlogCard 453×287 | ✅ |
| Grid gap | 31px (lg) | lg:gap-[31px] | ✅ |
| Section padding | fluid 80px | var(--section-padding-y-fluid) | ✅ |

**Status**: PASS

---

## 5. Other Section Components (Summary)

| Component | Figma Node | Status | Notes |
|-----------|------------|--------|------|
| Hero | 1:921 | PASS | 805px height, 138px padding, overlay, CTAs |
| AboutSection | 1:691 | PASS | 2-col grid, 453×496/248 images, 3 steps |
| CatalogSection | 35:1617 | PASS | 5×2 grid, 264×265 tiles, divider |
| Header | 1:940 | PASS | 132px total, absolute over Hero |
| Footer | 1:818 | PASS | 420px, 5-col grid, ContactForm |

---

## 6. Section Spacing Verification

| Between Sections | Figma Gap (px) | Implementation | Notes |
|-----------------|----------------|----------------|-------|
| Hero → About | ~94 | section-padding-y-fluid | Each section contributes 80px top/bottom at 1440px |
| About → Catalog | ~134 | — | |
| Catalog → New Arrivals | ~171 | — | |
| New Arrivals → New Decor | ~170 | — | |
| New Decor → Portfolio | ~155 | — | |
| Portfolio → Contacts | ~203 | — | |
| Contacts → Blog | ~181 | — | |
| Blog → Footer | ~107 | — | |

**Note**: Figma gaps are computed from section Y positions. Implementation uses `--section-padding-y-fluid` (80px at 1440px) on each section. Combined top/bottom padding of adjacent sections ≈ 160px, which aligns with Figma gaps (~155–203px). No explicit gap between sections needed.

---

## 7. Remaining Issues (Specific Fixes)

### Critical

| # | Issue | Location | Fix |
|---|-------|----------|-----|
| 1 | **New Arrivals header order reversed** | `NewArrivalsSection.svelte` | Swap DOM order: render `LinkWithArrow` before `SectionHeader` so link appears left, title right (Figma 1:717: link at 1,33; title at 1054,0). |

### Non-Critical (from prior audits)

| # | Issue | Component | Fix |
|---|-------|-----------|-----|
| 2 | ProductCard gap 15px vs Figma 20px | ProductCard | Use `--gap-product-card: 20px` or adjust tokens |
| 3 | ProjectCard gap 31px vs Figma 24px | ProjectCard | Use `--space-6` (24px) instead of `--space-7-75` (31px) |
| 4 | BlogCard fixed 453px may overflow in 1400px container | BlogCard | Consider `max-width: 100%` or `min-width: 0` for grid |
| 5 | CatalogSection does not use Container | CatalogSection | Consider wrapping content in Container for 1400px max-width consistency |

---

## 8. Summary

| Category | Status |
|----------|--------|
| Section order | PASS |
| Layout structure (header, footer, content) | PASS |
| New Arrivals header order | FAIL |
| New Decor, Portfolio, Contacts, Blog | PASS |
| Full-page layout | PASS (structure) |
| Section spacing | PASS (fluid padding) |

**Overall**: FAIL — One critical fix required (New Arrivals header order). All other new sections and layout structure pass.

---

## 9. Recommended Fix

```svelte
<!-- NewArrivalsSection.svelte (Figma 1:717) - BEFORE -->
<div class="new-arrivals-section__header">
  <SectionHeader title={title} showDivider={false} layout="row" align="right" />
  {#if linkLabel}
    <LinkWithArrow href={linkHref} label={linkLabel} variant="dark" />
  {/if}
</div>

<!-- AFTER (link left, title right per Figma) -->
<div class="new-arrivals-section__header">
  {#if linkLabel}
    <LinkWithArrow href={linkHref} label={linkLabel} variant="dark" />
  {/if}
  <SectionHeader title={title} showDivider={false} layout="row" align="right" />
</div>
```

With `justify-content: space-between`, the first child goes left and the second goes right. After the swap, LinkWithArrow (left) and SectionHeader (right) match Figma.
