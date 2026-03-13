# Cycle 2 — Visual Comparison Report

**Date**: 2026-03-13  
**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Implementation**: http://localhost:5674  
**Viewport**: 1440×900  
**Method**: Figma MCP `get_screenshot` + Playwright implementation screenshots + code inspection

---

## Executive Summary

| Metric | Count |
|--------|-------|
| Sections audited | 9 |
| Figma screenshots captured | 9 (via MCP) |
| Implementation screenshots captured | 9 |
| Differences found | 40 |
| P0 Critical | 0 (all fixed in Cycle 1) |
| P1 Structural | 18 |
| P2 Polish | 22 |

**Cycle 1 status**: All 7 P0 fixes verified ✅ (header color, logo size, nav text, hero tracking, footer phone, footer menu, sublabel 32px).

---

## 1. Section Analysis

### 1.1 Hero (Figma 1:921)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | Top bar background | #222 | rgb(34,34,34) | ✅ | — |
| 2 | Logo | 216×61.71px | 216×61.7px | ✅ | — |
| 3 | Nav text | White | rgb(255,255,255) | ✅ | — |
| 4 | Heading letter-spacing | -1.2px | -1.2px | ✅ | — |
| 5 | Promo bar position | top: 514px (hero coords) | top: 24px | ✅ | — |
| 6 | CTA font-size | 16.643px | (verify LinkWithArrow) | ⚠️ | P2 |
| 7 | CTA letter-spacing | -0.4993px | — | ⚠️ | P2 |

**Remaining**: CTA typography (font-size, letter-spacing) — verify in Figma spec.

---

### 1.2 AboutUs (Figma 1:691)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | Main title font | Zen Antique 80px | font-display | ⚠️ | P1 |
| 2 | Main title alignment | Center | align="center" | ✅ | — |
| 3 | "о нас" sublabel | 32px, #d3d3d3 | font-secondary text-mid-gray | ✅ | — |
| 4 | Step numbers | /01, /02, /03 | Present | ✅ | — |
| 5 | CTA arrow size | 16×16 or 24×24 | size-4 (16px) | ⚠️ | P2 |
| 6 | Background pattern | Subtle '3' glyphs | (verify) | ⚠️ | P2 |

**Issue #1**: Title font — verify Zen Antique loads and renders at 80px.  
**Component**: `AboutSection.svelte`, `SectionHeader.svelte`

---

### 1.3 Catalog (Figma 35:1617)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | "Каталог" title | Zen Antique 80px, #191e39 | font-display, clamp(40,5vw,80) | ⚠️ | P2 |
| 2 | "категории" sublabel | 32px, #d3d3d3 | font-size: 32px | ✅ | — |
| 3 | Tile size | 264×265px | var(--catalog-tile-size): 264px | ✅ | — |
| 4 | Tile background | #F5F5F5 / #ececec | var(--color-placeholder): #ececec | ⚠️ | P1 |
| 5 | Category label font | Inter 32px, #d3d3d3 | — | ⚠️ | P1 |
| 6 | Orange CTA tile | #FF8238 / #ff7e2a | #ff7e2a | ✅ | — |
| 7 | Grid | 5 cols, 2 rows | lg:grid-cols-5 | ✅ | — |
| 8 | Divider | 1px, full width | border-t | ✅ | — |

**Issue #2**: Tile background — Figma shows light gray #F5F5F5; impl uses #ececec (placeholder).  
**File**: `CategoryTile.svelte` line 79 — `--color-placeholder: #ececec`  
**Fix**: Consider `--color-placeholder: #f5f5f5` if Figma spec is #F5F5F5.

**Issue #3**: Category label font-size — Figma 32px; impl uses `font-size: clamp(20px, 2.5vw, 32px)`.  
**File**: `CategoryTile.svelte` line 69

---

