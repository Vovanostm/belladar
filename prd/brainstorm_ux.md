# Belledar Marketplace — UX Approach Brainstorm

**Document Version**: 1.0  
**Date**: March 12, 2025  
**Context**: B2C marketplace, Bitrix24 catalog, SSR (Next.js 16), Figma design, theming support

---

## Assumptions (Flagged)

| Assumption | Impact | Validation Needed |
|------------|--------|-------------------|
| B2C single-vendor (no seller dashboard) | Simplifies flows; if multi-vendor, add seller persona & flows | Confirm business model |
| Bitrix24 API supports real-time search, filters, pagination | Affects discovery UX feasibility | API audit |
| White-label = brand colors + logo swap only | Theming scope affects design system depth | Stakeholder alignment |
| Target market: Russia/CIS (Belledar naming) | RTL not needed; Cyrillic typography matters | Market research |
| Primary device: mobile (60%+ traffic) | Mobile-first vs responsive decision | Analytics baseline |

---

## Approach 1: Search-First Discovery

**Name**: Search-First Discovery Hub

**Concept**: Search bar as the primary entry point. Homepage is a curated discovery feed with minimal navigation chrome. Users who know what they want type immediately; others browse trending/personalized tiles.

### User Flows

| Flow | Steps | Critical Path |
|------|-------|---------------|
| Search → Product → Add to Cart | 8 steps | Search → Results (300ms debounce) → Filter → Product detail → Add to Cart → Mini cart confirm → Continue shopping |
| Browse → Category → Product | 7 steps | Home → Category tile → Grid → Filter/Sort → Product → Add to Cart |
| Checkout → Payment | 6 steps | Cart icon → Full cart → Checkout → Address → Payment → Confirmation |
| Cart recovery (returning user) | 3 steps | Persistent cart badge → Click → Resume checkout |
| Admin (if applicable) | N/A | *Assumption: Admin not in scope for MVP* |

### Interaction Patterns

- **Sticky search bar**: Full-width, always visible; autocomplete with suggestions after 2 chars
- **Infinite scroll**: Product grid loads more on scroll; no pagination (reduces API calls)
- **Mini cart slide-out**: Right-side drawer; "Continue shopping" vs "Checkout" CTA
- **Optimistic add-to-cart**: Button shows checkmark immediately; cart count updates without server round-trip
- **Skeleton screens**: Product cards, search results, and product detail use skeleton placeholders

### Wireframe Descriptions

**Homepage**
- Full-width hero search bar (48px height, rounded corners)
- Below: 3–4 category tiles (e.g., "Electronics", "Fashion", "Home") in a horizontal scroll or grid
- "Trending" / "For You" product carousel (horizontal scroll, 4 visible cards)
- Footer: links, contact, legal
- *Figma note*: Define search bar as component with focus/empty/filled states; category tiles with hover; product cards with image, title, price, quick-add button

**Product Listing (Search/Category Results)**
- Sticky top: Search bar (collapsed to icon on scroll) + filter chips (horizontal scroll)
- Left sidebar (desktop): Filters (price range, brand, attributes) — collapsible on mobile
- Center: Product grid (3–4 columns desktop, 2 mobile); each card: image, title, price, rating, quick-add
- Sort dropdown: "Relevance", "Price low–high", "Newest"
- No footer pagination; infinite scroll only
- *Figma note*: Define filter states (active/inactive), card skeleton, grid breakpoints

**Product Detail Page**
- Breadcrumb: Home > Category > Product name
- Image gallery (main + thumbnails); zoom on hover
- Title, price, short description; add-to-cart quantity selector + primary CTA
- Tabs: Description, Specs, Reviews
- Related products carousel below
- *Figma note*: Define image gallery with zoom overlay; sticky add-to-cart block on scroll

**Cart (Mini + Full)**
- Mini cart: Slide-out from right; list of items; subtotal; "Continue shopping" (secondary); "Checkout" (primary)
- Full cart: Same list, editable quantities, remove; promo code field; subtotal; "Proceed to checkout"
- *Figma note*: Empty state for cart; loading state for cart sync

### Pros

