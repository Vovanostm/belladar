# Behavioral Specifications

**Project**: Belledar Marketplace  
**Version**: 1.0.0  
**Date**: 2026-03-12

---

## Spec-1: Product Catalog Display

**Requirement**: FR-1 from REQUIREMENTS.md  
**Confidence**: 85% — Bitrix24 API structure validated via research; product display is standard e-commerce pattern.

### Scenario 1.1: Product List Page (Happy Path)

```
GIVEN user navigates to /products or /category/electronics
  AND Bitrix24 catalog has 50 products in category
  AND products synced within last 15 minutes
WHEN page loads
THEN display grid of products (3–4 columns desktop, 2 mobile)
  AND each product card shows: image, name, price, "Add to Cart" button
  AND products load within 2s (LCP < 1.5s target)
  AND out-of-stock products show "Out of Stock" badge (no add-to-cart)
```

### Scenario 1.2: Product Detail Page (Happy Path)

```
GIVEN user clicks product card or navigates to /product/product-slug
  AND product exists in database with bitrix_id = 12345
WHEN page loads
THEN display product detail with:
  - Image gallery (main image + thumbnails, zoom on hover)
  - Title, price, short description
  - Add to cart: quantity selector (default 1) + "Add to Cart" button
  - Tabs: Description, Specs, Reviews (if applicable)
  - Breadcrumb: Home > Category > Product Name
  AND page loads within 2s (SSR + ISR)
```

### Scenario 1.3: Product Not Found

```
GIVEN user navigates to /product/nonexistent-slug
  AND slug does not exist in database
WHEN page loads
THEN display 404 page with:
  - "Product not found" message
  - Link to homepage or search
  - Suggested products (trending or category-based)
```

### Scenario 1.4: Product Sync Staleness

```
GIVEN product last synced 2 hours ago (synced_at = now - 2h)
  AND product detail page requested
WHEN page loads
THEN trigger background refresh from Bitrix24 (async)
  AND display cached product data immediately
  AND update page on next visit after refresh completes
```

### Edge Cases

- **No image**: Display placeholder image
- **Price = 0 or NULL**: Display "Contact for price"
- **Very long product name**: Truncate to 100 chars with ellipsis in card; full name on detail page

**Test Data Requirements**:
- Product with all fields populated (image, name, price, description, specs)
- Product with missing image
- Product with price = 0
- Out-of-stock product (quantity = 0 or status = inactive)

**Related**: REQUIREMENTS.md#FR-1, DATA_MODEL.md#product-entity, TEST_STRATEGY.md#product-tests

---

## Spec-2: Category Navigation

**Requirement**: FR-2 from REQUIREMENTS.md  
**Confidence**: 80% — Bitrix24 section hierarchy standard; category navigation is well-established pattern.

### Scenario 2.1: Category Tree Display

```
GIVEN Bitrix24 has category tree:
  - Electronics (parent)
    - Phones (child)
    - Laptops (child)
  - Fashion (parent)
WHEN user views homepage or navigation menu
THEN display category tree with:
  - Top-level categories visible
  - Subcategories expandable (accordion or mega menu)
  - Category links: /category/electronics, /category/phones
```

### Scenario 2.2: Category Page with Products

```
GIVEN user navigates to /category/electronics
  AND category has 30 products
WHEN page loads
THEN display:
  - Category name as H1
  - Breadcrumb: Home > Electronics
  - Product grid (same as Spec-1.1)
  - Filters: price range, availability (if applicable)
  - Sort: relevance, price (low-high, high-low)
  AND page loads within 2s (ISR)
```

### Scenario 2.3: Empty Category

```
GIVEN user navigates to /category/empty-category
  AND category has 0 products
WHEN page loads
THEN display:
  - "No products found in this category"
  - Link to browse other categories
  - Suggested products from parent category or trending
```

### Edge Cases

- **Category with 1000+ products**: Paginate (50 per page) or infinite scroll
- **Deleted category in Bitrix24**: Soft delete in DB; return 404 or redirect to parent

**Test Data Requirements**:
- Category tree with 2–3 levels
- Category with 0 products
- Category with 100+ products

**Related**: REQUIREMENTS.md#FR-2, DATA_MODEL.md#category-entity

---

## Spec-3: Product Search

**Requirement**: FR-3 from REQUIREMENTS.md  
**Confidence**: 75% — Search implementation depends on chosen strategy (DB full-text vs Algolia); 300ms debounce is standard.

### Scenario 3.1: Search with Autocomplete

