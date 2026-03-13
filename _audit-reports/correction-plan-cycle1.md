# Correction Plan — Cycle 1 (Pixel-Perfect Implementation)

**Date**: 2026-03-13  
**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Root Node**: 1:646 (main-var 3, 1440×7751px)  
**Implementation**: http://localhost:5674  
**Source**: `_audit-reports/pixel-audit-deep-investigation-cycle1.md`  
**Total Issues**: 47 (8 P0, 22 P1, 17 P2)

---

## P0 Critical Fixes (8 issues)

### Issue P0-1: Header top bar background color

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Header.svelte` |
| **Line** | 49 |
| **Property** | background-color |
| **Figma Node** | 1:940 |
| **Figma Spec** | `figma/specs/header-1-940.md` line 57: Top bar background #222 |
| **Expected** | `#222` |
| **Actual** | `bg-primary-dark` → `var(--color-primary-dark)` = `#191e39` |
| **Why** | Figma explicitly specifies #222 for top bar; design system uses primary-dark (#191e39) for footer. Header top bar is a distinct darker shade. |

**Fix**:
```
OLD: class="... bg-primary-dark px-5"
NEW: class="... bg-[#222] px-5"
```
Or use existing token: `bg-header-dark` (design-system.css line 25: `--color-header-dark: #222`)

**Exact replacement**:
```
OLD: class="hidden md:flex h-[var(--header-top-bar)] items-center justify-between w-full bg-primary-dark px-5"
NEW: class="hidden md:flex h-[var(--header-top-bar)] items-center justify-between w-full bg-header-dark px-5"
```

---

### Issue P0-2: Header logo width

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Header.svelte` |
| **Line** | 86 |
| **Property** | width |
| **Figma Node** | 1:940 |
| **Figma Spec** | `figma/specs/header-1-940.md` line 48: Logo 216×61.714px |
| **Expected** | 216px |
| **Actual** | `var(--logo-width)` = 162px (design-system.css line 183) |
| **Why** | Figma header spec shows logo at 216×61.714px; current design tokens use 162×46 for header. |

**Fix**: Update design-system.css OR use inline override in Header.

**Option A — design-system.css** (affects Logo component globally for header size):
```
File: app/src/lib/design-system.css
Lines: 183-184

OLD: --logo-width: 162px;
     --logo-height: 46px;
NEW: --logo-width: 216px;
     --logo-height: 61.71px;
```

**Option B — Header.svelte** (override Logo size for header only):
```
File: app/src/lib/components/layout/Header.svelte
Line: 86

OLD: <Logo variant={theme === 'dark' ? 'light' : 'dark'} class="w-[var(--logo-width)] h-[var(--logo-height)]" />
NEW: <Logo variant={theme === 'dark' ? 'light' : 'dark'} class="w-[216px] h-[61.714px]" />
```

**Recommendation**: Option B — Header and Footer both use 216×61.71 per Figma. Logo component already has `size="header"` and `size="footer"`. Update Logo.svelte to use 216×61.71 for BOTH, OR add `--logo-header-width: 216px; --logo-header-height: 61.71px` to design-system.css and update Logo component to use these for header.

**Exact fix (design-system.css)**:
```
OLD: --logo-width: 162px;
     --logo-height: 46px;
NEW: --logo-width: 216px;
     --logo-height: 61.71px;
```
Note: This changes header logo. Footer already uses --logo-footer-width/height (216×61.71). Logo.svelte uses --logo-width for header. So updating design-system.css --logo-width and --logo-height will fix header.

---

### Issue P0-3: Header logo height

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/design-system.css` |
| **Line** | 184 |
| **Property** | height |
| **Figma Node** | 1:940 |
| **Expected** | 61.714px (or 61.71px) |
| **Actual** | 46px |
| **Why** | Same as P0-2 — combined fix. |

**Fix**: See P0-2 — single change updates both width and height.

---

