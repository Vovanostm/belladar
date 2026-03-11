# Requirements

**Project**: Belledar Marketplace  
**Version**: 1.0.0  
**Date**: 2026-03-12

---

## Functional Requirements

### FR-1: Furniture Catalog Display
**Priority**: P0 (must-have)  
**Description**: Display furniture products from Bitrix24 catalog with high-quality images, titles, prices, and specifications.  
**Rationale**: Core e-commerce function for furniture sales; without product display, no sales possible (see PROBLEM.md#desired-state).  
**Acceptance Criteria**:
- [ ] Catalog section on homepage shows featured furniture items in grid layout
- [ ] Product list page shows furniture from Bitrix24 with image, name, price
- [ ] Product detail page shows full description, image gallery, dimensions, materials, add-to-cart
- [ ] Products sync from Bitrix24 within 15 minutes of update
- [ ] Out-of-stock products display "Out of Stock" badge
- [ ] Product URLs are SEO-friendly slugs (e.g., `/catalog/product-name`)
- [ ] Products categorized by type (chairs, tables, sofas, decor, etc.)

**Related**: SPECS.md#spec-1, ARCHITECTURE.md#bitrix24-integration, DATA_MODEL.md#product-entity

---

### FR-2: Portfolio/Projects Section
**Priority**: P0 (must-have)  
**Description**: Showcase completed interior design projects with images, descriptions, and case studies.  
**Rationale**: Portfolio demonstrates studio capabilities and attracts design service clients; key differentiator from pure e-commerce.  
**Acceptance Criteria**:
- [ ] "Наши проекты" (Our Projects) section on homepage with project cards
- [ ] Each project card shows: image, title, brief description, "Подробнее" (More details) link
- [ ] Project detail page shows: full description, multiple images, design approach, furniture used
- [ ] Projects categorized by type (residential, commercial, etc.) or style (art deco, modern, etc.)
- [ ] Project URLs are SEO-friendly (e.g., `/projects/project-name`)
- [ ] Projects stored in CMS or Bitrix24 (TBD based on Bitrix24 capabilities)

**Related**: SPECS.md#spec-11, DATA_MODEL.md#project-entity

---

### FR-3: Category Navigation
**Priority**: P1 (should-have)  
**Description**: Organize furniture products into hierarchical categories synced from Bitrix24 sections.  
**Rationale**: Users need browsing structure for furniture types; category-based navigation is standard for furniture e-commerce.  
**Acceptance Criteria**:
- [ ] Navigation menu includes "Каталог" (Catalog) with furniture categories
- [ ] Category pages show products filtered by category (chairs, tables, sofas, decor)
- [ ] Subcategories supported if needed (e.g., Chairs → Office Chairs, Dining Chairs)
- [ ] Category URLs are SEO-friendly (e.g., `/catalog/chairs`)
- [ ] Breadcrumbs show category path on product pages

**Related**: SPECS.md#spec-2, DATA_MODEL.md#category-entity

---

### FR-4: Design Service Inquiry Form
**Priority**: P0 (must-have)  
**Description**: Contact form for custom design service inquiries with service type selection.  
**Rationale**: Primary lead generation for design services; converts portfolio viewers into clients.  
**Acceptance Criteria**:
- [ ] "Форма для связи" (Contact Form) section on homepage
- [ ] Form fields: Service Type (dropdown), Name, Phone, E-mail, Message
- [ ] "Send" button submits form
- [ ] Form validation (required fields, email format, phone format)
- [ ] Form submission sends notification to studio (email or Bitrix24 CRM)
- [ ] Success message after submission
- [ ] Form data stored in database or Bitrix24 CRM

**Related**: SPECS.md#spec-12, DATA_MODEL.md#inquiry-entity

---

### FR-5: Product Search
**Priority**: P1 (should-have)  
**Description**: Search bar for finding furniture products by name, category, or material.  
**Rationale**: Search improves product discovery; important for users who know what they want.  
**Acceptance Criteria**:
- [ ] Search bar in header: "Поиск по каталогу" (Search catalog)
- [ ] Autocomplete suggestions appear after 2 characters with 300ms debounce
- [ ] Search results display within 500ms (p95)
- [ ] Filters: price range, category, material, availability
- [ ] Sort options: relevance, price (low-high, high-low), newest
- [ ] Empty search shows fallback (featured products or categories)

**Related**: SPECS.md#spec-3, ARCHITECTURE.md#search-strategy

---

### FR-6: Shopping Cart
**Priority**: P0 (must-have)  
**Description**: Persistent cart with add/remove/update quantity, synced across tabs.  
**Rationale**: Cart persistence reduces abandonment; cross-tab sync prevents duplicate orders.  
**Acceptance Criteria**:
- [ ] Add to cart from product page or listing (quick-add)
- [ ] Cart badge shows item count in header
- [ ] Mini cart slide-out shows cart contents
- [ ] Cart persists in IndexedDB (offline-capable)
- [ ] Cart syncs across browser tabs via BroadcastChannel
- [ ] Logged-in users: cart syncs to server
- [ ] Cart displays subtotal, item prices, quantities

**Related**: SPECS.md#spec-4, DATA_MODEL.md#cart-entity, TEST_STRATEGY.md#cart-tests

---

### FR-7: Checkout Flow
**Priority**: P0 (must-have)  
**Description**: Checkout with address, payment method selection, order creation in Bitrix24.  
**Rationale**: Core revenue function; must integrate with Bitrix24 order management.  
**Acceptance Criteria**:
- [ ] Checkout page: address form, payment method selection
- [ ] Form validation (required fields, email format, phone format)
- [ ] Order summary shows items, subtotal, shipping (if applicable), total
- [ ] "Place Order" creates order in Bitrix24 via `sale.order.add`
- [ ] Order confirmation page with order number
- [ ] Email confirmation sent (via Bitrix24 or separate service)

**Related**: SPECS.md#spec-5, ARCHITECTURE.md#bitrix24-integration

---

### FR-8: Bitrix24 Catalog Integration
**Priority**: P0 (must-have)  
**Description**: Sync products, categories, prices from Bitrix24 REST API.  
**Rationale**: Bitrix24 is source of truth for catalog; integration is core requirement.  
**Acceptance Criteria**:
- [ ] Periodic sync (every 15–60 min) fetches products, categories, prices
- [ ] Incoming webhooks authenticate via secret code (no OAuth expiration)
- [ ] Sync handles product create, update, delete (soft delete in local DB)
- [ ] Sync handles product variants (parent product + offers)
- [ ] Sync logs errors for manual review
- [ ] On-demand product refresh if `synced_at` > 1 hour

**Related**: SPECS.md#spec-6, ARCHITECTURE.md#bitrix24-integration, DATA_MODEL.md#sync-strategy

---

### FR-9: BELLEDAR Brand Theming
**Priority**: P0 (must-have)  
**Description**: Implement BELLEDAR brand design system via CSS variables matching Figma design.  
**Rationale**: Brand consistency is critical for design studio credibility; Figma design defines visual identity.  
**Acceptance Criteria**:
- [ ] CSS variables defined in `@theme` directive (Tailwind v4) matching Figma design tokens
- [ ] Variables: `--color-primary`, `--color-secondary`, `--font-heading`, `--font-body`, `--spacing-*`
- [ ] Typography: Figma fonts implemented (check Figma for font families)
- [ ] Color palette: Figma colors extracted and applied
- [ ] Spacing/layout: Figma spacing system (check Figma for grid/spacing)
- [ ] Hero section styling: Large "BELLEDAR" text, "Студия мебели, декора и дизайна" subtitle
- [ ] "Заказать дизайн" (Order Design) CTA button styling

**Related**: SPECS.md#spec-7, ARCHITECTURE.md#theming, DATA_MODEL.md#theme-entity

---

### FR-10: Hero Section with CTA
**Priority**: P0 (must-have)  
**Description**: Prominent hero section on homepage showcasing BELLEDAR brand and design services.  
**Rationale**: First impression; communicates studio identity and primary service offering.  
**Acceptance Criteria**:
- [ ] Hero section with background image (furniture/interior design)
- [ ] Large "BELLEDAR" heading (typography from Figma)
- [ ] Subtitle: "Студия мебели, декора и дизайна" (Furniture, decor, and design studio)
- [ ] "Заказать дизайн" (Order Design) CTA button → links to contact form or inquiry page
- [ ] Responsive: scales gracefully from mobile to desktop
- [ ] Hero section is first content after header

**Related**: SPECS.md#spec-13, ARCHITECTURE.md#frontend

---

### FR-11: Navigation Menu Structure
**Priority**: P0 (must-have)  
**Description**: Implement navigation menu matching Figma design with studio-specific sections.  
**Rationale**: Navigation structure reflects dual nature: furniture e-commerce + design services.  
**Acceptance Criteria**:
- [ ] Top header: Phone numbers (2), Доставка (Delivery), Оплата (Payment), Блог (Blog)
- [ ] Main header: Logo, Search bar, Navigation links, User icons (profile, favorites, cart)
- [ ] Navigation links: Каталог (Catalog), Комплектация (Furnishing), Проекты (Projects), О нас (About), Контакты (Contacts)
- [ ] Mobile: Hamburger menu with same links
- [ ] Sticky header on scroll (optional)

**Related**: SPECS.md#spec-14, ARCHITECTURE.md#frontend

---

### FR-12: "Комплектация" (Furnishing) Section
**Priority**: P1 (should-have)  
**Description**: Section for complete room furnishing packages or design consultation services.  
**Rationale**: Differentiates from single-item sales; promotes full-service design approach.  
**Acceptance Criteria**:
- [ ] Dedicated page for "Комплектация" accessible from navigation
- [ ] Content TBD based on business model (room packages, consultation tiers, etc.)
- [ ] Integration with contact form for custom furnishing inquiries
- [ ] Can be CMS-managed content or static page

**Related**: SPECS.md#spec-15

---

### FR-13: User Authentication (Optional for MVP)
**Priority**: P2 (nice-to-have)  
**Description**: User login/registration for order history and saved cart.  
**Rationale**: Guest checkout sufficient for MVP; auth adds complexity.  
**Acceptance Criteria**:
- [ ] Login/register via email + password or social OAuth
- [ ] Logged-in users: cart syncs to server
- [ ] Order history page shows past orders
- [ ] Profile page: name, email, address management
- [ ] Password reset flow

**Related**: SPECS.md#spec-8, DATA_MODEL.md#user-entity

---

### FR-14: Product Variants (SKUs)
**Priority**: P1 (should-have)  
**Description**: Support products with variants (size, color, etc.) from Bitrix24 offers.  
**Rationale**: Many products have variants; required for apparel, electronics.  
**Acceptance Criteria**:
- [ ] Product detail page shows variant selector (dropdowns or swatches)
- [ ] Variant selection updates price, availability, image
- [ ] Add to cart includes selected variant
- [ ] Bitrix24 `catalog.product.offer` synced to `product_variants` table

**Related**: SPECS.md#spec-9, DATA_MODEL.md#product-variant-entity

---

### FR-15: Mobile-First Responsive Design
**Priority**: P0 (must-have)  
**Description**: Mobile-optimized UI with responsive breakpoints.  
**Rationale**: 60%+ traffic expected from mobile; mobile-first improves conversion.  
**Acceptance Criteria**:
- [ ] Design starts at 375px (mobile), scales to 1920px (desktop)
- [ ] Touch targets min 44×44px
- [ ] Bottom navigation on mobile (Home, Search, Cart, Account)
- [ ] Sticky search bar collapses to icon on scroll (mobile)
- [ ] Product images are responsive (srcset, lazy loading)

**Related**: SPECS.md#spec-10, ARCHITECTURE.md#frontend

---

## Non-Functional Requirements

### NFR-1: Performance
**Metric**: Page load time (LCP)  
**Target**: < 1.5s (p75), < 2.5s (p95)  
**Verification**: Lighthouse CI, RUM (Real User Monitoring)  
**Rationale**: Fast load improves conversion by 15–25%; Core Web Vitals affect SEO.  
**Related**: TEST_STRATEGY.md#performance-tests, ARCHITECTURE.md#caching

---

### NFR-2: SEO
**Metric**: Crawlability, indexability  
**Target**: All product/category pages crawlable; structured data (JSON-LD) for products  
**Verification**: Google Search Console, Lighthouse SEO score > 90  
**Rationale**: Organic search is primary traffic source for e-commerce.  
**Related**: ARCHITECTURE.md#ssr, SPECS.md#seo-specs

---

### NFR-3: Accessibility
**Metric**: WCAG 2.1 AA compliance  
**Target**: Lighthouse Accessibility score > 90; keyboard navigation; screen reader support  
**Verification**: Axe DevTools, manual testing with NVDA/VoiceOver  
**Rationale**: Legal requirement in many markets; improves UX for all users.  
**Related**: TEST_STRATEGY.md#accessibility-tests, SPECS.md#accessibility-specs

---

### NFR-4: Scalability
**Metric**: Catalog size, concurrent users  
**Target**: Support 1,000–10,000 products; 100 concurrent users (MVP)  
**Verification**: Load testing (k6, Artillery); database query performance  
**Rationale**: Catalog will grow; architecture must scale without rewrite.  
**Related**: ARCHITECTURE.md#scalability, DATA_MODEL.md#indexing

---

### NFR-5: Security
**Metric**: OWASP Top 10 compliance  
**Target**: No critical vulnerabilities; HTTPS only; secure Bitrix24 webhook handling  
**Verification**: OWASP ZAP scan, dependency audit (npm audit, Snyk)  
**Rationale**: E-commerce handles sensitive data (addresses, payment info).  
**Related**: ARCHITECTURE.md#security, TEST_STRATEGY.md#security-tests

---

### NFR-6: Availability
**Metric**: Uptime  
**Target**: 99.5% (< 3.6 hours downtime/month)  
**Verification**: Uptime monitoring (UptimeRobot, Pingdom)  
**Rationale**: Downtime = lost sales; 99.5% is industry standard for SMB e-commerce.  
**Related**: ARCHITECTURE.md#deployment

---

### NFR-7: Bitrix24 API Rate Limits
**Metric**: API calls per minute  
**Target**: Stay within Bitrix24 limits (typically 60 req/min for incoming webhooks)  
**Verification**: API call logging, rate limit monitoring  
**Rationale**: Exceeding limits causes sync failures; caching reduces API calls.  
**Related**: ARCHITECTURE.md#bitrix24-integration, DATA_MODEL.md#caching

---

## Out of Scope

- **Multi-vendor marketplace**: Single vendor (Belledar) only
- **Advanced analytics**: Basic Google Analytics; no custom dashboards
- **Customer reviews**: Future phase
- **Wishlist**: Future phase
- **Loyalty program**: Future phase
- **Multi-language**: Single language (Russian assumed); i18n future phase
- **Multi-currency**: Single currency from Bitrix24; future phase

---

## References

- [PROBLEM.md](./PROBLEM.md) - Problem statement and success metrics
- [SPECS.md](./SPECS.md) - Detailed behavioral specifications
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical implementation
- [DATA_MODEL.md](./DATA_MODEL.md) - Data structures and relationships
- [TEST_STRATEGY.md](./TEST_STRATEGY.md) - Validation approach