- **Fast intent capture**: Users who know what they want reach products in 2–3 clicks
- **Reduced cognitive load**: Search-first aligns with Google/Amazon mental model
- **Lower bounce**: Real-time search (300ms debounce) feels responsive; reduces abandonment
- **Conversion**: Optimistic add-to-cart + persistent cart improve add-to-cart rate (est. +15–25% vs non-optimistic)

### Cons

- **Browse-heavy users**: May feel lost if they prefer category navigation
- **Empty search**: Requires strong fallback (trending, categories) to avoid dead-end
- **Accessibility**: Autocomplete must support keyboard nav and screen readers

### Accessibility Considerations

- Search input: `aria-label`, `aria-expanded` for suggestions, `aria-activedescendant` for highlighted suggestion
- Product grid: `role="list"`, `role="listitem"`; focus order follows visual order
- Mini cart: Focus trap when open; `aria-live` for cart count updates
- Skeleton screens: `aria-busy="true"` during load
- Target: WCAG 2.1 AA (contrast 4.5:1, focus indicators, skip links)

### Mobile Strategy

- **Mobile-first**: Design for 375px first; scale up to desktop
- **Adaptive**: Sticky search collapses to icon + full-screen search overlay on mobile
- **Touch targets**: Min 44×44px for buttons and links
- **Bottom nav**: Home, Search, Cart, Account (if applicable)

---

## Approach 2: Category-First Mega Menu

**Name**: Category-First Mega Menu Navigation

**Concept**: Traditional e-commerce navigation with prominent category hierarchy. Mega menu on hover/click reveals subcategories and featured products. Homepage showcases categories and promotions.

### User Flows

| Flow | Steps | Critical Path |
|------|-------|---------------|
| Category → Subcategory → Product | 9 steps | Home → Mega menu → Category → Subcategory → Grid → Filter → Product → Add to Cart |
| Promo banner → Product | 5 steps | Home → Banner click → Product/Collection → Add to Cart |
| Search (secondary) | 7 steps | Header search → Results → Product → Add to Cart |
| Checkout | 6 steps | Cart → Checkout → Address → Payment → Confirmation |
| Wishlist (if applicable) | 4 steps | Product → Heart → Wishlist page → Add to Cart |

### Interaction Patterns

- **Mega menu**: Hover/tap on "Shop" or category; dropdown with 3–4 columns (subcategories + featured products)
- **Grid/list toggle**: Product listing offers grid (default) and list view
- **Faceted filters**: Left sidebar with checkboxes, price slider; "Apply" or live-update
- **Full cart page**: Dedicated `/cart` page; no mini cart (or minimal badge only)
- **Breadcrumbs**: Always visible for orientation

### Wireframe Descriptions

**Homepage**
- Header: Logo (left), mega menu trigger "Shop" (center-left), search icon (center-right), cart icon, account
- Hero banner: Full-width promo (e.g., "Summer Sale 20%")
- Category grid: 6–8 category cards with image + label
- Featured products: 2 rows of 4 products each
- Newsletter signup strip
- Footer: Multi-column links
- *Figma note*: Mega menu as overlay component; define hover/focus states; category cards with aspect ratio 4:3

**Mega Menu (Overlay)**
- 4 columns: Women, Men, Kids, Home (example)
- Each column: 5–6 subcategory links; bottom: "Shop All [Category]"
- Right column: 2–3 featured product thumbnails with quick-add
- *Figma note*: Overlay with shadow; keyboard nav between columns

**Product Listing**
- Breadcrumb: Home > Category > Subcategory
- Left: Filters (collapsible accordions); "Clear all" link
- Center: Grid (4 cols) or list view; sort dropdown
- Pagination: Numbered (1, 2, 3 … Next)
- *Figma note*: Filter accordion states; active filter chips above grid

**Product Detail**
- Same as Approach 1; breadcrumb more prominent
- *Figma note*: Reuse product detail from Approach 1 with breadcrumb emphasis

**Cart (Full Page)**
- Table layout: Image, Product, Price, Qty, Subtotal, Remove
- Right sidebar: Order summary; promo code; "Proceed to checkout"
- *Figma note*: Empty cart state; loading state

### Pros

- **Familiar**: Matches Zalando, ASOS, large retail patterns
- **Discovery**: Category browsing suits users who don't know exact product
- **SEO**: Deep category URLs support crawlability
- **Brand control**: Promo banners and featured products drive merchandising

### Cons