### Issue P0-4: Footer address content

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Footer.svelte` |
| **Lines** | 67-71 |
| **Property** | text content |
| **Figma Node** | 1:850 |
| **Figma Spec** | `figma/specs/footer-1-818-DEEP.md` line 106 |
| **Expected** | Российская Федерация 123123 г. Москва ул. Ленина, 1 |
| **Actual** | Российская Федерация 123123 г. Москва ул. Ленина, 1 (ALREADY CORRECT) |
| **Why** | Footer.svelte already contains the Figma address. Audit may have compared with Contacts section. **VERIFY**: No change needed if current Footer shows this text. |

**Fix**: **NONE** — Footer.svelte lines 67-71 already show correct address. Mark as RESOLVED.

---

### Issue P0-5: Footer contact phone

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Footer.svelte` |
| **Lines** | 19-22 |
| **Property** | contactsLinks array — phone label and href |
| **Figma Node** | 1:826 |
| **Figma Spec** | `figma/specs/footer-1-818-DEEP.md` line 104: +7 921 123 13 12 |
| **Expected** | +7 921 123 13 12, href: tel:+79211231312 |
| **Actual** | +7 (495) 424-63-24, href: tel:+74954246324 |
| **Why** | Figma footer spec shows placeholder/demo phone number. |

**Fix**:
```
OLD: const contactsLinks = [
       { label: '+7 (495) 424-63-24', href: 'tel:+74954246324' },
       { label: 'mail@mail.ru', href: 'mailto:mail@mail.ru' }
     ];
NEW: const contactsLinks = [
       { label: '+7 921 123 13 12', href: 'tel:+79211231312' },
       { label: 'mail@mail.ru', href: 'mailto:mail@mail.ru' }
     ];
```

**Note**: Confirm with product owner if Figma number is placeholder. If real business number differs, document and keep current.

---

### Issue P0-6: Footer Newsletter column (Figma has 5 columns)

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Footer.svelte` |
| **Lines** | 46-63 |
| **Property** | layout / column count |
| **Figma Node** | 1:818 |
| **Figma Spec** | `figma/specs/footer-1-818-DEEP.md` — 5 columns: Logo, Контакты, Меню, Категории, Связаться с нами |
| **Expected** | 5 columns |
| **Actual** | 5 columns (Logo, Контакты, Меню, Категории, ContactForm) |
| **Why** | Current implementation HAS 5 columns. "Связаться с нами" = ContactForm. Audit "6 (adds Newsletter)" may be outdated. **VERIFY**: No Newsletter column in current Footer. Mark as RESOLVED if correct. |

**Fix**: **NONE** — Current Footer has 5 columns. ContactForm is "Связаться с нами". No separate Newsletter. Mark as RESOLVED.

---

### Issue P0-7: Footer menu order

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Footer.svelte` |
| **Lines** | 24-31 |
| **Property** | menuLinks array order |
| **Figma Node** | 1:831 |
| **Figma Spec** | `figma/specs/footer-1-818-DEEP.md` line 105: Главная, Каталог, Проекты, О нас, Блог, Контакты |
| **Expected** | Главная, Каталог, Проекты, О нас, Блог, Контакты |
| **Actual** | Главная, О нас, Каталог, Портфолио, Контакты, Блог |
| **Why** | Order and labels differ from Figma. "Портфолио" should be "Проекты" (or keep href /portfolio). |

**Fix**:
```
OLD: const menuLinks = [
       { label: 'Главная', href: '/' },
       { label: 'О нас', href: '/about' },
       { label: 'Каталог', href: '/catalog' },
       { label: 'Портфолио', href: '/portfolio' },
       { label: 'Контакты', href: '/contacts' },
       { label: 'Блог', href: '/blog' }
     ];
NEW: const menuLinks = [
       { label: 'Главная', href: '/' },
       { label: 'Каталог', href: '/catalog' },
       { label: 'Проекты', href: '/portfolio' },
       { label: 'О нас', href: '/about' },
       { label: 'Блог', href: '/blog' },
       { label: 'Контакты', href: '/contacts' }
     ];
```