```
GIVEN user types "laptop" in search bar
  AND waits 300ms (debounce)
WHEN autocomplete triggers
THEN display dropdown with:
  - Top 5 matching products (name, image, price)
  - "See all results for 'laptop'" link
  AND autocomplete appears within 500ms (p95)
```

### Scenario 3.2: Search Results Page

```
GIVEN user submits search query "laptop" or clicks "See all results"
WHEN search results page loads
THEN display:
  - Search query in H1: "Results for 'laptop'"
  - Product grid (same as Spec-1.1)
  - Filters: price range, category, availability
  - Sort: relevance (default), price, newest
  - Result count: "Showing 15 results"
  AND page loads within 1s
```

### Scenario 3.3: Empty Search Results

```
GIVEN user searches for "xyz123nonexistent"
  AND no products match
WHEN search results page loads
THEN display:
  - "No results found for 'xyz123nonexistent'"
  - Suggested searches or trending products
  - Link to browse categories
```

### Scenario 3.4: Search with Filters

```
GIVEN user searches "laptop"
  AND applies filter: price range 500–1000, category = Electronics
WHEN filter applied
THEN update results to show only products matching:
  - Name contains "laptop"
  - Price between 500 and 1000
  - Category = Electronics
  AND update URL: /search?q=laptop&price_min=500&price_max=1000&category=electronics
```

### Edge Cases

- **Search query < 2 chars**: No autocomplete; wait for 2+ chars
- **Special characters in query**: Sanitize; escape SQL/search syntax
- **Typo tolerance**: If using Algolia, typos handled automatically; if DB full-text, no typo tolerance (future enhancement)

**Test Data Requirements**:
- Products with names: "Laptop Dell XPS", "Laptop HP", "Phone Samsung"
- Search queries: "laptop", "lap", "xyz123", "laptop hp"

**Related**: REQUIREMENTS.md#FR-3, ARCHITECTURE.md#search-strategy

---

## Spec-4: Shopping Cart

**Requirement**: FR-4 from REQUIREMENTS.md  
**Confidence**: 90% — Cart persistence via IndexedDB is well-documented; cross-tab sync via BroadcastChannel is standard.

### Scenario 4.1: Add to Cart (Optimistic UI)

```
GIVEN user on product detail page for "Laptop Dell XPS" (product_id = 123)
  AND cart is empty
WHEN user clicks "Add to Cart"
THEN immediately:
  - Show checkmark on button (optimistic)
  - Update cart badge: 1 item
  - Save to IndexedDB: {product_id: 123, quantity: 1, price: 999}
  AND asynchronously (if logged in):
  - POST /api/cart with cart data
  - Sync to server
```

### Scenario 4.2: Mini Cart Display

```
GIVEN user has 2 items in cart
WHEN user clicks cart icon in header
THEN slide-out mini cart from right with:
  - List of items: image, name, quantity, price
  - Subtotal
  - "Continue Shopping" (secondary button, closes mini cart)
  - "Checkout" (primary button, navigates to /checkout)
```

### Scenario 4.3: Update Quantity in Cart

```
GIVEN user has "Laptop Dell XPS" (qty 1) in cart
WHEN user changes quantity to 3 in mini cart or cart page
THEN update:
  - IndexedDB: quantity = 3
  - Subtotal recalculated
  - Cart badge: 3 items (if 3 total items)
  AND sync to server (if logged in)
```

### Scenario 4.4: Remove from Cart

```
GIVEN user has "Laptop Dell XPS" in cart
WHEN user clicks "Remove" or swipe-to-delete (mobile)
THEN remove item from:
  - IndexedDB
  - UI (animate out)
  - Update cart badge
  AND sync to server (if logged in)
```

### Scenario 4.5: Cross-Tab Cart Sync

```
GIVEN user has cart open in Tab A
  AND user adds item in Tab B
WHEN item added in Tab B
THEN Tab A cart badge updates via BroadcastChannel
  AND mini cart refreshes if open
```

### Scenario 4.6: Offline Cart Persistence

```
GIVEN user offline (no network)
WHEN user adds items to cart
THEN save to IndexedDB
  AND display "Offline — Cart saved locally" banner
  AND when online, sync to server (background sync)
```

### Edge Cases

- **Cart with 100+ items**: Paginate or warn user
- **Product price changed since added to cart**: Show "Price updated" message; use current price at checkout
- **Product out of stock after added to cart**: Show "Out of stock" in cart; prevent checkout

**Test Data Requirements**:
- Cart with 0, 1, 5, 100 items
- Product price change scenario
- Offline/online network toggle

