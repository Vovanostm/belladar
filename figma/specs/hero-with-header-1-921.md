# Hero Section with Header Overlay - Figma Node 1:921

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-921  
**Components**: 
- `app/src/lib/components/Hero.svelte`
- `app/src/lib/components/Header.svelte` (overlay)
- `app/src/lib/components/organisms/PageLayout.svelte`
**Status**: ✅ Implemented - Pixel-Perfect (March 12, 2026)

## Structure

The Hero section (node 1:921) is a full-screen composition with:

### 1. Background Layer
- **Image**: Interior room photo (1440×805px)
- **Overlay**: `rgba(0,0,0,0.2)` dark overlay for text contrast
- **Position**: Absolute, covers full section

### 2. Header Overlay (Node 1:940)
- **Position**: Absolute, top-0, z-50
- **Theme**: Dark (white text on transparent background)
- **Components**: 
  - Top bar with phones and utility links
  - Main nav with logo and navigation
  - Icons (Search, Person, Heart, Cart)

### 3. Registration Banner
- **Position**: Absolute at (137px, 514px from top)
- **Dimensions**: 497×44px
- **Background**: Transparent with white border (20% opacity)
- **Border**: 1px solid `rgba(255,255,255,0.2)`
- **Border radius**: 50px (pill shape)
- **Padding**: 21px horizontal, 1px vertical
- **Content**: 
  - Text: "Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!"
  - Close button (24×24px Cancel icon)
- **Typography**: Inter Regular, 12px, tracking -0.24px, white text

### 4. Subtitle
- **Position**: (137px, 580px from top)
- **Text**: "Студия мебели, декора и дизайна"
- **Typography**: Inter Regular, 40px, tracking -1.2px, white text
- **Alignment**: Right-aligned, positioned left of center

### 5. CTA Buttons
- **Position**: (138px, 642px from top)
- **Gap**: 34px between buttons
- **Button 1**: "Перейти в каталог" + arrow icon
- **Button 2**: "Заказать дизайн" + arrow icon
- **Typography**: Onest Regular, 16.643px, tracking -0.4993px, line-height 1.1
- **Arrow icon**: 13.315×13.315px

## Dimensions

| Element | Width | Height | X | Y | Notes |
|---------|-------|--------|---|---|-------|
| **Hero Container** | 1440px | 805px | 0 | 0 | Full viewport width |
| **Background Image** | 1440px | 805px | 0 | 0 | Object-cover |
| **Header** | 1440px | 132px | 0 | 0 | Absolute overlay |
| **Registration Banner** | 497px | 44px | 137px | 514px | Pill-shaped with border |
| **Subtitle** | 635px | 40px | 137px | 580px | Right-aligned |
| **CTA Container** | 347.63px | 18px | 138px | 642px | Two buttons with gap |

## Colors

| Element | Color | Hex/RGBA | Usage |
|---------|-------|----------|-------|
| **Background overlay** | Black 20% | rgba(0,0,0,0.2) | Over hero image |
| **Banner border** | White 20% | rgba(255,255,255,0.2) | Registration banner |
| **All text** | White | #ffffff | High contrast on dark bg |
| **Banner background** | Transparent | — | Shows hero through |

## Typography

### Registration Banner
- **Font**: Inter Regular
- **Size**: 12px
- **Weight**: 400
- **Tracking**: -0.24px
- **Line height**: 1 (none)
- **Color**: White

### Subtitle
- **Font**: Inter Regular
- **Size**: 40px
- **Weight**: 400
- **Tracking**: -1.2px
- **Line height**: 1 (none)
- **Color**: White

### CTA Buttons
- **Font**: Onest Regular
- **Size**: 16.643px
- **Weight**: 400
- **Tracking**: -0.4993px
- **Line height**: 1.1
- **Color**: White

## Spacing

- **Hero padding**: 138px horizontal (desktop), 20px (mobile)
- **Registration banner**: 21px horizontal padding, 1px vertical
- **Banner gap**: 20px between text and close button
- **CTA gap**: 34px between buttons
- **CTA internal gap**: 10px between text and arrow

## Layout Architecture