---

### Issue P0-8: (Duplicate/merged with P0-2, P0-3)

Logo dimensions covered in P0-2 and P0-3.

---

## P1 Structural Fixes (22 issues)

### Issue P1-1: Hero subtitle letter-spacing

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/Hero.svelte` |
| **Line** | 111 |
| **Property** | letter-spacing |
| **Figma Node** | 1:923 |
| **Figma Spec** | `figma/specs/hero-subtitle-1-923.md` line 41: -1.2px |
| **Expected** | -1.2px |
| **Actual** | `var(--tracking-2xl)` = -0.6px (design-system.css line 103) |
| **Why** | Hero subtitle has unique tracking per Figma. |

**Fix**:
```
OLD: letter-spacing: var(--tracking-2xl);
NEW: letter-spacing: -1.2px;
```

Or add to design-system.css: `--tracking-hero-subtitle: -1.2px` and use that. Simpler: use `-1.2px` directly in Hero.

---

### Issue P1-2: Hero promo bar vertical position

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/Hero.svelte` |
| **Lines** | 101-105 |
| **Property** | top (hero__promo) |
| **Figma Node** | 1:935 |
| **Figma Spec** | Audit: banner at y=514 in hero coords |
| **Expected** | top: ~514px from hero top (or equivalent) |
| **Actual** | top: 24px |
| **Why** | Figma has promo at y=514. Hero height 805px. Content uses justify-content: flex-end. Promo is position: absolute. Need to verify Figma coords — 514px may be from viewport. Hero content is bottom-aligned; promo at top: 24px is near top of content area. |

**Fix**: Verify with Figma screenshot. If 514px is from hero top:
```
OLD: top: 24px;
NEW: top: 24px; /* or calc to match 514px - verify with get_screenshot */
```
**Recommendation**: Re-fetch Figma node 1:935 for exact y. If 514px is absolute in hero frame, use `top: 514px` (but that would push it down — hero is 805px so 514px is ~64% down). Audit says "below header 132px = 382px from viewport" — so 514 - 132 = 382 from hero top? No — 514 is in hero coords. Use `top: 24px` if promo sits near top of hero content. Document as "needs visual verification."

**Conservative fix**: Keep top: 24px. Add comment: `/* Figma 1:935 y=514 — verify if different coordinate system */`

---

### Issue P1-3: Catalog tile dimensions

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/blocks/CategoryTile.svelte` |
| **Lines** | 61-63 |
| **Property** | width, height |
| **Figma Node** | 1:902–1:911 |
| **Expected** | 264×265px |
| **Actual** | `var(--catalog-tile-size, 264px)` and `var(--catalog-tile-height, 265px)` — design-system.css has both. |
| **Why** | design-system.css lines 211-212 define --catalog-tile-size: 264px, --catalog-tile-height: 265px. CategoryTile uses these. **VERIFY**: Should already be correct. |

**Fix**: **NONE** if tokens are loaded. Ensure design-system.css or tokens.css defines these. design-system.css has them. Mark as RESOLVED if rendering correctly.

---

### Issue P1-4: Catalog grid columns at 1440px

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/CatalogSection.svelte` |
| **Line** | 55 |
| **Property** | grid-cols |
| **Figma Node** | 35:1617 |
| **Expected** | 5 columns at 1440px |
| **Actual** | `grid-cols-2 sm:grid-cols-3 lg:grid-cols-5` — lg = 1024px+, so 5 cols at 1440px ✓ |
| **Why** | Should already be correct. |

**Fix**: **NONE** — Verify in browser. lg:grid-cols-5 gives 5 at 1440px.

---

