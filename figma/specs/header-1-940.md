# Header Specification (Figma Node 1:940)

**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Node ID**: 1:940  
**Component**: Frame 1093 (Header)  
**Date**: 2026-03-12

---

## Structure

```
Header (1440×132px)
├── Top Bar (1440×44px) - Dark background
│   ├── Left: Phone numbers (2)
│   │   ├── Phone 1: 8 (985) 923 90 39
│   │   └── Phone 2: 8 (495) 923 90 39
│   └── Right: Utility links (3)
│       ├── Доставка
│       ├── Оплата
│       └── Блог
├── Divider (1px)
└── Main Nav (1440×88px)
    ├── Left: Logo (216×61.714px)
    ├── Center: Navigation links (6)
    │   ├── Каталог
    │   ├── Бренды
    │   ├── Комплектация
    │   ├── Проекты
    │   ├── О нас
    │   └── Контакты
    └── Right: Icons (4)
        ├── Search (24×24px)
        ├── Person (24×24px)
        ├── Heart (24×24px)
        └── Cart (24×24px)
```

---

## Dimensions

| Element | Width | Height | Notes |
|---------|-------|--------|-------|
| **Total Header** | 1440px | 132px | Top bar + divider + main nav |
| **Top Bar** | 1440px | 44px | Dark background (#222) |
| **Main Nav** | 1440px | 88px | Transparent background |
| **Logo** | 216px | 61.714px | BELLEDAR logo |
| **Icons** | 24px | 24px | Search, Person, Heart, Cart |
| **Phone Icon** | 16px | 16px | In top bar |

---

## Colors

| Element | Color | Hex | Opacity |
|---------|-------|-----|---------|
| **Top bar background** | Dark | #222 | 100% |
| **Top bar text** | White | #ffffff | 70% |
| **Main nav background** | Transparent | rgba(25,30,57,0) | 0% |
| **Main nav text** | White | #ffffff | 100% |
| **Icons** | White | #ffffff | 100% |
| **Divider** | Light gray | — | — |

---

## Typography

### Top Bar

| Element | Font | Size | Weight | Tracking | Line Height |
|---------|------|------|--------|----------|-------------|
| **Phone numbers** | Inter Regular | 12px | 400 | -0.24px | 1 (none) |
| **Utility links** | Inter Regular | 12px | 400 | -0.24px | 1 (none) |

### Main Nav

| Element | Font | Size | Weight | Tracking | Line Height |
|---------|------|------|--------|----------|-------------|
| **Nav links** | Inter Regular | 16px | 400 | -0.32px | 1 (none) |

---

## Spacing

### Top Bar
- **Padding**: 20px horizontal
- **Phone button**: 20px horizontal, 10px vertical, 5px gap
- **Phone button radius**: 50px (pill)
- **Utility links gap**: 20px

### Main Nav
- **Padding**: 20px horizontal
- **Nav links gap**: 20px
- **Icons gap**: 20px

---

## Layout

### Top Bar
- **Display**: Flex
- **Align**: Center
- **Justify**: Space-between
- **Left**: Phone numbers (flex, gap 10px)
- **Right**: Utility links (flex, gap 20px, justify-end)

### Main Nav
- **Display**: Flex
- **Align**: Center
- **Justify**: Space-between
- **Left**: Logo
- **Center**: Nav links (flex, gap 20px)
- **Right**: Icons (flex, gap 20px)

---

## Assets

| Asset | Node ID | URL | Size | Usage |
|-------|---------|-----|------|-------|
| Phone icon | I1:3918 | `imgIconsPhone` | 16×16px | Top bar phones |
| Logo Group | 1:3933 | `imgGroup` | — | Logo part 1 |
| Logo Group 1 | 1:3937 | `imgGroup1` | — | Logo part 2 |
| Logo Group 2 | 1:3946 | `imgGroup2` | — | Logo part 3 |
| Search icon | 1:3972 | `imgIconsSearch` | 24×24px | Main nav |
| Person icon | 1:3973 | `imgVector2` | 24×24px | Main nav |
| Heart icon | 1:3974 | `imgVector3` | 24×24px | Main nav |
| Cart icon | 1:3975 | `imgVector4` | 24×24px | Main nav |

**Asset URLs** (valid 7 days):
```javascript
const imgIconsPhone = "https://www.figma.com/api/mcp/asset/4f476b02-c237-4c78-a94d-4ab19c8bdda3";
const imgGroup = "https://www.figma.com/api/mcp/asset/98fb0f14-5907-47d7-9f0e-ffa4458806ac";
const imgGroup1 = "https://www.figma.com/api/mcp/asset/6c2e6828-7f06-4091-bd4e-528df697b1b7";
const imgGroup2 = "https://www.figma.com/api/mcp/asset/df340cae-a68d-4f77-a6b6-f2449a07f4d6";
const imgIconsSearch = "https://www.figma.com/api/mcp/asset/a090846d-8272-4b36-94e4-b96c2ca8004c";
const imgVector2 = "https://www.figma.com/api/mcp/asset/fd67cab1-5643-40e4-b532-15ff6cd04445";
const imgVector3 = "https://www.figma.com/api/mcp/asset/4dd8520e-c63c-4e33-9977-98658f211d94";
const imgVector4 = "https://www.figma.com/api/mcp/asset/aa74482d-f726-4448-9f25-f3dac6cfd49d";
```

---

## Design Tokens Mapping

### Colors
```css
--color-header-dark: #222;           /* Top bar background */
--color-text-on-dark: rgba(255,255,255,0.7);  /* Top bar text */
--color-white: #ffffff;              /* Main nav text */
```

### Typography
```css
--text-xs: 12px;                     /* Top bar */
--tracking-xs: -0.24px;              /* Top bar */
--text-base: 16px;                   /* Main nav */
--tracking-base: -0.32px;            /* Main nav */
```

### Spacing
```css
--header-top-bar: 44px;              /* Top bar height */
--header-main-nav: 88px;             /* Main nav height */
--header-total: 132px;               /* Total height */
--space-5: 20px;                     /* Horizontal padding */
--space-phone-gap: 5px;              /* Phone button gap */
```

---

## Responsive Behavior

### Desktop (1440px+)
- Full header visible
- Logo 216×61.714px
- All nav links visible
- Icons 24×24px

### Tablet (768px - 1024px)
- Top bar hidden or adapted
- Logo smaller
- Nav links may collapse

### Mobile (< 768px)
- Top bar hidden
- Logo smaller (adjust height)
- Nav replaced with hamburger menu
- Icons may be reduced or hidden

---

## Interactive States

### Phone Buttons
- **Hover**: Background change or opacity
- **Active**: Tel link opens phone app

### Nav Links
- **Hover**: Underline or color change
- **Active**: Current page indicator

### Icons
- **Hover**: Opacity or color change
- **Click**: Navigate to respective pages

### Utility Links
- **Hover**: Underline or color change
- **Click**: Navigate to respective pages

---

## Implementation Notes

1. **Top bar**: Dark background (#222), white text (70% opacity)
2. **Phone numbers**: Clickable tel: links with icon
3. **Utility links**: Clickable links to /delivery, /payment, /blog
4. **Logo**: SVG or image with 3 groups
5. **Nav links**: Current implementation has different order - Figma shows: Каталог, Бренды, Комплектация, Проекты, О нас, Контакты
6. **Icons**: Use existing icon components or download from Figma
7. **Responsive**: Hide top bar on mobile, show hamburger menu

---

## Validation Checklist

- [x] Total height: 132px (44px + 88px)
- [x] Top bar: Dark background, white text
- [x] Phone numbers: 2 phones with icons
- [x] Utility links: 3 links (Доставка, Оплата, Блог)
- [x] Logo: 216×62px SVG component
- [x] Nav links: 6 links with 20px gap
- [x] Icons: 4 icons, 24×24px, 20px gap
- [x] Responsive: Mobile shows hamburger
- [x] Hover states: All interactive elements
- [x] Accessibility: Proper semantic HTML

---

## Implementation Status

✅ **Complete** (2026-03-13)

### Files Created/Updated
1. `app/static/images/logo.svg` - Full BELLEDAR logo SVG (216×62px)
2. `app/src/lib/components/icons/Logo.svelte` - SVG component with props
3. `app/src/lib/components/atoms/Logo.svelte` - Wrapper component with size presets
4. `app/src/lib/components/Header.svelte` - Uses Logo component
5. `app/src/lib/components/Footer.svelte` - Uses Logo component
6. `app/src/lib/components/icons/Logo.stories.svelte` - Storybook stories

### Visual Tests
- Header visual tests: 9/9 passed
- Type-check: ✅ 0 errors, 0 warnings

---

**Specification Date**: 2026-03-12  
**Implementation Date**: 2026-03-13  
**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-940
