# Critical Pixel-by-Pixel Audit — March 2026

**Context**: User reports visible design differences despite previous 97% completion claim.  
**Mission**: Find EVERY visual difference between Figma and implementation.  
**Figma**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247  
**Implementation**: http://localhost:5674 (viewport 1440px)

---

## Executive Summary

| Severity | Count | Status |
|----------|-------|--------|
| **P0** (Critical visual mismatch) | 2 | Must fix |
| **P1** (Noticeable difference) | 4 | Should fix |
| **P2** (Minor polish) | 3 | Nice to fix |

**Overall verdict**: **FAIL** — 9 discrepancies identified. Zero tolerance: 1px difference is FAIL.

---

## Section-by-Section Comparison

### 1. Hero (Figma 1:921)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Height | 805px | 805px (--dim-hero-h) | ✅ |
| Background overlay | rgba(0,0,0,0.2) | var(--color-overlay) | ✅ |
| Subtitle font | Inter 40px, -1.2px | var(--text-2xl), -1.2px | ✅ |
| Subtitle position | (137, 580) | padding-left 138px, flex-end | ✅ |
| CTA gap | 34px | --gap-hero-cta: 34px | ✅ |
| CTA font | Onest 16.643px, -0.4993px | LinkWithArrow | ✅ |
| **Promo bar position** | **(137, 514)** — 514px from top | **top: 24px** | ❌ **P0** |
| Promo text | "на первую покупку!" | Page passes correct; Hero default wrong | ⚠️ |
| Promo bar size | 497×44px | Not explicitly set | ⚠️ |
| Promo bar border | 1px rgba(255,255,255,0.2) | PromoBar uses --color-border | ⚠️ |

**P0 — Promo bar position (CRITICAL)**  
- **Figma**: Banner at y=514px from top of Frame 1044 (805px tall). Banner sits in lower 2/3 of hero.  
- **Implementation**: `hero__promo { top: 24px }` — banner at top of hero.  
- **Fix**: Change `top: 24px` to `top: 514px` in `Hero.svelte` (or use absolute positioning matching Figma coordinates).

**Fix instruction**:
```css
/* Hero.svelte - .hero__promo */
top: 514px;  /* was: 24px — Figma node 1:935 y position */
left: var(--padding-hero-content-x);
```

---

### 2. AboutUs (Figma 1:691 / 1:945)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Белледар — студия мебели, декора и дизайна." | SectionHeader title | ✅ |
| Title font | Zen Antique 50px | titleSize="medium" | ✅ |
| Sublabel | "о нас" 32px #d3d3d3 | SectionHeader label | ✅ |
| Alignment | Centered | align="center" | ✅ |
| **Step 1 title** | **"Знакомство и вдохновение"** | **"Знакомство"** | ❌ **P1** |
| **Step 2 title** | **"Проект и подбор"** | **"Проект"** | ❌ **P1** |
| **Step 3 title** | **"Реализация и забота"** | **"Реализация"** | ❌ **P1** |
| Images | 453×496, 453×248 | aspect-ratio match | ✅ |
| CTA | "Узнать подробнее о студии" | LinkWithArrow | ✅ |

**P1 — Step block titles truncated**  
- **Figma** (nodes 1:697, 1:702, 1:707): Full titles with "и вдохновение", "и подбор", "и забота".  
- **Implementation**: Shortened to single words.  
- **Fix**: Update `AboutSection.svelte` steps array:

```typescript
const steps = [
  { step: '/01', title: 'Знакомство и вдохновение', body: '...' },
  { step: '/02', title: 'Проект и подбор', body: '...' },
  { step: '/03', title: 'Реализация и забота', body: '...' }
];
```

---