**Related**: REQUIREMENTS.md#FR-4, DATA_MODEL.md#cart-entity, TEST_STRATEGY.md#cart-tests

---

## Spec-5: Checkout Flow

**Requirement**: FR-5 from REQUIREMENTS.md  
**Confidence**: 80% — Bitrix24 `sale.order.add` API validated; checkout flow is standard but payment integration TBD.

### Scenario 5.1: Checkout Form Validation

```
GIVEN user on /checkout with 2 items in cart
WHEN user submits form with missing required fields (e.g., email, address)
THEN display validation errors:
  - Inline error below each invalid field
  - "Email is required"
  - "Address is required"
  AND prevent form submission
```

### Scenario 5.2: Order Creation (Happy Path)

```
GIVEN user on /checkout with valid form data:
  - Email: user@example.com
  - Address: 123 Main St, City, ZIP
  - Payment method: Cash on Delivery (or future: Stripe)
WHEN user clicks "Place Order"
THEN:
  1. Validate form (client-side + server-side)
  2. POST /api/checkout with order data
  3. BFF calls Bitrix24 sale.order.add with:
     - USER_ID (guest or logged-in user)
     - Basket items (product IDs, quantities, prices)
     - Delivery address
  4. Bitrix24 returns order_id = 456
  5. Save order to local DB: {id: uuid, bitrix_order_id: 456, status: pending}
  6. Clear cart (IndexedDB + server)
  7. Redirect to /order/confirmation/[order_id]
  AND display order confirmation with order number
```

### Scenario 5.3: Bitrix24 API Failure

```
GIVEN user submits checkout form
  AND Bitrix24 API returns 500 error or timeout
WHEN order creation fails
THEN display error message:
  - "Order could not be placed. Please try again."
  - Log error to Sentry
  - Retry logic (exponential backoff, max 3 retries)
  AND do NOT clear cart (user can retry)
```

### Scenario 5.4: Order Confirmation Page

```
GIVEN order successfully created with order_id = 456
WHEN user lands on /order/confirmation/456
THEN display:
  - "Thank you for your order!"
  - Order number: #456
  - Order summary: items, total, delivery address
  - "Continue Shopping" link
  - Email confirmation sent (via Bitrix24 or separate service)
```

### Edge Cases

- **Cart empty at checkout**: Redirect to /cart with message "Your cart is empty"
- **Product out of stock during checkout**: Show error; remove out-of-stock items from cart
- **Duplicate order submission**: Idempotency key (order ID or session ID) prevents duplicate Bitrix24 orders

**Test Data Requirements**:
- Valid checkout form data
- Invalid form data (missing fields, invalid email)
- Bitrix24 API mock (success, failure, timeout)

**Related**: REQUIREMENTS.md#FR-5, ARCHITECTURE.md#bitrix24-integration, TEST_STRATEGY.md#checkout-tests

---

## Spec-6: Bitrix24 Catalog Sync

**Requirement**: FR-6 from REQUIREMENTS.md  
**Confidence**: 75% — Bitrix24 REST API structure validated; sync job complexity depends on catalog size and webhook availability.

### Scenario 6.1: Periodic Sync (Happy Path)

```
GIVEN sync job runs every 15 minutes (cron)
  AND Bitrix24 catalog has 500 products, 20 categories
WHEN sync job executes
THEN:
  1. Call catalog.product.list (paginated, 50 per page)
  2. For each product:
     - If bitrix_id exists in DB: UPDATE (name, price, synced_at)
     - If bitrix_id not in DB: INSERT
  3. Call catalog.section.list for categories
  4. Update categories table
  5. Log sync completion: {synced_at, products_updated: 500, categories_updated: 20}
  AND sync completes within 5 minutes
```

### Scenario 6.2: Product Deleted in Bitrix24

```
GIVEN product bitrix_id = 999 exists in local DB
  AND product deleted in Bitrix24 (not in catalog.product.list)
WHEN sync job runs
THEN soft delete product:
  - Set status = 'deleted' or 'inactive'
  - Do NOT hard delete (preserve order history)
  AND product no longer appears in catalog
```

### Scenario 6.3: Webhook-Based Incremental Sync (Optional)

```
GIVEN Bitrix24 outbound webhook configured for CATALOG.PRODUCT.ON.UPDATE
  AND product bitrix_id = 123 updated in Bitrix24
WHEN webhook POST /api/webhooks/bitrix with payload {event: "CATALOG.PRODUCT.ON.UPDATE", product_id: 123}
THEN:
  1. Validate webhook secret
  2. Fetch product details: catalog.product.get(123)
  3. Update local DB: products WHERE bitrix_id = 123
  4. Invalidate cache: Redis key product:hot:123
  5. Trigger ISR revalidation for /product/[slug]
  AND product updated within 1 minute
```