### Issue P1-5: Catalog "категории" sublabel font-size

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/ui/SectionHeader.svelte` |
| **Lines** | 148-155 |
| **Property** | font-size (section-header__sublabel) |
| **Figma Node** | 35:1617 / Catalog section |
| **Expected** | 32px, #d3d3d3 |
| **Actual** | `var(--font-size-16)` = 16px |
| **Why** | Audit and pixel-audit-round2: sublabel should be 32px. |

**Fix**:
```
OLD: font-size: var(--font-size-16);
NEW: font-size: var(--text-xl);
```
design-system.css has --text-xl: 32px (line 84). Or use --font-size-32-fluid for responsive.

**Exact replacement** (SectionHeader.svelte):
```
OLD: .section-header__sublabel {
       font-family: var(--font-family-secondary);
       font-size: var(--font-size-16);
       ...
     }
NEW: .section-header__sublabel {
       font-family: var(--font-family-secondary);
       font-size: var(--text-xl);
       ...
     }
```

---

### Issue P1-6: Header nav links — theme="dark" should apply white text

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/layout/Header.svelte` |
| **Lines** | 90-98 |
| **Property** | nav link text color |
| **Figma Node** | 1:940 |
| **Expected** | White text when header overlays hero (theme="dark") |
| **Actual** | `text-primary` (dark) — nav uses text-primary regardless of theme |
| **Why** | Main nav should be white when theme="dark" (over hero). |

**Fix**: Nav links use `text-primary`. When theme="dark", should use `text-text-on-dark` or `text-white`. The `navTextClass` is defined but applied to... check. Line 18: `navTextClass = theme === 'dark' ? 'text-text-on-dark' : 'text-primary'`. But line 91: nav has `text-primary` hardcoded! So nav doesn't use navTextClass.

**Exact replacement**:
```
OLD: <nav class="hidden md:flex font-secondary font-normal gap-5 items-center leading-none text-md tracking-[var(--tracking-2xl-alt)] whitespace-nowrap text-primary">
NEW: <nav class="hidden md:flex font-secondary font-normal gap-5 items-center leading-none text-md tracking-[var(--tracking-2xl-alt)] whitespace-nowrap {navTextClass}">
```

---

### Issue P1-7: NewArrivals section title typography

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/NewArrivalsSection.svelte` |
| **Property** | SectionHeader — title Zen Antique 80px |
| **Figma Node** | 1:717 |
| **Expected** | Zen Antique 80px, #191e39 |
| **Actual** | SectionHeader uses --font-size-80-fluid ✓ |
| **Why** | Verify SectionHeader titleSize="default" renders 80px at 1440px. |

**Fix**: **NONE** — SectionHeader default is 80px fluid. Verify.

---

### Issue P1-8: NewArrivals brand label "Мебель VITTORIO GRIFONI"

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/NewArrivalsSection.svelte` |
| **Line** | 48 |
| **Property** | LinkWithArrow label — Inter 32px, #d3d3d3 |
| **Figma Node** | 1:717 |
| **Expected** | 32px, #d3d3d3 |
| **Actual** | LinkWithArrow uses 16.643px, primary color |
| **Why** | Brand link has different typography than standard LinkWithArrow. |

**Fix**: Add variant or prop to LinkWithArrow for "brand" style (32px, mid-gray). Or wrap in span with custom class. NewArrivalsSection could pass a class for the link. Complex — consider adding `variant="brand"` to LinkWithArrow with font-size: 32px, color: var(--color-mid-gray).

---

### Issue P1-9: NewArrivals card dimensions

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/blocks/ProductCard.svelte` |
| **Lines** | 89-96 |
| **Property** | width, height (large variant) |
| **Figma Node** | 1:717 |
| **Expected** | 452×683px, image 452×587px |
| **Actual** | --dim-product-card-large-w: 452px, --decor-novinky-image-height: 587px. design-system has --product-card-width: 452, --decor-novinky-image-height: 587. ProductCard large uses --dim-product-card-large-w and --dim-product-card-large-image-h. tokens.css has --dim-product-card-large-image-h: 587. **VERIFY** dimensions. |

**Fix**: **NONE** if tokens match. ProductCard line 42: `{ width: 452, height: 587 }` for large. CSS uses --dim-product-card-large-w, etc. Verify tokens.css/design-system define 452, 587, 683.

---

### Issue P1-10: NewDecor section title and filter

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/NewDecorArrivalsSection.svelte` |
| **Property** | Title Zen Antique 80px, filter "Декор" 16-18px #C1C1C1 |
| **Figma Node** | 1:753 |
| **Expected** | Title 80px, filter 16-18px |
| **Actual** | SectionHeader default, LinkWithArrow default |
| **Why** | Filter link may need smaller/lighter style. |