### 3. Catalog (Figma 35:1617)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Каталог" 80px | SectionHeader | ✅ |
| Sublabel | "категории" 32px #d3d3d3 | SectionHeader | ✅ |
| Grid | 5×2, 264×265 tiles, 20px gap | ResponsiveGrid, CategoryTile | ✅ |
| Tile labels | Inter 32px #d3d3d3 | --text-xl, --color-mid-gray | ✅ |
| Orange CTA tile | #ff7e2a, "Каталог" | isAllCategories, label="Каталог" | ✅ |
| Image blend | multiply, opacity 0.8 | mix-blend-mode, opacity 0.8 | ✅ |
| Category order | Тумбы, Столы, Диваны, Шкафы, Стулья \| Кресла... | +page.svelte order | ✅ |

**P2 — Catalog default order**  
- CatalogSection DEFAULT_CATEGORIES has different order than +page.svelte. Page overrides with correct order. Acceptable.

---

### 4. NewArrivals (Figma 1:717)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Новинки" 80px, right | SectionHeader align="right" | ✅ |
| Brand link | "Мебель VITTORIO GRIFONI" 32px #d3d3d3 | LinkWithArrow variant="brand" | ✅ |
| Product cards | 3 columns, 452×683 | ResponsiveGrid products-3 | ✅ |
| Divider | 1px below header | section__divider | ✅ |

**Status**: ✅ PASS

---

### 5. NewDecor (Figma 1:753)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Новинки декора" left | SectionHeader align="left" | ✅ |
| Brand link | "Декор" 32px #d3d3d3, right | LinkWithArrow variant="brand" | ✅ |
| Product cards | 4 columns, 335×527 | ResponsiveGrid, variant="small" | ✅ |

**Status**: ✅ PASS

---

### 6. Portfolio (Figma 1:647 / 1:1038)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Наши проекты" | SectionHeader | ✅ |
| Sublabel | "портфолио" | SectionHeader | ✅ |
| Layout | row-reverse (sublabel left, title right) | layout="row-reverse" | ✅ |
| Image size | 690×400 | --dim-portfolio-image-w/h | ✅ |
| CTA | "Посмотреть проект" 20px | ProjectCard ctaLabel | ✅ |

**P2 — Portfolio CTA font-weight**  
- Figma may specify font-weight 600/700; implementation uses 400. Minor visual difference.

---

### 7. Contacts (Figma 1:798 / 1:1161)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Контакты" 80px | SectionHeader | ✅ |
| Company | "BELLEDAR" 32px #d3d3d3 | contacts-section__company | ✅ |
| Address | "Москва, Винницкая, дом 8, корпус 3" | contactInfo.address | ✅ |
| Hours | "С 11:00 до 20:00" | contactInfo.hours | ✅ |
| Phones | 8 (985) 923 90 39, 8 (495) 923 90 39 | contactInfo.phones | ✅ |
| Map | 573×333 | width/height on img | ✅ |
| CTA | "Оставить заявку на дизайн" | ctaLabel | ✅ |

**Status**: ✅ PASS

---

### 8. Blog (Figma 1:946 / 1:1259)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Title | "Блог" 80px, right (x:1214) | SectionHeader align="right" | ✅ |
| Link | "актуальные новости" 32px | LinkWithArrow | ✅ |
| Cards | 3 columns, 453×287 | BlogCard, grid | ✅ |
| Blog title color | #1b203d (blog.json 1:967) | --color-primary-dark #191e39 | ⚠️ P2 |

**P2 — Blog title color**  
- Figma node 1:967: color #1b203d. Design system: #191e39. Slight difference (#1b203d vs #191e39).

---

### 9. Footer (Figma 1:818)

| Property | Figma Value | CSS/Implementation | Match |
|----------|-------------|---------------------|-------|
| Background | #191e39 | --color-primary-dark | ✅ |
| Logo | 216×61.71px | Logo size="footer" | ✅ |
| Columns | Контакты, Меню, Категории | FooterColumn | ✅ |
| Contact links | +7 921 123 13 12, mail@mail.ru | contactsLinks | ✅ |
| Address | "Российская Федерация 123123 г. Москва ул. Ленина, 1" | footer__address | ✅ |
| Copyright | "Белледар © 2025" + disclaimer | footer__copyright | ✅ |