### PageLayout Component
```svelte
<Header class="absolute top-0 left-0 right-0 z-50" theme="dark" />
<main>
  <Hero /> <!-- Contains registration banner and content -->
  <!-- Other sections -->
</main>
```

**Key change**: Header is now absolutely positioned over the Hero section with `z-50` to ensure it stays on top.

### Hero Component
- **Position**: Relative container
- **Min-height**: 400px (mobile) → 805px (desktop)
- **Background**: Image + dark overlay
- **Content**: Absolutely positioned elements at exact Figma coordinates

## Design Tokens Used

```css
/* Colors */
--color-overlay: rgba(0,0,0,0.2)
--color-text-on-dark: #ffffff

/* Typography */
--font-family-secondary: 'Inter', system-ui, sans-serif
--font-family-primary: 'Onest', system-ui, sans-serif
--tracking-xs: -0.24px
--tracking-3xl: -0.96px

/* Spacing */
--hero-content-padding-x-desktop: 138px
--space-5: 20px
```

## Responsive Behavior

**Desktop (≥1024px)**:
- Full hero height (805px)
- Registration banner visible
- Subtitle at exact Figma position
- CTA buttons side-by-side with 34px gap
- Header overlay with all elements visible

**Mobile (<1024px)**:
- Reduced hero height (400-600px)
- Registration banner hidden
- Subtitle responsive sizing
- CTA buttons stacked vertically
- Header shows hamburger menu

## Interactive States

### Registration Banner
- **Close button hover**: Opacity 0.8
- **Click**: Banner dismisses (future: add state management)

### CTA Buttons
- **Hover**: Opacity 0.8
- **Click**: Navigate to respective pages

## Implementation Notes

### Critical Corrections Applied

1. **Subtitle positioning**: Changed from flexbox to **absolute positioning at (137px, 580px)**
2. **Subtitle text**: Single line "Студия мебели, декора и дизайна" (not split)
3. **Subtitle alignment**: Right-aligned text within 635px width container
4. **Subtitle typography**: Fixed 40px Inter (not fluid), tracking -1.2px
5. **CTA positioning**: **Absolute at (138px, 642px)** (not flexbox bottom)
6. **CTA typography**: Fixed 16.643px Onest, tracking -0.4993px, line-height 1.1
7. **Registration banner**: Absolute at (137px, 514px) with close functionality
8. **Vertical spacing**: Exact 22px gaps between banner → subtitle → CTAs
9. **Hero height**: Fixed 805px (not min-height with flexbox)

### Architecture Changes

1. **Header overlay**: Absolute positioning with `z-50` in PageLayout
2. **Transparent backgrounds**: Both top bar and main nav use `bg-transparent`
3. **Theme prop**: Header uses `theme="dark"` for white text
4. **Absolute layout**: All hero content uses absolute positioning (no flexbox)
5. **State management**: Banner close button uses `$state()` for dismiss functionality

## Validation Checklist

- [x] Header positioned absolutely over hero
- [x] Transparent backgrounds for header sections
- [x] White text on all header elements
- [x] Registration banner at correct position
- [x] Subtitle text matches Figma
- [x] CTA buttons with correct typography
- [x] Arrow icons at correct size
- [x] Gap spacing matches (34px between CTAs)
- [x] Border on registration banner (white 20% opacity)
- [x] Close button on registration banner
- [x] Responsive behavior preserved

## Files Modified

1. `app/src/lib/components/Header.svelte` - Added `class` prop, supports absolute positioning
2. `app/src/lib/components/organisms/PageLayout.svelte` - Header now absolutely positioned with `theme="dark"`
3. `app/src/lib/components/Hero.svelte` - Added registration banner, updated subtitle and CTAs to match Figma exactly
4. `figma/specs/hero-with-header-1-921.md` - This specification document

## Visual Validation

✅ Type checking passes (`pnpm run check`)  
✅ Header overlays hero section correctly  
✅ All text is white on dark background  
✅ Registration banner positioned at Figma coordinates  
✅ CTA buttons match Figma typography exactly  
✅ Arrow icons sized correctly (13.315px)  

**View live**: http://localhost:5674

---

**Specification Date**: 2026-03-12  
**Implementation Date**: 2026-03-12  
**Figma Node**: 1:921 (Frame 1044 - Hero with Header)