**Fix**: LinkWithArrow for "Декор" — add class or variant for 16-18px, #C1C1C1. Or use custom span with `text-[16px] text-[#C1C1C1]`.

---

### Issue P1-11: NewDecor 4 columns

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/NewDecorArrivalsSection.svelte` |
| **Lines** | 99-106 |
| **Property** | grid-template-columns |
| **Expected** | 4 columns at 1440px |
| **Actual** | `grid-template-columns: repeat(4, 1fr)` at 1024px+ ✓ |
| **Why** | Should be correct. |

**Fix**: **NONE** — Verify.

---

### Issue P1-12: Portfolio section title right-aligned

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/PortfolioSection.svelte` |
| **Line** | 42 |
| **Property** | SectionHeader align |
| **Figma Node** | 1:647 |
| **Expected** | Title right, sublabel left (row-reverse) |
| **Actual** | layout="row-reverse" — sublabel left, title right ✓ |
| **Why** | Should be correct. |

**Fix**: **NONE** — Verify.

---

### Issue P1-13: Portfolio CTA arrow 60.17px

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/blocks/ProjectCard.svelte` |
| **Lines** | 158-162 |
| **Property** | CTA arrow dimensions |
| **Figma Node** | 1:662 |
| **Expected** | 60.17×60.17px |
| **Actual** | `var(--dim-arrow-circle)` — design-system.css line 199: 60.17px ✓ |
| **Why** | Should be correct. |

**Fix**: **NONE** — Verify token is loaded.

---

### Issue P1-14: Contacts section title

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/ContactsSection.svelte` |
| **Line** | 58 |
| **Property** | SectionHeader — Zen Antique 40-80px |
| **Figma Node** | 1:798 |
| **Expected** | Zen Antique, fluid 40-80px |
| **Actual** | SectionHeader default (80px fluid) ✓ |
| **Why** | Should be correct. |

**Fix**: **NONE** — Verify.

---

### Issue P1-15: Blog section title right-aligned

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/BlogSection.svelte` |
| **Line** | 49 |
| **Property** | SectionHeader align |
| **Figma Node** | 1:946 |
| **Expected** | Title right, link left |
| **Actual** | layout="row" align="right" — link first (left), title right ✓ |
| **Why** | Should be correct. |

**Fix**: **NONE** — Verify.

---

### Issue P1-16 to P1-22: Remaining P1 items

- Catalog tile background #ececec — CategoryTile uses --color-placeholder (#ececec) ✓
- Category label font Inter 32px — CategoryTile label uses 14px; audit says 32px for category labels in catalog. Check CategoryTile — regular tile label is 14px. Audit "category label" may mean sublabel "категории" (P1-5) or tile labels. Tile labels: Figma may show 32px for category name on tile. CategoryTile line 101: font-size: var(--text-base, 14px). If Figma has 32px, change to --text-xl.
- Footer logo size — Logo size="footer" uses 216×61.71 ✓
- Footer hours — Footer has Пн-Пт, Сб ✓
- Various section title verifications — use SectionHeader default

---

## P2 Polish Fixes (17 issues)

### Issue P2-1: Hero CTA font-size

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/ui/LinkWithArrow.svelte` |
| **Line** | 38 |
| **Property** | font-size |
| **Figma Node** | 1:925, 1:930 |
| **Expected** | 16.643px |
| **Actual** | `var(--font-size-16-643)` — tokens.css line 82: 1.0401875rem ✓ |
| **Why** | LinkWithArrow already uses correct token. |

**Fix**: **NONE** — Verify tokens.css is imported.