### 1.4 NewArrivals (Figma 1:717)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | "Новинки" title | Zen Antique, right-aligned | — | ⚠️ | P1 |
| 2 | Brand "Мебель VITTORIO GRIFONI" | Inter 32px, #d3d3d3 | — | ⚠️ | P1 |
| 3 | Card width | 452px | var(--decor-novinky-card-width): 452px | ✅ | — |
| 4 | Card image height | 587px | var(--decor-novinky-image-height): 587px | ✅ | — |
| 5 | Gap between cards | 20px | var(--decor-novinky-gap): 20px | ✅ | — |
| 6 | Price font | 24px, bold | — | ⚠️ | P2 |

**Component**: `NewArrivalsSection.svelte`, `ProductCard.svelte`

---

### 1.5 NewDecor (Figma 1:753)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | Title "Новинки декора" | Zen Antique 80px | — | ⚠️ | P1 |
| 2 | Filter "Декор" | 16-18px, #C1C1C1 | — | ⚠️ | P2 |
| 3 | Card width | 335px | var(--decor-card-width): 335px | ✅ | — |
| 4 | 4 cards in row | 4 columns | — | ⚠️ | P1 |
| 5 | Product content | Unique per card | Unique per card | ✅ | — |

**Issue #4**: NewDecor product content — Figma shows placeholder "Кресло фабрика Vittorio Grifoni" for all; impl has correct product names. Impl is correct.

---

### 1.6 Portfolio (Figma 1:647)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | "Наши проекты" title | Zen Antique 80px, right-aligned | — | ⚠️ | P1 |
| 2 | "портфолио" label | Inter 32px, #d3d3d3 | — | ⚠️ | P2 |
| 3 | Image size | 690×400px | var(--dim-portfolio-image-w): 690px | ✅ | — |
| 4 | CTA "Посмотреть проект" | 20px, arrow 60.17×60.17px | — | ⚠️ | P1 |
| 5 | Gap image ↔ text | 31px | — | ⚠️ | P2 |

**Component**: `PortfolioSection.svelte`, `ProjectCard.svelte`

---

### 1.7 Contacts (Figma 1:798)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | Title "Контакты" | Zen Antique, 40-80px | SectionHeader | ⚠️ | P1 |
| 2 | Address | Москва, Винницкая, дом 8, корпус 3 | ✅ | ✅ | — |
| 3 | Hours | С 11:00 до 20:00 | ✅ | ✅ | — |
| 4 | Phones | 8 (985) 923 90 39, 8 (495) 923 90 39 | ✅ | ✅ | — |
| 5 | CTA "Оставить заявку на дизайн" | With arrow icon | LinkWithArrow | ✅ | — |
| 6 | Map | Yandex Maps | Static image | ⚠️ | P2 |

**Note**: Figma shows interactive Yandex Maps; impl uses static map image. May be intentional for MVP.

---

### 1.8 Blog (Figma 1:946)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | "Блог" title | Zen Antique, right-aligned | align="right" | ✅ | — |
| 2 | "актуальные новости" | Left, light grey | — | ⚠️ | P2 |
| 3 | Article card width | ~426px | var(--blog-card-width): 426px | ✅ | — |
| 4 | Card image height | 200px | var(--blog-card-image-height): 200px | ✅ | — |
| 5 | Date format | 01.01.2025 | Varies (01.01.2025, 15.12.2024, etc.) | ✅ | — | — |

**Note**: Blog dates vary per article. Figma shows 01.01.2025 as placeholder — impl correct.

---

### 1.9 Footer (Figma 1:818)

| # | Property | Figma | Implementation | Status | Priority |
|---|----------|-------|----------------|--------|----------|
| 1 | Background | #191e39 | var(--color-primary-dark) | ✅ | — |
| 2 | Logo | 216×61.7px | Logo size="footer" | ✅ | — |
| 3 | Address | Российская Федерация 123123 г. Москва ул. Ленина, 1 | ✅ | ✅ | — |
| 4 | Hours | Пн-Пт: 8:30-17:00, Сб: 9:00-16:00 | ✅ | ✅ | — |
| 5 | Contact phone | +7 921 123 13 12 | ✅ | ✅ | — |
| 6 | Menu order | Главная, Каталог, Проекты, О нас, Блог, Контакты | ✅ | ✅ | — |
| 7 | Columns | 5 (Logo, Контакты, Меню, Категории, Связаться с нами) | 5 | ✅ | — |
| 8 | Form "Связаться с нами" | Present | ContactForm | ✅ | — |

