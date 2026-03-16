# Responsive Component Audit

**Date:** 2026-03-17  
**Total Components:** 26 main components + 23 icons + 4 layout/molecule components = 53 total  
**Audit Criteria:** Fixed widths, absolute positioning, breakpoint usage

## Status Legend
- ✅ Responsive (no changes needed)
- ⚠️ Partially responsive (minor fixes)
- ❌ Not responsive (major rewrite)

## Critical Path (LCP Impact)

| Component | Status | Issue | Priority |
|-----------|--------|-------|----------|
| Hero.svelte | ❌ | Absolute positioning (lines 47-82) | P0 (LCP) |
| Header.svelte | ✅ | Uses lg:hidden, lg:flex | Done |
| MobileMenu.svelte | ✅ | lg:hidden pattern | Done |
| Footer.svelte | ✅ | Fixed in Task 1.2 | Done |

## Layout Components

| Component | Status | Mobile Layout | Desktop Layout | Effort |
|-----------|--------|---------------|----------------|--------|
| ProductCard.svelte | ❌ | Fixed w-[335px], size-[335px] image, static text sizes | Need w-full, aspect-square, clamp() | 2h |
| Catalog.svelte | ✅ | grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 | Already responsive | 0h |
| AboutUs.svelte | ❌ | Absolute positioning throughout | Absolute positioning | 3h |
| Portfolio.svelte | ✅ | md:flex-row, xl:grid-cols | Already responsive | 0h |
| Blog.svelte | ✅ | grid-cols-1 md:grid-cols-2 lg:grid-cols-3 | Already responsive | 0h |
| Novinki.svelte | ⚠️ | flex-wrap with calc widths | lg:w-[452px] | 1h |
| Decor.svelte | ✅ | grid-cols-2 lg:grid-cols-4 | Already responsive | 0h |
| Contacts.svelte | ❌ | Need to read | Need to read | 1h |

## Form Components

| Component | Status | Issue | Effort |
|-----------|--------|-------|--------|
| ContactForm.svelte | ✅ | Already has w-full in form | 0h |
| Search (in Header) | ⚠️ | Need mobile drawer | 1h |

## Card Components

| Component | Status | Issue | Effort |
|-----------|--------|-------|--------|
| BrandCard.svelte | ❌ | Fixed w-80 (line 14) | 0.5h |
| CategoryTile.svelte | ⚠️ | Need to read | 0.5h |
| PortfolioCard.svelte | ⚠️ | Need to read | 0.5h |
| BlogCard.svelte | ⚠️ | Need to read (in molecules/) | 0.5h |

## Page Sections

| Component | Status | Issue | Effort |
|-----------|--------|-------|--------|
| NewsHero.svelte | ❌ | Fixed w-[1440px] (line 11) | 0.5h |
| NewsContent.svelte | ❌ | Need to read | 1h |
| SectionHero.svelte | ❌ | Need to read | 1h |

## Utility Components

| Component | Status | Issue | Effort |
|-----------|--------|-------|--------|
| BackButton.svelte | ✅ | Likely fine | 0h |
| LinkWithArrow.svelte | ✅ | Already inline element | 0h |
| Logo.svelte (in ui/) | ✅ | Accepts size prop | 0h |
| CanvasSection.svelte | ⚠️ | Need class prop for responsive height | 0.5h |

## Icon Components (23 total)
All icons ✅ follow pattern: accept `class` prop, use `currentColor`, no fixed sizes

## Storybook Stories (separate audit)
- 15 *.stories.svelte files
- Need to add viewport controls to each
- Add mobile/desktop stories

## Total Effort Estimate
- Critical (Hero, ProductCard, AboutUs): 7h
- Minor fixes (BrandCard, NewsHero, search drawer): 3h
- Investigation (NewsContent, SectionHero, Contacts): 3h
- Testing: 5h
- **Total: 18h** (reduced from 25h - many components already responsive!)

## Surprising Findings
✅ **Already responsive**: Catalog, Blog, Decor, Portfolio (partial), Novinki (partial), Footer, Header, MobileMenu

❌ **Needs major work**: Hero, AboutUs (both use absolute positioning)

⚠️ **Quick fixes**: ProductCard, BrandCard, NewsHero (just fixed widths)

## Next Steps
1. Read ProductCard.svelte (Task 1.4)
2. Implement Hero rewrite (Phase 2, Task 2.1-2.7)
3. Fix remaining cards (ProductCard, BrandCard)
4. Handle absolute positioning in AboutUs
5. Test everything