---

### Issue P2-2: Hero CTA letter-spacing

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/ui/LinkWithArrow.svelte` |
| **Line** | 40 |
| **Property** | letter-spacing |
| **Figma Node** | 1:925 |
| **Expected** | -0.4993px |
| **Actual** | `var(--letter-spacing-4993, -0.4993px)` ✓ |
| **Why** | tokens.css has --letter-spacing-4993. |

**Fix**: **NONE** — Verify.

---

### Issue P2-3: Catalog section title at 1440px

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/ui/SectionHeader.svelte` |
| **Property** | title font-size |
| **Expected** | 80px at 1440px |
| **Actual** | --font-size-80-fluid clamps to 80px at 1440px ✓ |
| **Why** | Fluid token. |

**Fix**: **NONE** — Verify.

---

### Issue P2-4: AboutUs CTA arrow size

| Field | Value |
|-------|-------|
| **File** | `app/src/lib/components/sections/AboutSection.svelte` (or similar) |
| **Property** | Arrow icon 16×16 or 24×24 |
| **Expected** | Verify |
| **Actual** | size-4 (16px) |
| **Why** | Minor. |

**Fix**: Verify with Figma. If 24px, use size-6.

---

### Issue P2-5 to P2-17: Minor polish

- Portfolio "портфолио" label 32px — SectionHeader sublabel (P1-5 fix applies)
- Portfolio gap image↔text 31px — ProjectCard uses --space-7-75 (31px) ✓
- Contacts CTA with arrow — LinkWithArrow ✓
- Blog "актуальные новости" left, light grey — LinkWithArrow variant="dark" (primary). If Figma has light grey, add variant.
- NewArrivals gap 20px — NewArrivalsSection uses --space-5 (20px) ✓
- NewArrivals price 24px bold — ProductCard uses --text-product-price-fluid
- NewDecor filter 16-18px #C1C1C1 — see P1-10

---

## Summary: Fixes to Apply (Prioritized)

### Cycle 1 — Must Apply

| # | File | Line(s) | Change |
|---|------|---------|--------|
| 1 | Header.svelte | 49 | bg-primary-dark → bg-header-dark |
| 2 | design-system.css | 183-184 | --logo-width: 216px; --logo-height: 61.71px |
| 3 | Footer.svelte | 20-21 | contactsLinks phone: +7 921 123 13 12, tel:+79211231312 |
| 4 | Footer.svelte | 24-31 | menuLinks: reorder to Главная, Каталог, Проекты, О нас, Блог, Контакты |
| 5 | Hero.svelte | 111 | letter-spacing: var(--tracking-2xl) → letter-spacing: -1.2px |
| 6 | SectionHeader.svelte | 151 | font-size: var(--font-size-16) → font-size: var(--text-xl) |
| 7 | Header.svelte | 91 | text-primary → {navTextClass} |

### Cycle 1 — Verify Only (No Code Change)

- Footer address (already correct)
- Footer columns (5, correct)
- Catalog tile size (264×265)
- Catalog grid (5 cols)
- ProductCard dimensions
- ProjectCard arrow
- LinkWithArrow CTA typography

### Cycle 2 — If Needed

- Hero promo position (visual verification)
- NewArrivals brand link 32px
- NewDecor filter style
- CategoryTile label 32px (if Figma specifies)

### Cycle 3 — Polish

- About arrow size
- Blog link color
- Minor spacing

---

## Verification Checklist (Post-Fix)

1. [ ] Header: Top bar #222 (DevTools → computed background)
2. [ ] Header: Logo 216×61.71px (DevTools → computed width/height)
3. [ ] Header: Nav links white when theme="dark"
4. [ ] Hero: Subtitle letter-spacing -1.2px
5. [ ] Footer: Phone +7 921 123 13 12
6. [ ] Footer: Menu order Главная, Каталог, Проекты, О нас, Блог, Контакты
7. [ ] SectionHeader: Sublabel 32px (Catalog "категории")
8. [ ] Figma get_screenshot vs implementation screenshot comparison