- **More clicks to product**: 4–5 clicks vs 2–3 for search-first
- **Mega menu complexity**: Mobile requires different pattern (hamburger + accordion)
- **Filter overload**: Too many filters can paralyze users

### Accessibility Considerations

- Mega menu: `aria-haspopup`, `aria-expanded`; Escape to close; focus management on open
- Pagination: `aria-label` for "Page 2 of 10"; prev/next buttons
- Filters: `role="group"` for filter sections; `aria-checked` for checkboxes
- WCAG 2.1 AA: Focus order, keyboard nav, sufficient contrast

### Mobile Strategy

- **Responsive**: Same content, reflowed; mega menu becomes hamburger → full-screen menu with accordion categories
- **Bottom sheet**: Filters open as bottom sheet on mobile
- **Swipe**: Product image gallery supports swipe
- **Sticky header**: Collapsed to logo + cart on scroll

---

## Approach 3: PWA-First App-Like Experience

**Name**: PWA-First App-Like Experience

**Concept**: Maximize PWA patterns (Alibaba +76% conversion). Install prompt, offline cart, push notifications. UI feels like a native app: bottom nav, full-screen product views, gesture support.

### User Flows

| Flow | Steps | Critical Path |
|------|-------|---------------|
| Install PWA → Browse | 4 steps | Visit → Install prompt → Add to home → Open from home screen |
| Browse → Add to Cart (offline-capable) | 6 steps | Home → Category → Product → Add to Cart (cached) → Cart (local) → Sync when online |
| Push notification → Product | 3 steps | Notification tap → Product/Deal → Add to Cart |
| Checkout (online required) | 5 steps | Cart → Checkout → Address → Payment → Confirmation |
| Cross-tab cart sync | 1 step | Add in Tab A → Cart badge updates in Tab B (BroadcastChannel) |

### Interaction Patterns

- **Bottom navigation**: Home, Categories, Cart, Account; always visible
- **Pull-to-refresh**: Category and product lists support pull-to-refresh
- **Swipe gestures**: Product gallery swipe; cart item swipe-to-delete
- **Offline banner**: "You're offline. Cart saved. We'll sync when you're back."
- **Install banner**: Dismissible "Add to Home Screen" for first-time visitors (after engagement)

### Wireframe Descriptions

**Homepage (App Shell)**
- Top: Logo, search icon, cart badge
- Content: Hero carousel (swipeable); category icons (2 rows of 4); product feed (infinite scroll)
- Bottom nav: 4 icons with labels
- *Figma note*: Safe area for notch; bottom nav 56px height; define app shell as frame

**Product Detail (Full-Screen Feel)**
- Full-bleed image gallery; swipe between images
- Bottom sheet: Title, price, add-to-cart; tap to expand full description
- Floating cart button (if not in bottom nav)
- *Figma note*: Bottom sheet with drag handle; define collapsed/expanded states

**Cart**
- Full-screen cart; each item: image, title, qty stepper, price; swipe to delete
- Sticky footer: Subtotal + "Checkout"
- Offline indicator if applicable
- *Figma note*: Swipe-to-delete interaction note; empty state

**Install Prompt (Overlay)**
- Modal: "Add Belledar to your home screen for faster access"
- Device-specific illustration (iOS/Android)
- "Add" (primary) / "Not now" (secondary)
- *Figma note*: Component with iOS vs Android variants

### Pros

- **Conversion lift**: PWA installs correlate with +76% conversion (Alibaba benchmark)
- **Offline resilience**: Cart persists; reduces drop-off from connectivity issues
- **Cross-tab sync**: Reduces cart abandonment from multi-tab browsing
- **App-like feel**: Increases perceived quality and trust

### Cons

- **Install friction**: Users may ignore prompt; iOS PWA limitations (no push until 2023+)
- **Complexity**: Service worker, caching strategy, sync logic add dev cost
- **Desktop**: PWA patterns less impactful; may feel odd

### Accessibility Considerations

- Bottom nav: `role="navigation"`, `aria-label` for each item; ensure focus order
- Swipe: Provide button alternatives (e.g., "Delete" button for cart items)
- Offline banner: `aria-live="polite"` for status updates
- Install prompt: Focus trap; Escape to dismiss; not auto-blocking

### Mobile Strategy