### Scenario 6.4: Sync Job Failure

```
GIVEN sync job runs
  AND Bitrix24 API returns 500 error on page 3 of 10
WHEN error occurs
THEN:
  - Log error: {error: "Bitrix24 API 500", page: 3, timestamp}
  - Retry page 3 (exponential backoff, max 3 retries)
  - If retries fail: skip page 3, continue with page 4
  - Send alert (email, Slack) if > 10% of products fail
  AND sync completes with partial data
```

### Edge Cases

- **Bitrix24 rate limit (429)**: Pause sync; wait 60s; resume
- **Product with variants (parent + offers)**: Sync parent to `products`; sync offers to `product_variants`
- **Price changes**: Update `products.price` or `product_variants.price`; no price history (future enhancement)

**Test Data Requirements**:
- Bitrix24 API mock with 500 products, 20 categories
- Webhook payload samples
- API error scenarios (500, 429, timeout)

**Related**: REQUIREMENTS.md#FR-6, ARCHITECTURE.md#bitrix24-integration, DATA_MODEL.md#sync-strategy

---

## Spec-7: Theming with CSS Variables

**Requirement**: FR-7 from REQUIREMENTS.md  
**Confidence**: 85% — Tailwind v4 `@theme` directive validated via research; CSS variable theming is standard.

### Scenario 7.1: Default Theme Applied

```
GIVEN no theme override configured
WHEN user visits site
THEN apply default theme from `@theme` directive:
  - --color-primary: #3B82F6 (blue)
  - --color-secondary: #10B981 (green)
  - --font-heading: "Inter", sans-serif
  - --font-body: "Inter", sans-serif
  AND all components use CSS variables (e.g., bg-primary → var(--color-primary))
```

### Scenario 7.2: Theme Override (White-Label)

```
GIVEN tenant "BrandA" has theme config in database:
  {
    "primaryColor": "#FF5733",
    "secondaryColor": "#C70039",
    "fontHeading": "Roboto",
    "fontBody": "Open Sans"
  }
WHEN user visits BrandA domain (e.g., branda.belledar.com)
THEN apply theme override:
  - Inject CSS: :root { --color-primary: #FF5733; ... }
  - All components update without reload
  AND theme persists across navigation
```

### Scenario 7.3: Theme Switcher (Optional)

```
GIVEN theme switcher in header/footer
  AND themes: "Light", "Dark", "BrandA"
WHEN user selects "Dark"
THEN:
  - Update :root CSS variables for dark theme
  - Save preference to localStorage
  - Apply immediately (no page reload)
  AND theme persists on next visit
```

### Edge Cases

- **Missing theme config**: Fall back to default theme
- **Invalid color values**: Validate hex/rgb; reject invalid; log warning

**Test Data Requirements**:
- Default theme config
- Theme override config (BrandA, BrandB)
- Theme switcher UI

**Related**: REQUIREMENTS.md#FR-7, ARCHITECTURE.md#theming, DATA_MODEL.md#theme-entity

---

## Spec-8: User Authentication (Optional for MVP)

**Requirement**: FR-8 from REQUIREMENTS.md  
**Confidence**: 70% — Auth is P2 (nice-to-have); implementation depends on chosen provider (NextAuth, Clerk, Supabase Auth).

### Scenario 8.1: User Registration

```
GIVEN user on /register
WHEN user submits form with email, password, name
THEN:
  1. Validate email format, password strength (min 8 chars)
  2. Hash password (bcrypt or Argon2)
  3. Insert user to database: {id, email, name, password_hash}
  4. Send verification email (optional)
  5. Redirect to /login or auto-login
```

### Scenario 8.2: User Login

```
GIVEN user on /login
WHEN user submits email + password
THEN:
  1. Validate credentials
  2. Create session (JWT or session cookie)
  3. Redirect to /account or previous page
  AND logged-in state persists across pages
```

### Scenario 8.3: Cart Sync for Logged-In User

```
GIVEN guest user has 3 items in IndexedDB cart
  AND user logs in
WHEN login completes
THEN:
  1. Fetch server-side cart (if exists)
  2. Merge IndexedDB cart + server cart (union, prefer IndexedDB for conflicts)
  3. POST /api/cart to sync merged cart to server
  4. Update IndexedDB with merged cart
  AND cart badge reflects merged total
```

### Edge Cases

