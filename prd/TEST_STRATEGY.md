# Test Strategy

**Project**: Belledar Marketplace  
**Version**: 1.0.0  
**Date**: 2026-03-12

---

## Test Pyramid

| Level | Coverage | Tools | Execution Time |
|-------|----------|-------|----------------|
| E2E | 15–20% | Playwright | < 5min per suite |
| Integration | 30–40% | Vitest, Supertest | < 2min per suite |
| Unit | 50–60% | Vitest, React Testing Library | < 30s per suite |

---

## Test Suites

### Suite: Furniture Catalog Display
**Covers**: SPECS.md#spec-1, REQUIREMENTS.md#FR-1  
**Type**: E2E + Integration  
**Priority**: P0

**Test cases**:
- [ ] Homepage displays catalog section with furniture items
- [ ] Product list page loads products from Bitrix24
- [ ] Product detail page shows image gallery, description, add-to-cart
- [ ] Out-of-stock products show "Out of Stock" badge
- [ ] Product URLs are SEO-friendly slugs

**Fixtures needed**:
- Bitrix24 mock: 50 furniture products (chairs, tables, sofas)
- Product images (mock URLs or test images)

**Related**: SPECS.md#spec-1

---

### Suite: Portfolio/Projects Section
**Covers**: SPECS.md#spec-11, REQUIREMENTS.md#FR-2  
**Type**: E2E + Integration  
**Priority**: P0

**Test cases**:
- [ ] Homepage displays "Наши проекты" section with project cards
- [ ] Project cards show image, title, description, "Подробнее" link
- [ ] Project detail page loads with full description and images
- [ ] Project URLs are SEO-friendly
- [ ] Projects load from CMS or Bitrix24

**Fixtures needed**:
- 5–10 sample projects with images and descriptions

**Related**: SPECS.md#spec-11

---

### Suite: Design Service Inquiry Form
**Covers**: SPECS.md#spec-12, REQUIREMENTS.md#FR-4  
**Type**: E2E + Integration  
**Priority**: P0

**Test cases**:
- [ ] Contact form displays with all fields (Service Type, Name, Phone, E-mail, Message)
- [ ] Form validation works (required fields, email format, phone format)
- [ ] Form submission sends data to backend
- [ ] Success message displays after submission
- [ ] Form data stored in database or sent to Bitrix24 CRM
- [ ] Email notification sent to studio

**Fixtures needed**:
- Valid/invalid form data
- Email service mock

**Related**: SPECS.md#spec-12

---

### Suite: Shopping Cart
**Covers**: SPECS.md#spec-4, REQUIREMENTS.md#FR-6  
**Type**: E2E + Integration + Unit  
**Priority**: P0

**Test cases**:
- [ ] Add to cart from product page (optimistic UI)
- [ ] Cart badge updates with item count
- [ ] Mini cart displays items with image, name, quantity, price
- [ ] Update quantity in cart
- [ ] Remove item from cart
- [ ] Cross-tab cart sync (BroadcastChannel)
- [ ] Offline cart persistence (IndexedDB)
- [ ] Server sync for logged-in users

**Fixtures needed**:
- Cart with 0, 1, 5 items
- Offline/online network toggle

**Related**: SPECS.md#spec-4, TEST_STRATEGY.md#cart-tests

---

### Suite: Checkout Flow
**Covers**: SPECS.md#spec-5, REQUIREMENTS.md#FR-7  
**Type**: E2E + Integration  
**Priority**: P0

**Test cases**:
- [ ] Checkout form validation (required fields, email, phone)
- [ ] Order creation via Bitrix24 `sale.order.add`
- [ ] Order confirmation page displays with order number
- [ ] Cart cleared after successful checkout
- [ ] Bitrix24 API failure handling (retry, error message)

**Fixtures needed**:
- Valid/invalid checkout form data
- Bitrix24 API mock (success, failure, timeout)

**Related**: SPECS.md#spec-5

---

### Suite: Bitrix24 Catalog Sync
**Covers**: SPECS.md#spec-6, REQUIREMENTS.md#FR-8  
**Type**: Integration + Unit  
**Priority**: P0

**Test cases**:
- [ ] Periodic sync fetches products, categories, prices from Bitrix24
- [ ] Sync handles product create, update, delete (soft delete)
- [ ] Sync handles product variants (parent + offers)
- [ ] Sync logs errors for manual review
- [ ] On-demand product refresh if synced_at > 1 hour
- [ ] Webhook-based incremental sync (if available)

**Fixtures needed**:
- Bitrix24 API mock with 500 products, 20 categories
- Webhook payload samples
- API error scenarios (500, 429, timeout)

**Related**: SPECS.md#spec-6

---

### Suite: Hero Section and Navigation
**Covers**: SPECS.md#spec-13, SPECS.md#spec-14, REQUIREMENTS.md#FR-10, FR-11  
**Type**: E2E + Visual Regression  
**Priority**: P0