- **Mobile-first, app-like**: Primary target; desktop gets responsive version
- **Adaptive**: Bottom nav on mobile; horizontal top nav on desktop
- **Touch-optimized**: 48px targets; swipe where appropriate
- **Safe areas**: Account for notch, home indicator

---

## Approach 4: Visual Discovery (Pinterest-Inspired)

**Name**: Visual Discovery Grid

**Concept**: Masonry or uniform grid of product images; minimal text until hover/tap. Strong visual hierarchy; "More like this" and "Similar" drive discovery. Suits fashion, home, lifestyle categories.

### User Flows

| Flow | Steps | Critical Path |
|------|-------|---------------|
| Scroll → Hover → Quick view → Add to Cart | 7 steps | Home grid → Hover card → Quick view modal → Add to Cart → Close |
| Click → Product → Add to Cart | 6 steps | Grid → Product page → Add to Cart |
| "Similar" → Product | 5 steps | Product → Similar carousel → Product → Add to Cart |
| Collection → Products | 6 steps | Collection tile → Grid → Filter → Product → Add to Cart |
| Checkout | 6 steps | Cart → Checkout → Address → Payment → Confirmation |

### Interaction Patterns

- **Masonry grid**: Pinterest-style staggered layout; images dominant
- **Quick view**: Hover (desktop) or long-press (mobile) opens modal with key info + add-to-cart
- **Infinite scroll**: No pagination; smooth loading
- **"Similar" / "More like this"**: On product page and in quick view
- **Collections**: Curated sets (e.g., "Summer Essentials"); click opens filtered grid

### Wireframe Descriptions

**Homepage**
- No traditional header; logo top-left; search (minimal); cart top-right
- Full-width masonry grid: mix of product images (varying heights); no category nav
- "Explore" or "Trending" as section labels
- *Figma note*: Masonry algorithm note (columns); image aspect ratios 1:1, 4:5, 1:1; hover overlay with quick-add

**Product Card (Grid)**
- Image fills card; on hover: overlay with product name, price, quick-add button
- Optional: heart icon for wishlist
- *Figma note*: Hover state; loading skeleton

**Quick View Modal**
- Centered modal: main image (left), title, price, 2–3 key specs, add-to-cart, "View full details" link
- "Similar" row below (4 thumbnails)
- *Figma note*: Modal overlay; focus trap; close button

**Product Detail**
- Large image gallery; minimal chrome
- Title, price, add-to-cart; "Similar" and "Complete the look" sections
- *Figma note*: Full-bleed aesthetic; related products carousel

**Cart**
- Mini cart or slide-out; image-heavy list
- *Figma note*: Same as Approach 1 mini cart

### Pros

- **Emotional engagement**: Visual-first suits aspirational categories
- **Discovery**: "Similar" reduces exit; increases cross-sell
- **Differentiation**: Stands out vs text-heavy competitors
- **Shareability**: Visual content more shareable on social

### Cons

- **Accessibility**: Image-heavy; alt text and structure critical
- **Performance**: Many images; lazy loading and responsive images essential
- **Search users**: May feel slow if they want text search
- **Bitrix24**: Assumes rich product imagery; may need fallbacks

### Accessibility Considerations

- Grid: `role="list"`; each card `role="listitem"`; ensure logical order
- Quick view: Must be keyboard-accessible; focus management; `aria-modal`
- Images: Descriptive `alt`; avoid "image of product" generic text
- Hover-only actions: Provide tap/click alternative; no hover-only critical actions

### Mobile Strategy

- **Responsive masonry**: 2 columns mobile; 3–4 desktop
- **Long-press for quick view**: Or tap to product page (faster)
- **Swipe galleries**: Product images swipeable
- **Mobile-first**: Grid works well on small screens

---

## Approach 5: Hybrid Adaptive (Persona-Smart)

**Name**: Hybrid Adaptive Experience

**Concept**: Adapt UI based on user behavior and context. First visit: category-first homepage. Returning with search history: search bar prominent. Cart abandoners: persistent cart reminder. Combines best of Approaches 1–4 with smart defaults.

### User Flows