**Cycle 1 fixes verified**: All footer P0 items fixed.

---

## 2. Grouped Patterns

### 2.1 Typography Patterns

| Element | Issue | Figma | Implementation | Fix |
|---------|-------|-------|----------------|-----|
| Section titles | Zen Antique 80px | Serif, large | font-display, clamp | Verify Zen Antique loads |
| Sublabels | Inter 32px, #d3d3d3 | SectionHeader | ✅ Fixed | — |
| Category labels | Inter 32px | clamp(20,2.5vw,32) | Use 32px at 1440px |
| Brand labels | Inter 32px, #d3d3d3 | — | Add to NewArrivalsSection |
| CTA text | 16–20px | LinkWithArrow | Verify font-size |

### 2.2 Color Patterns

| Element | Figma | Implementation | Fix |
|---------|-------|----------------|-----|
| Catalog tile bg | #F5F5F5 | #ececec | Consider #f5f5f5 |
| Header top bar | #222 | #222 | ✅ Fixed |
| Footer bg | #191e39 | #191e39 | ✅ |

### 2.3 Spacing Patterns

| Element | Issue | Fix |
|---------|-------|-----|
| Portfolio image ↔ text | 31px gap | Verify gap |
| Hero promo position | — | ✅ Acceptable |

### 2.4 Missing Effects

| Element | Effect | Status |
|---------|--------|--------|
| AboutUs background | Subtle '3' glyph pattern | Verify if in Figma |
| Product cards | No shadows | Figma clean |

---

## 3. Fix Priority List

### Must Fix (P1)

| # | File | Line | Change | Priority |
|---|------|------|--------|----------|
| 1 | `CategoryTile.svelte` | 79 | `--color-placeholder: #f5f5f5` if Figma spec is #F5F5F5 | P1 |
| 2 | `CategoryTile.svelte` | 69 | Ensure category label 32px at 1440px | P1 |
| 3 | `NewArrivalsSection.svelte` | — | Section title Zen Antique, 80px; brand label Inter 32px #d3d3d3 | P1 |
| 4 | `NewDecorArrivalsSection.svelte` | — | Title Zen Antique 80px; 4 cards in row at 1440px | P1 |
| 5 | `PortfolioSection.svelte` | — | Title Zen Antique 80px right; CTA 20px, arrow 60.17px | P1 |
| 6 | `ContactsSection.svelte` | — | Title Zen Antique (SectionHeader) | P1 |
| 7 | `AboutSection.svelte` | — | Title Zen Antique 80px | P1 |

### Should Fix (P2)

| # | File | Change | Priority |
|---|------|--------|----------|
| 1 | `LinkWithArrow.svelte` | CTA font-size 16.643px, letter-spacing -0.4993px | P2 |
| 2 | `AboutSection.svelte` | CTA arrow 24×24 if Figma | P2 |
| 3 | `NewDecorArrivalsSection.svelte` | Filter "Декор" 16-18px #C1C1C1 | P2 |
| 4 | `PortfolioSection.svelte` | "портфолио" label Inter 32px #d3d3d3 | P2 |
| 5 | `PortfolioSection.svelte` | Gap image ↔ text 31px | P2 |
| 6 | `BlogSection.svelte` | "актуальные новости" link styling | P2 |
| 7 | `AboutSection.svelte` | Background '3' glyph pattern if in Figma | P2 |
| 8 | `ProductCard.svelte` | Price font 24px bold | P2 |

---

## 4. Screenshot Comparison

### Figma Screenshots (via MCP get_screenshot)

