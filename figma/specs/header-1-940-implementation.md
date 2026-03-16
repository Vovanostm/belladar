# Header Implementation - Figma Node 1:940

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-940  
**Component**: `app/src/lib/components/Header.svelte`  
**Status**: ✅ Implemented (March 12, 2026)

## Structure

The Header consists of two main sections:

### 1. Top Bar (44px height)
- **Background**: `#222` (dark gray)
- **Font**: Inter Regular, 12px, tracking -0.24px
- **Text color**: `rgba(255, 255, 255, 0.7)` with hover to `white`
- **Visibility**: Hidden on mobile (`lg:flex`)

**Left side - Phone numbers**:
- Two phone links with icon + text
- Gap: 10px between links
- Padding: 20px horizontal, 10px vertical
- Border radius: 50px (pill shape)
- Icon: 16×16px Phone icon

**Right side - Utility links**:
- Three text links: "Доставка", "Оплата", "Блог"
- Gap: 20px between links
- No background or border

### 2. Divider (1px)
- **Height**: 1px
- **Color**: `var(--color-divider)` (#e5e5e5)
- **Visibility**: Only shown when top bar is visible

### 3. Main Navigation (88px height)
- **Background**: Transparent
- **Font**: Inter Regular, 16px, tracking -0.32px
- **Border bottom**: 1px solid `var(--color-divider)`

**Left - Logo**:
- **Dimensions**: 216×61.714px (exact Figma spec)
- **Source**: `/images/logo.svg`
- **Hover**: Opacity 0.8 transition

**Center - Navigation links**:
- Six links: "Каталог", "Бренды", "Комплектация", "Проекты", "О нас", "Контакты"
- Gap: 20px between links
- Text color: Controlled by `theme` prop (white for dark theme, primary for light)
- Hover: Opacity 0.8 transition

**Right - Icon buttons**:
- Four icons: Search, Person, Heart, Cart
- Size: 24×24px each
- Gap: 20px between icons
- Text color: Controlled by `theme` prop
- Hover: Opacity 0.8 transition

**Mobile**:
- Logo on left
- Hamburger menu on right
- Top bar hidden
- Navigation and icons hidden (shown in mobile menu overlay)

## Design Tokens Used

```css
/* Colors */
--color-divider: #e5e5e5
--color-primary: #1c1c1c
--color-accent: #c78c55

/* Typography */
--font-family-secondary: 'Inter', system-ui, sans-serif
--tracking-xs: -0.24px (12px text)
--tracking-2xl-alt: -0.32px (16px text)

/* Spacing */
--space-5: 20px
--header-top-bar: 44px
--header-main-nav: 88px
--max-width-screen: 1440px
```

## Props Interface

```typescript
interface Props {
	showTopBar?: boolean;  // Default: true
	theme?: 'light' | 'dark';  // Default: 'light'
}
```

**Usage**:
- `theme="light"`: Dark text on light background (default, for standard pages)
- `theme="dark"`: White text on transparent background (for hero overlay)
- `showTopBar={false}`: Hide top bar (for mobile or simplified header)

## Svelte 5 Runes Features

- **State**: `let menuOpen = $state(false)` - Mobile menu toggle
- **Props**: `let { showTopBar = true, theme = 'light' }: Props = $props()`
- **Event handlers**: `onclick={toggleMenu}` - Modern Svelte 5 syntax

## Assets

- **Logo SVG**: `/images/logo.svg` (216×62px viewBox)
- **Icons**: Phone, Search, Person, Heart, Cart, Hamburger (all from `./icons/`)

## Responsive Behavior

**Desktop (≥1024px)**:
- Top bar visible (if `showTopBar={true}`)
- Full navigation links visible
- Icon buttons visible
- Hamburger hidden

**Mobile (<1024px)**:
- Top bar hidden
- Navigation links hidden
- Icon buttons hidden
- Hamburger visible
- Mobile menu overlay opens on hamburger click

## Accessibility

- **ARIA labels**: All icon buttons have descriptive labels
- **Semantic HTML**: `<header>`, `<nav>`, `<button>` elements
- **Keyboard navigation**: All interactive elements focusable
- **aria-expanded**: Mobile menu button indicates state

## Storybook Stories

1. **Default**: Full header with top bar, light theme
2. **Desktop (1440px)**: Explicit desktop viewport
3. **Mobile (375px)**: Explicit mobile viewport
4. **Without Top Bar**: Main nav only
5. **Dark Theme**: White text on dark background (hero overlay)

## Implementation Notes

- Uses SVG logo directly instead of Logo component for simplicity
- All spacing uses design tokens from `design-system.css`
- Font family applied via inline style to ensure Inter is used
- Theme prop controls text color for both nav links and icons
- Mobile menu component (`MobileMenu.svelte`) handles overlay state

## Validation

✅ Type checking passes (`pnpm run check`)  
✅ All design tokens properly referenced  
✅ Exact Figma dimensions preserved  
✅ Responsive breakpoints match design  
✅ Accessibility attributes present  
✅ Svelte 5 Runes patterns followed