**Status**: ✅ PASS

---

## All Differences — Priority Order

| # | Section | Element | Expected (Figma) | Actual | Severity |
|---|---------|---------|------------------|--------|----------|
| 1 | Hero | Promo bar position | y=514px from top | top: 24px | **P0** |
| 2 | Hero | Promo default text | "на первую покупку!" | "на первый заказ" (Hero.svelte default) | **P0** |
| 3 | AboutUs | Step 1 title | "Знакомство и вдохновение" | "Знакомство" | **P1** |
| 4 | AboutUs | Step 2 title | "Проект и подбор" | "Проект" | **P1** |
| 5 | AboutUs | Step 3 title | "Реализация и забота" | "Реализация" | **P1** |
| 6 | Hero | Promo bar dimensions | 497×44px, 21px padding | Not explicitly set | **P2** |
| 7 | Hero | Promo bar border | 1px rgba(255,255,255,0.2) | PromoBar --color-border | **P2** |
| 8 | Portfolio | CTA font-weight | 600/700? | 400 | **P2** |
| 9 | Blog | Title color | #1b203d | #191e39 | **P2** |

---

## Fix Instructions (Priority Order)

### P0 — Critical (Must Fix)

**1. Hero promo bar position**
- File: `app/src/lib/components/sections/Hero.svelte`
- Change: `.hero__promo { top: 24px; }` → `top: 514px;`
- Reason: Figma node 1:935 is at (137, 514). Banner must sit in lower 2/3 of hero, not at top.

**2. Hero promo default text**
- File: `app/src/lib/components/sections/Hero.svelte`
- Change: `promoMessage = '...на первый заказ'` → `promoMessage = '...на первую покупку!'`
- Note: +page.svelte already passes correct text; fix the default for consistency.

### P1 — Noticeable (Should Fix)

**3–5. AboutUs step titles**
- File: `app/src/lib/components/sections/AboutSection.svelte`
- Change steps array:
  - "Знакомство" → "Знакомство и вдохновение"
  - "Проект" → "Проект и подбор"
  - "Реализация" → "Реализация и забота"

### P2 — Polish (Nice to Fix)

**6. Hero promo bar dimensions** — Add explicit width 497px, height 44px, padding 21px to PromoBar when used in Hero.

**7. Hero promo border** — Ensure PromoBar uses `border: 1px solid rgba(255,255,255,0.2)` in Hero context.

**8. Portfolio CTA** — Add `font-weight: 600` to ProjectCard CTA if Figma specifies.

**9. Blog title color** — Use #1b203d if exact match required; #191e39 is very close.

---

## Screenshot Evidence

| Section | Figma | Implementation |
|---------|-------|----------------|
| Hero | get_screenshot node 1:921 | Playwright http://localhost:5674 |
| All sections | Figma MCP | app/test-results/final-audit/*.png |

**Recommended**: Run `UPDATE_SNAPSHOTS=1 pnpm run test:visual` to capture current implementation. Compare with Figma screenshots from `get_screenshot` for each node.

---

## Verification Checklist

After applying fixes:

- [ ] Hero promo bar at y=514px (visible in lower hero area)
- [ ] Hero promo text "на первую покупку!"
- [ ] AboutUs steps: "Знакомство и вдохновение", "Проект и подбор", "Реализация и забота"
- [ ] DevTools: computed styles match Figma for typography, colors, spacing
- [ ] Visual regression: `pnpm run test:visual` passes

---

## Conclusion

**Root cause of user-visible differences**:  
1. **Promo bar position** — Most critical: banner at top (24px) vs Figma lower position (514px).  
2. **About step titles** — Truncated text vs full Figma copy.  
3. **Minor** — Promo dimensions, border, CTA weight, Blog color.

**Success criteria**: Fix P0 and P1 items. Re-run pixel comparison. Document any remaining P2 for future polish.