**Test cases**:
- [ ] Hero section displays "BELLEDAR" heading and subtitle
- [ ] "Заказать дизайн" CTA button links to contact form
- [ ] Navigation menu displays all links (Каталог, Комплектация, Проекты, О нас, Контакты)
- [ ] Mobile hamburger menu works
- [ ] Sticky header on scroll (if implemented)
- [ ] Visual regression: hero section matches Figma design

**Fixtures needed**:
- Figma design screenshots for visual comparison

**Related**: SPECS.md#spec-13, SPECS.md#spec-14

---

### Suite: Search
**Covers**: SPECS.md#spec-3, REQUIREMENTS.md#FR-5  
**Type**: E2E + Integration  
**Priority**: P1

**Test cases**:
- [ ] Search bar displays in header
- [ ] Autocomplete appears after 2 characters with 300ms debounce
- [ ] Search results page displays matching products
- [ ] Filters work (price range, category, material)
- [ ] Sort options work (relevance, price, newest)
- [ ] Empty search shows fallback

**Fixtures needed**:
- Products with searchable names
- Search queries: "стул" (chair), "стол" (table), "диван" (sofa)

**Related**: SPECS.md#spec-3

---

### Suite: Responsive Design
**Covers**: SPECS.md#spec-10, REQUIREMENTS.md#FR-15  
**Type**: E2E + Visual Regression  
**Priority**: P0

**Test cases**:
- [ ] Mobile layout (375px): 2-column product grid, bottom nav
- [ ] Tablet layout (768px): 3-column grid, header nav
- [ ] Desktop layout (1920px): 4-column grid, full header
- [ ] Images responsive (srcset, lazy loading)
- [ ] Touch targets min 44×44px on mobile

**Fixtures needed**:
- Test on viewports: 375px, 768px, 1024px, 1920px

**Related**: SPECS.md#spec-10

---

## Coverage Targets

- **Functional**: 90% of FR requirements have automated tests
- **Edge cases**: 100% of documented edge cases tested
- **Error paths**: 80% of error scenarios covered
- **Visual**: 100% of key pages have visual regression tests (hero, catalog, project detail)

---

## Validation Gates

- [ ] All P0 specs have passing tests
- [ ] Performance NFRs validated: LCP < 1.5s (p75)
- [ ] Accessibility: Lighthouse Accessibility score > 90
- [ ] Security: OWASP ZAP scan passes with no critical vulnerabilities
- [ ] Bitrix24 integration: Sync job runs successfully; order creation works
- [ ] Visual regression: Hero section, catalog, project pages match Figma design

---

## Performance Tests

**Tool**: Lighthouse CI, k6  
**Targets**:
- LCP < 1.5s (p75)
- FID < 100ms
- CLS < 0.1
- TTFB < 200ms

**Scenarios**:
- Homepage load
- Product list page load (50 products)
- Product detail page load
- Search results page load
- Checkout flow

---

## Accessibility Tests

**Tool**: Axe DevTools, Lighthouse, manual testing with NVDA/VoiceOver  
**Targets**:
- WCAG 2.1 AA compliance
- Lighthouse Accessibility score > 90
- Keyboard navigation works for all interactive elements
- Screen reader announces all content correctly

**Scenarios**:
- Navigate homepage with keyboard only
- Navigate catalog with screen reader
- Fill contact form with keyboard
- Complete checkout with keyboard

---

## Security Tests

**Tool**: OWASP ZAP, npm audit, Snyk  
**Targets**:
- No critical vulnerabilities
- HTTPS only
- Bitrix24 webhook authentication validated
- Input validation for all forms

**Scenarios**:
- SQL injection attempts on search
- XSS attempts on contact form
- CSRF token validation on mutations
- Unauthorized Bitrix24 webhook requests

---

## Visual Regression Tests

**Tool**: Playwright visual comparison, Percy (optional)  
**Targets**:
- Hero section matches Figma design
- Catalog section matches Figma layout
- Project cards match Figma design
- Contact form matches Figma design

**Scenarios**:
- Screenshot homepage hero section → compare to Figma export
- Screenshot catalog grid → compare to Figma layout
- Screenshot project detail page → compare to Figma design

---

## Test Data Management

### Development
- Seed database with 50 furniture products, 10 categories, 5 projects
- Use Bitrix24 mock API for development

### Staging
- Sync from Bitrix24 test instance (if available)
- Or use production Bitrix24 with test products

### Production
- Real Bitrix24 data
- Monitor sync job errors

---

## CI/CD Integration

**Pipeline**:
1. Lint (ESLint, Prettier)
2. Unit tests (Vitest)
3. Integration tests (Vitest + Supertest)
4. Build (Next.js)
5. E2E tests (Playwright)
6. Visual regression (Playwright)
7. Performance tests (Lighthouse CI)
8. Security scan (npm audit)
9. Deploy to staging
10. Smoke tests on staging
11. Deploy to production (manual approval)

**Test Execution**:
- Unit + Integration: Every commit
- E2E: Every PR
- Visual regression: Every PR
- Performance: Every PR + nightly
- Security: Every PR + weekly

---

## References

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Functional requirements
- [SPECS.md](./SPECS.md) - Behavioral specifications
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