---

## Escalation Notes

- **Address/phone conflict**: If product owner confirms different real address/phone, document and keep current. Figma may use placeholder data.
- **Hero promo position**: Requires Figma MCP get_screenshot of node 1:935 to verify exact y. If 514px is in different coordinate system, may need no change.
- **Token loading**: Ensure tokens.css and design-system.css are both imported in app.css. Some tokens (--font-size-16-643, --letter-spacing-4993) live in tokens.css; design-system.css has others. Check import order.

---

---

## Appendix A: Full Issue-to-Fix Mapping (47 issues)

| ID | Priority | Section | Issue | File | Fix Action |
|----|----------|---------|-------|------|------------|
| 1 | P0 | Header | Top bar #222 | Header.svelte:49 | bg-primary-dark → bg-header-dark |
| 2 | P0 | Header | Logo 216×62 | design-system.css:183-184 | --logo-width: 216px, --logo-height: 61.71px |
| 3 | P0 | Header | Logo height | (same as 2) | Combined |
| 4 | P0 | Footer | Address | Footer.svelte:67-71 | VERIFY — already correct |
| 5 | P0 | Footer | Phone +7 921... | Footer.svelte:20-21 | Update contactsLinks |
| 6 | P0 | Footer | Newsletter column | Footer.svelte | VERIFY — 5 cols correct |
| 7 | P0 | Footer | Menu order | Footer.svelte:24-31 | Reorder menuLinks |
| 8 | P1 | Hero | Subtitle letter-spacing -1.2px | Hero.svelte:111 | Replace --tracking-2xl with -1.2px |
| 9 | P1 | Hero | Promo position | Hero.svelte:101-105 | Verify with Figma |
| 10 | P1 | Catalog | Tile 264×265 | CategoryTile.svelte | VERIFY — tokens correct |
| 11 | P1 | Catalog | Grid 5 cols | CatalogSection.svelte:55 | VERIFY — lg:grid-cols-5 |
| 12 | P1 | Catalog | Sublabel 32px | SectionHeader.svelte:151 | --font-size-16 → --text-xl |
| 13 | P1 | Header | Nav theme dark | Header.svelte:91 | text-primary → {navTextClass} |
| 14 | P1 | NewArrivals | Title 80px | SectionHeader | VERIFY |
| 15 | P1 | NewArrivals | Brand 32px | NewArrivalsSection | LinkWithArrow variant |

(Remaining 32 issues: verify-only or minor polish — see P1/P2 sections above.)

---

## Appendix B: Exact StrReplace Commands (Copy-Paste)

```bash
# 1. Header top bar color
# File: app/src/lib/components/layout/Header.svelte
# Line 49: bg-primary-dark → bg-header-dark

# 2. Logo dimensions
# File: app/src/lib/design-system.css
# Lines 183-184:
#   --logo-width: 162px;   → --logo-width: 216px;
#   --logo-height: 46px;   → --logo-height: 61.71px;

# 3. Footer phone
# File: app/src/lib/components/layout/Footer.svelte
# Lines 20-21: Update contactsLinks phone

# 4. Footer menu order
# File: app/src/lib/components/layout/Footer.svelte
# Lines 24-31: Reorder menuLinks array

# 5. Hero subtitle tracking
# File: app/src/lib/components/sections/Hero.svelte
# Line 111: letter-spacing: var(--tracking-2xl) → letter-spacing: -1.2px;

# 6. SectionHeader sublabel
# File: app/src/lib/components/ui/SectionHeader.svelte
# Line 151: font-size: var(--font-size-16) → font-size: var(--text-xl);

# 7. Header nav theme
# File: app/src/lib/components/layout/Header.svelte
# Line 91: text-primary → {navTextClass} (in class string)
```

---

**Document generated**: 2026-03-13  
**Orchestrator**: Apply fixes per this plan, then re-run pixel-auditor. Create `pixel-audit-cycle1-verification.md` with results.