- **Email already exists**: Show error "Email already registered"
- **Invalid credentials**: Show error "Invalid email or password"
- **Session expiration**: Redirect to /login; preserve cart in IndexedDB

**Test Data Requirements**:
- Valid/invalid registration data
- Valid/invalid login credentials
- Cart merge scenarios (empty server cart, conflicting items)

**Related**: REQUIREMENTS.md#FR-8, DATA_MODEL.md#user-entity

---

## Spec-9: Product Variants (SKUs)

**Requirement**: FR-9 from REQUIREMENTS.md  
**Confidence**: 80% — Bitrix24 `catalog.product.offer` API validated; variant selector is standard e-commerce pattern.

### Scenario 9.1: Product with Variants Display

```
GIVEN product "T-Shirt" has variants:
  - Small, Red, $20, in stock
  - Medium, Blue, $22, in stock
  - Large, Red, $24, out of stock
WHEN user views product detail page
THEN display:
  - Variant selectors: Size (dropdown), Color (swatches)
  - Default: first available variant (Small, Red)
  - Price: $20 (updates on variant change)
  - "Add to Cart" enabled
```

### Scenario 9.2: Variant Selection Updates Price and Availability

```
GIVEN user on product detail page with variant "Small, Red" selected
WHEN user selects "Large, Red"
THEN:
  - Price updates: $20 → $24
  - Availability updates: "Out of Stock" badge shown
  - "Add to Cart" button disabled
  - Image updates (if variant has unique image)
```

### Scenario 9.3: Add Variant to Cart

```
GIVEN user selects variant "Medium, Blue" ($22)
WHEN user clicks "Add to Cart"
THEN save to cart:
  - product_id: parent product ID
  - product_variant_id: variant ID (bitrix_offer_id)
  - quantity: 1
  - price: $22
  AND cart displays "T-Shirt (Medium, Blue)"
```

### Edge Cases

- **All variants out of stock**: Disable "Add to Cart"; show "Notify me when available" (future)
- **Variant with no image**: Use parent product image
- **Variant price = 0**: Display "Contact for price"

**Test Data Requirements**:
- Product with 2–3 variants (different sizes, colors)
- Variant with out-of-stock status
- Variant with unique image

**Related**: REQUIREMENTS.md#FR-9, DATA_MODEL.md#product-variant-entity

---

## Spec-10: Mobile-First Responsive Design

**Requirement**: FR-10 from REQUIREMENTS.md  
**Confidence**: 90% — Responsive design is well-established; Tailwind v4 breakpoints standard.

### Scenario 10.1: Mobile Layout (375px)

```
GIVEN user on mobile device (viewport 375px)
WHEN user views homepage
THEN display:
  - Logo (top-left), search icon (top-right), cart badge (top-right)
  - Bottom navigation: Home, Search, Cart, Account (56px height)
  - Product grid: 2 columns
  - Category tiles: horizontal scroll
  - Touch targets: min 44×44px
```

### Scenario 10.2: Tablet Layout (768px)

```
GIVEN user on tablet (viewport 768px)
WHEN user views homepage
THEN display:
  - Header: logo, search bar (expanded), cart, account
  - Product grid: 3 columns
  - Category tiles: 2 rows of 4
  - No bottom navigation (use header only)
```

### Scenario 10.3: Desktop Layout (1920px)

```
GIVEN user on desktop (viewport 1920px)
WHEN user views homepage
THEN display:
  - Header: logo, mega menu, search bar, cart, account
  - Product grid: 4 columns
  - Category tiles: 2 rows of 6
  - Max content width: 1440px (centered)
```

### Scenario 10.4: Image Responsiveness

```
GIVEN product image URL from Bitrix24
WHEN image loads on mobile (375px)
THEN serve optimized image:
  - srcset: 375w, 768w, 1920w
  - sizes: (max-width: 768px) 100vw, 50vw
  - Lazy loading: loading="lazy"
  - Format: WebP with JPEG fallback
```

### Edge Cases

- **Very small viewport (< 320px)**: Graceful degradation; minimum 320px support
- **Very large viewport (> 2560px)**: Max content width 1440px; no horizontal scroll

**Test Data Requirements**:
- Test on viewports: 375px, 768px, 1024px, 1920px
- Test touch interactions (tap, swipe)

**Related**: REQUIREMENTS.md#FR-10, ARCHITECTURE.md#frontend

---

## References

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Functional requirements
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical implementation
- [DATA_MODEL.md](./DATA_MODEL.md) - Entity schemas
- [TEST_STRATEGY.md](./TEST_STRATEGY.md) - Test coverage plan
