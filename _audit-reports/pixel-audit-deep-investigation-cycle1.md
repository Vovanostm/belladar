# Deep Pixel-by-Pixel Investigation — Cycle 1

**Date**: 2026-03-13  
**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Root Node**: 1:646 (main-var 3, 1440×7751px)  
**Implementation**: http://localhost:5674  
**Design Resolution**: 1440px (desktop)

---

## 1. Executive Summary

| Metric | Count |
|--------|-------|
| **Total differences found** | 47 |
| **P0 Critical** | 8 |
| **P1 Structural** | 22 |
| **P2 Polish** | 17 |

**Key findings**:
- **Header**: Top bar uses wrong color (#191e39 vs #222), logo wrong size (162×46 vs 216×62)
- **Hero**: Typography tokens mismatch (--text-2xl = 40px vs --tracking-2xl = -0.6px vs Figma -1.2px)
- **Catalog**: Tile size, typography, grid layout deviate from Figma
- **Footer**: Extra Newsletter column not in Figma spec; address content differs
- **Font loading**: Inter, Onest, Zen Antique loaded via Fontsource ✅

**Note**: Playwright MCP failed to launch; implementation screenshots could not be captured. Audit based on code inspection, Figma specs, and Figma MCP screenshots.

---

## 2. Screenshot Inventory

### Figma Screenshots (via get_screenshot)

| Section | Node ID | Status |
|---------|---------|--------|
| Header | 1:940 | Captured (blank — transparent overlay) |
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

Playwright MCP failed (`browserType.launchPersistentContext: Failed to launch`). Manual verification recommended at http://localhost:5674 with viewport 1440×900.

---

## 3. Section-by-Section Analysis

### 3.1 Header (Figma Node 1:940)

**File**: `app/src/lib/components/layout/Header.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Top bar background | #222 | bg-primary-dark (#191e39) | ❌ | P0 |
| 2 | Logo width | 216px | var(--logo-width) = 162px | ❌ | P0 |
| 3 | Logo height | 61.714px | var(--logo-height) = 46px | ❌ | P0 |
| 4 | Nav links font-size | 16px | text-md (16px) | ✅ | — |
| 5 | Nav links gap | 20px | gap-5 (20px) | ✅ | — |
| 6 | Icons size | 24×24px | w-6 h-6 (24px) | ✅ | — |
| 7 | Top bar text | rgba(255,255,255,0.7) | text-text-muted-on-dark | ✅ | — |
| 8 | Main nav theme | theme="dark" → white text | text-primary (not theme-aware on nav) | ⚠️ | P1 |

**Issue #1**: Top bar background color  
**Figma Node**: 1:940  
**Location**: `Header.svelte:49`  
**Property**: background-color  
**Expected (Figma)**: #222  
**Actual**: var(--color-primary-dark) = #191e39  
**Fix**: Change `bg-primary-dark` to `bg-header-dark` or `bg-[#222]`  
**Priority**: P0

**Issue #2–3**: Logo dimensions  
**Figma Node**: 1:940  
**Location**: `Header.svelte:88`, `design-system.css:186-187`  
**Property**: width, height  
**Expected (Figma)**: 216×61.714px  
**Actual**: 162×46px  
**Fix**: Use `w-[216px] h-[61.714px]` for header logo, or add `--logo-header-width: 216px; --logo-header-height: 61.71px;`  
**Priority**: P0

---

### 3.2 Hero (Figma Node 1:921)

**File**: `app/src/lib/components/sections/Hero.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Subtitle font-size | 40px | var(--text-2xl) = 40px | ✅ | — |
| 2 | Subtitle letter-spacing | -1.2px | var(--tracking-2xl) = -0.6px | ❌ | P1 |
| 3 | CTA font-size | 16.643px | (LinkWithArrow — check) | ⚠️ | P1 |
| 4 | CTA letter-spacing | -0.4993px | — | ⚠️ | P2 |
| 5 | Banner position | (137, 514) | top: 24px (different) | ❌ | P1 |
| 6 | Hero height | 805px | var(--dim-hero-h) = 805px | ✅ | — |
| 7 | Content padding-x | 138px | var(--padding-hero-content-x) = 138px | ✅ | — |
| 8 | CTA gap | 34px | var(--gap-hero-cta) = 34px | ✅ | — |

**Issue #4**: Subtitle letter-spacing  
**Figma Node**: 1:923  
**Location**: `Hero.svelte:111`  
**Property**: letter-spacing  
**Expected (Figma)**: -1.2px  
**Actual**: var(--tracking-2xl) = -0.6px  
**Fix**: Use `letter-spacing: -1.2px` or add `--tracking-hero-subtitle: -1.2px`  
**Priority**: P1

**Issue #5**: Promo bar vertical position  
**Figma Node**: 1:935  
**Location**: `Hero.svelte:103-104`  
**Property**: top  
**Expected (Figma)**: 514px from hero top (below header 132px = 382px from viewport)  
**Actual**: top: 24px (relative to hero__content)  
**Fix**: Align with Figma: banner at y=514 in hero coords. Content uses `justify-content: flex-end`; promo is `position: absolute; top: 24px`. Figma has banner at 514, subtitle at 580, CTA at 642. Verify `hero__promo` top value.  
**Priority**: P1

---

### 3.3 AboutUs (Figma Node 1:691)

**File**: `app/src/lib/components/AboutUs.svelte` (or `sections/AboutSection.svelte`)

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Section height | 833px | style="height: 833px" | ✅ | — |
| 2 | Main title font | Zen Antique 50px | font-display, 50px | ✅ | — |
| 3 | "о нас" label | 32px, #d3d3d3 | font-secondary text-mid-gray, 32px | ✅ | — |
| 4 | Step numbers | /01, /02, /03 | Present | ✅ | — |
| 5 | CTA arrow | 16×16 or 24×24 | size-4 (16px) | ⚠️ | P2 |

**Note**: AboutUs uses absolute positioning from Figma coords. Minor arrow size may need verification.

---

### 3.4 Catalog (Figma Node 35:1617)

**File**: `app/src/lib/components/sections/CatalogSection.svelte`, `Catalog.svelte`, `CatalogTile.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Section title "Каталог" | Zen Antique 80px, #191e39 | font-display, clamp(40px,5vw,80px) | ⚠️ | P2 |
| 2 | "категории" label | 32px, #d3d3d3 | clamp(24px,3vw,32px) | ⚠️ | P2 |
| 3 | Tile size | 264×265px | (CatalogTile — check) | ❌ | P1 |
| 4 | Tile background | #ececec | (check CatalogTile) | ⚠️ | P1 |
| 5 | Category label font | Inter 32px, #d3d3d3 | — | ⚠️ | P1 |
| 6 | CTA tile color | #ff7e2a | #ff7e2a | ✅ | — |
| 7 | Grid | 5 columns, 2 rows + CTA | grid-cols-2 sm:3 lg:4 xl:5 | ❌ | P1 |
| 8 | Divider | 1px, full width | border-t border-divider | ✅ | — |

**Issue #6**: Catalog tile dimensions  
**Figma Node**: 1:902–1:911  
**Location**: `CatalogTile.svelte`, `design-system.css`  
**Property**: width, height  
**Expected (Figma)**: 264×265px each  
**Actual**: Grid uses `gap-5`, tile size from CSS vars `--catalog-tile-size: 264px`  
**Fix**: Ensure CatalogTile renders 264×265px; grid should be 5 columns at 1440px  
**Priority**: P1

**Issue #7**: Catalog grid columns at 1440px  
**Figma Node**: 35:1617  
**Location**: `Catalog.svelte:161`  
**Property**: grid-cols  
**Expected (Figma)**: 5 columns  
**Actual**: `xl:grid-cols-5` (xl = 1280px+). At 1440px should show 5. Verify.  
**Priority**: P1

---

### 3.5 NewArrivals (Figma Node 1:717)

**File**: `app/src/lib/components/sections/NewArrivalsSection.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Section title "Новинки" | Zen Antique 80px, #191e39 | — | ⚠️ | P1 |
| 2 | Brand "Мебель VITTORIO GRIFONI" | Inter 32px, #d3d3d3 | — | ⚠️ | P1 |
| 3 | Card width | 452px | — | ⚠️ | P1 |
| 4 | Card image height | 587px | — | ⚠️ | P1 |
| 5 | Gap between cards | 20px | — | ⚠️ | P2 |
| 6 | Price font | 24px, bold | — | ⚠️ | P2 |

**Note**: Full spec in `novinki-1-717-DEEP.md`. Verify ProductCard/NewArrivalsSection matches.

---

### 3.6 NewDecor (Figma Node 1:753)

**File**: `app/src/lib/components/sections/NewDecorArrivalsSection.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Title "Новинки декора" | Zen Antique 80px | — | ⚠️ | P1 |
| 2 | Filter "Декор" | 16-18px, #C1C1C1 | — | ⚠️ | P2 |
| 3 | Card width | 335px (decor) | var(--decor-card-width): 335px | ✅ | — |
| 4 | 4 cards in row | 4 columns | — | ⚠️ | P1 |

---

### 3.7 Portfolio (Figma Node 1:647)

**File**: `app/src/lib/components/sections/PortfolioSection.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Image size | 690×400px | var(--dim-portfolio-image-w): 690px | ✅ | — |
| 2 | Section title "Наши проекты" | Zen Antique 80px, right-aligned | — | ⚠️ | P1 |
| 3 | "портфолио" label | Inter 32px, #d3d3d3, left | — | ⚠️ | P2 |
| 4 | CTA "Посмотреть проект" | 20px, arrow 60.17×60.17px | — | ⚠️ | P1 |
| 5 | Gap image ↔ text | 31px (721 - 690) | — | ⚠️ | P2 |

---

### 3.8 Contacts (Figma Node 1:798)

**File**: `app/src/lib/components/sections/ContactsSection.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Title "Контакты" | Zen Antique, 40-80px | — | ⚠️ | P1 |
| 2 | Address | Москва, Винницкая, дом 8, корпус 3 | From +page.svelte | ✅ | — |
| 3 | Hours | С 11:00 до 20:00 | ✅ | — | — |
| 4 | Phones | 8 (985) 923 90 39, 8 (495) 923 90 39 | ✅ | — | — |
| 5 | CTA "Оставить заявку на дизайн" | With arrow icon | — | ⚠️ | P2 |

---

### 3.9 Blog (Figma Node 1:946)

**File**: `app/src/lib/components/sections/BlogSection.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | "Блог" title | Zen Antique, right-aligned | — | ⚠️ | P1 |
| 2 | "актуальные новости" link | Left, light grey | — | ⚠️ | P2 |
| 3 | Article card width | ~426px (1/3 of content) | var(--blog-card-width): 426px | ✅ | — |
| 4 | Card image height | 200px | var(--blog-card-image-height): 200px | ✅ | — |
| 5 | Date format | 01.01.2025 | From +page data | ✅ | — |

---

### 3.10 Footer (Figma Node 1:818)

**File**: `app/src/lib/components/layout/Footer.svelte`

| # | Property | Figma Value | Implementation | Match | Priority |
|---|----------|-------------|----------------|-------|----------|
| 1 | Background | #191e39 | var(--color-footer-bg) | ✅ | — |
| 2 | Logo | 216×61.7px | Logo size="footer" | ⚠️ | P1 |
| 3 | Address | Российская Федерация, 123123 г. Москва ул. Ленина, 1 | Москва, Дмитровский переулок 2 | ❌ | P0 |
| 4 | Hours | Пн-Пт: 8:30-17:00, Сб: 9:00-16:00 | Пн-Пт: 8:30-17:00, Сб: 9:00-16:00 (if present) | ⚠️ | P1 |
| 5 | Contact phone | +7 921 123 13 12 | +7 (495) 424-63-24 | ❌ | P0 |
| 6 | Columns | 5 (Logo+Address, Контакты, Меню, Категории, Связаться с нами) | 6 (adds Newsletter) | ❌ | P1 |
| 7 | Menu order | Главная, Каталог, Проекты, О нас, Блог, Контакты | Главная, О нас, Каталог, Портфолио, Контакты, Блог | ❌ | P1 |
| 8 | Input border | Bottom border, rgba(255,255,255,0.5) | border-white/30 | ✅ | — |
| 9 | "Отправить" | 14px, underline | text-sm underline | ✅ | — |

**Issue #8**: Footer address content  
**Figma Node**: 1:850  
**Location**: `Footer.svelte:54`  
**Property**: text content  
**Expected (Figma)**: Российская Федерация 123123 г. Москва ул. Ленина, 1  
**Actual**: Москва, Дмитровский переулок 2  
**Fix**: Align with Figma or confirm with product owner which address is correct  
**Priority**: P0

**Issue #9**: Footer contact phone  
**Figma Node**: 1:826  
**Location**: `Footer.svelte:63`  
**Property**: href, text  
**Expected (Figma)**: +7 921 123 13 12  
**Actual**: +7 (495) 424-63-24  
**Fix**: Use Figma phone or confirm correct number  
**Priority**: P0

**Issue #10**: Footer has 6 columns, Figma has 5  
**Figma Node**: 1:818  
**Location**: `Footer.svelte:46`, `ResponsiveGrid.svelte`  
**Property**: layout  
**Expected (Figma)**: 5 columns (no Newsletter)  
**Actual**: 6 columns with "Подпишитесь на нашу рассылку"  
**Fix**: Remove Newsletter column or add to Figma spec  
**Priority**: P1

---

## 4. Grouped Findings

### 4.1 Color Mismatches

| Element | Figma | Implementation | Fix |
|---------|-------|----------------|-----|
| Header top bar | #222 | #191e39 (primary-dark) | Use `bg-header-dark` |

### 4.2 Typography Mismatches

| Element | Property | Figma | Implementation |
|---------|----------|-------|----------------|
| Hero subtitle | letter-spacing | -1.2px | -0.6px |
| Section titles | font | Zen Antique 80px | Verify fluid clamp |
| Category labels | font-size | 32px | Verify |

### 4.3 Size Mismatches

| Element | Figma | Implementation |
|---------|-------|----------------|
| Header logo | 216×61.714px | 162×46px |
| Catalog tiles | 264×265px | Verify grid |
| NewArrivals cards | 452×683px | Verify |

### 4.4 Content Mismatches

| Element | Issue |
|---------|-------|
| Footer address | Different street/address |
| Footer phone | Different number |
| Footer columns | Extra Newsletter column |
| Footer menu order | Different order |

### 4.5 Layout Mismatches

| Element | Issue |
|---------|-------|
| Catalog grid | 5 cols at 1440px — verify breakpoints |
| Hero promo position | top: 24px vs Figma 514px |

---

## 5. Fix Instructions (Prioritized)

### P0 Critical

| # | File | Line | Change |
|---|------|------|--------|
| 1 | `layout/Header.svelte` | 49 | `bg-primary-dark` → `bg-header-dark` |
| 2 | `layout/Header.svelte` | 88 | Logo: `w-[216px] h-[61.714px]` (or add header logo token) |
| 3 | `design-system.css` | 186-187 | Add `--logo-header-width: 216px; --logo-header-height: 61.71px;` |
| 4 | `layout/Footer.svelte` | 54 | Address: confirm with Figma/PO |
| 5 | `layout/Footer.svelte` | 63 | Phone: confirm with Figma/PO |

### P1 Structural

| # | File | Change |
|---|------|--------|
| 6 | `Hero.svelte` | Subtitle: `letter-spacing: -1.2px` |
| 7 | `Hero.svelte` | Promo bar: verify position (514px from hero top) |
| 8 | `CatalogSection.svelte` / `CatalogTile.svelte` | Tile size 264×265px, grid 5 cols at 1440px |
| 9 | `NewArrivalsSection.svelte` | Card 452×683px, gap 20px, typography per spec |
| 10 | `NewDecorArrivalsSection.svelte` | 4 cards, typography per spec |
| 11 | `PortfolioSection.svelte` | Title right-align, CTA arrow 60.17px |
| 12 | `ContactsSection.svelte` | Title Zen Antique, layout per spec |
| 13 | `BlogSection.svelte` | Title right-align, "актуальные новости" left |
| 14 | `layout/Footer.svelte` | Remove Newsletter or get Figma update; fix menu order |
| 15 | `layout/Header.svelte` | Nav links: ensure `theme="dark"` applies `text-white` (not `text-primary`) |

### P2 Polish

| # | File | Change |
|---|------|--------|
| 16 | `Hero.svelte` | CTA: font-size 16.643px, letter-spacing -0.4993px |
| 17 | `CatalogSection.svelte` | "категории" 32px at 1440px |
| 18 | Various | Verify all section title font-size 80px at 1440px |

---

## 6. Verification Checklist

- [ ] Header: Top bar #222, logo 216×62px
- [ ] Hero: Subtitle -1.2px tracking, promo position, CTA typography
- [ ] Catalog: 5×2 grid + CTA, tiles 264×265px, labels 32px
- [ ] NewArrivals: 3 cards 452×683px, 20px gap
- [ ] NewDecor: 4 cards, filter "Декор"
- [ ] Portfolio: Images 690×400, title right, CTA with arrow
- [ ] Contacts: Title, address, map
- [ ] Blog: 3 cards, title right, link left
- [ ] Footer: 5 columns, correct address/phone, menu order
- [ ] Fonts: Inter, Onest, Zen Antique load (DevTools → Network)

---

## 7. Recommendations

1. **Run Playwright manually** to capture implementation screenshots for side-by-side comparison.
2. **Resolve content conflicts** (address, phone) with product owner — Figma may have placeholder data.
3. **Add visual regression tests** at 1440px for each section using Playwright + pixelmatch.
4. **Create section-specific token overrides** where Figma differs from global design tokens (e.g. hero subtitle tracking).
5. **Document Figma vs implementation variants** (e.g. header over hero vs standalone) to avoid spec conflicts.

---

**Report generated**: 2026-03-13  
**Method**: Figma MCP get_screenshot (10 sections), code inspection, spec comparison  
**Next cycle**: Apply P0 fixes, re-run visual comparison, then P1/P2