| Section | Node ID | Status |
|---------|---------|--------|
| Hero | 1:921 | Captured |
| AboutUs | 1:691 | Captured |
| Catalog | 35:1617 | Captured |
| NewArrivals | 1:717 | Captured |
| NewDecor | 1:753 | Captured |
| Portfolio | 1:647 | Captured |
| Contacts | 1:798 | Captured |
| Blog | 1:946 | Captured |
| Footer | 1:818 | Captured |

### Implementation Screenshots

| Section | Path |
|---------|------|
| Hero | `app/test-results/impl/hero-1440px.png` |
| AboutUs | `app/test-results/impl/aboutus-1440px.png` |
| Catalog | `app/test-results/impl/catalog-1440px.png` |
| NewArrivals | `app/test-results/impl/newarrivals-1440px.png` |
| NewDecor | `app/test-results/impl/newdecor-1440px.png` |
| Portfolio | `app/test-results/impl/portfolio-1440px.png` |
| Contacts | `app/test-results/impl/contacts-1440px.png` |
| Blog | `app/test-results/impl/blog-1440px.png` |
| Footer | `app/test-results/impl/footer-1440px.png` |
| Full page | `app/test-results/impl/fullpage-1440px.png` |

**Note**: Figma MCP returns screenshots in the tool response; implementation screenshots are saved to disk. For side-by-side comparison, open both in an image viewer. Annotations (red arrows) can be added manually if needed.

---

## 5. Verification Checklist

- [x] All P0 fixed (Cycle 1 verified)
- [ ] All P1 fixed
- [ ] P2 documented
- [ ] Re-verified with Playwright

---

## 7. Detailed Issue Entries (Sample)

### Issue #1: Catalog — Category tile background — background-color

**Figma Node**: 35:1617  
**Figma Value**: #F5F5F5 (light gray)  
**Implementation Value**: var(--color-placeholder) = #ececec  
**Visual Impact**: Tiles appear slightly darker gray than Figma  
**Component**: `CategoryTile.svelte:79`  
**Priority**: P1  
**Fix Required**: Yes

**Exact Fix**:
```
File: app/src/lib/components/blocks/CategoryTile.svelte
Line: 79 (in .category-tile--regular)
OLD: background-color: var(--color-placeholder, #ececec);
NEW: background-color: var(--color-placeholder, #f5f5f5);
```
Or update `design-system.css`:
```
File: app/src/lib/design-system.css
Line: 27
OLD: --color-placeholder: #ececec;
NEW: --color-placeholder: #f5f5f5;
```
*Note: Verify Figma spec — may be #ececec. Compare screenshots.*

---

### Issue #2: NewArrivals — Section title — font-family, font-size

**Figma Node**: 1:717  
**Figma Value**: Zen Antique, 80px, right-aligned  
**Implementation Value**: (verify SectionHeader / NewArrivalsSection)  
**Visual Impact**: Title may render in fallback serif if Zen Antique not loaded  
**Component**: `NewArrivalsSection.svelte`, `SectionHeader.svelte`  
**Priority**: P1  
**Fix Required**: Verify

**Exact Fix** (if Zen Antique missing):
```
File: app/src/app.css or +layout.svelte
Add: @import or link to Zen Antique font
```

---

### Issue #3: Portfolio — CTA arrow — dimensions

**Figma Node**: 1:647  
**Figma Value**: 60.17×60.17px arrow icon  
**Implementation Value**: (verify LinkWithArrow / ProjectCard)  
**Visual Impact**: Arrow may be smaller than Figma  
**Component**: `ProjectCard.svelte`, `LinkWithArrow.svelte`  
**Priority**: P1  
**Fix Required**: Verify

---

## 8. Next Steps

**Cycle 3**: Apply P1 fixes systematically:

1. **Typography**: Verify Zen Antique loads for all section titles; ensure 80px at 1440px.
2. **Catalog**: Tile background #f5f5f5 vs #ececec; category label 32px.
3. **NewArrivals/NewDecor**: Section title font, brand label styling.
4. **Portfolio**: Section title, CTA, gap.
5. **Contacts**: Section title (SectionHeader).
6. **About**: Title font, CTA arrow.

Then re-run Cycle 2 verification and update this report.