| Flow | Steps | Critical Path |
|------|-------|---------------|
| First visit → Browse | 8 steps | Home (category-first) → Category → Grid → Product → Add to Cart |
| Returning (search history) → Search | 6 steps | Home (search prominent) → Type → Results → Product → Add to Cart |
| Cart abandoner return | 4 steps | Home (cart reminder banner) → Cart → Checkout |
| Checkout | 6 steps | Cart → Checkout → Address → Payment → Confirmation |
| Theme/brand switch | 2 steps | Theme selector → Apply (if white-label) |

### Interaction Patterns

- **Adaptive homepage**: Layout A (category tiles) vs Layout B (search + trending) based on cookie/session
- **Persistent cart reminder**: Dismissible banner "You have 3 items in your cart" for abandoners
- **Smart search**: Recent searches; popular suggestions; personalized "For you"
- **Theme switcher**: In header or footer; instant apply (CSS variables)
- **Unified cart**: Mini cart + full page; cross-tab sync

### Wireframe Descriptions

**Homepage (Variant A — New User)**
- Category-first layout (like Approach 2)
- Search bar present but not dominant
- *Figma note*: Same as Approach 2 homepage

**Homepage (Variant B — Returning/Search User)**
- Search bar larger; recent searches below
- "Continue shopping" if cart has items
- *Figma note*: Variant component; conditional visibility

**Cart Reminder Banner**
- Full-width strip below header: "You have 3 items in your cart. [View Cart] [Dismiss]"
- *Figma note*: Dismissible state; sticky or inline

**Theme Switcher**
- Dropdown or icon: "Brand A", "Brand B" (white-label); or "Light/Dark" (if single brand)
- *Figma note*: Define theme tokens; color swatches per theme

**Product Listing & Detail**
- Same as Approach 1; filters and search consistent
- *Figma note*: Reuse from Approach 1

### Pros

- **Personalization**: Reduces friction for different user types
- **Recovery**: Cart reminder can reclaim 10–15% of abandoners
- **Flexibility**: Single codebase serves multiple personas
- **Theming**: Native support for white-label; consistent UX across brands

### Cons

- **Complexity**: More states to design and test
- **Privacy**: Behavior-based adaptation may need consent (GDPR)
- **Consistency**: Users may find layout changes confusing
- **Implementation**: Requires analytics and session logic

### Accessibility Considerations

- Adaptive content: Ensure both variants are accessible; no critical info only in one variant
- Cart banner: `aria-live` for dynamic content; dismissible with keyboard
- Theme switcher: `aria-pressed` or `aria-selected` for active theme; respect `prefers-color-scheme`
- WCAG 2.1 AA: All variants must comply

### Mobile Strategy

- **Responsive + adaptive**: Same breakpoints; layout adapts by persona and viewport
- **Mobile-first**: Base design on mobile; enhance for desktop
- **Touch**: All interactive elements 44px min

---

## Summary Matrix

| Approach | Best For | Complexity | Mobile | Accessibility | Theming |
|----------|----------|------------|--------|---------------|---------|
| 1. Search-First | Intent-driven buyers | Medium | Mobile-first | Strong | Easy |
| 2. Category-First | Browse-heavy, traditional | Medium | Responsive | Strong | Easy |
| 3. PWA-First | Conversion, retention | High | App-like | Good | Medium |
| 4. Visual Discovery | Fashion, lifestyle | Medium | Responsive | Careful | Easy |
| 5. Hybrid Adaptive | Multi-persona, white-label | High | Adaptive | Strong | Native |

---

## Recommendation Framework

**Choose Approach 1** if: Primary users know what they want; Bitrix24 search is robust; speed of discovery matters.

**Choose Approach 2** if: Catalog is category-heavy; merchandising and promos are key; familiar patterns preferred.

**Choose Approach 3** if: Conversion and retention are top KPIs; mobile traffic >60%; PWA investment justified.

**Choose Approach 4** if: Product categories are highly visual (fashion, home); differentiation is a goal.

**Choose Approach 5** if: White-label/multi-brand is confirmed; user base is heterogeneous; resources allow personalization.

---

## Next Steps

1. **Validate assumptions** with stakeholders and Bitrix24 API review.
2. **Create Figma design system** with components from chosen approach(es).
3. **Prototype key flows** (search, category→product, cart, checkout) for usability testing.
4. **Define theme tokens** (colors, typography, spacing) for white-label support.
5. **Accessibility audit** of wireframes before development.
