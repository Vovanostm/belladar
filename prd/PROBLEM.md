# Problem Statement

**Project**: Belledar Marketplace  
**Version**: 1.0.0  
**Date**: 2026-03-12

---

## Current State

BELLEDAR is a furniture, decor, and interior design studio that needs a comprehensive online presence combining e-commerce with service showcase. The business requires a platform to sell furniture products from Bitrix24 catalog while prominently featuring custom design services and portfolio projects.

**Pain Points**:
- No online sales channel for furniture catalog
- Design services and portfolio not showcased online
- Manual order processing for both products and design consultations
- Inability to reach customers outside business hours
- No integrated platform combining product sales with service inquiries
- Lack of modern, mobile-optimized experience for browsing furniture and projects

---

## Desired State

A production-ready design studio website with integrated e-commerce that:
- Showcases BELLEDAR brand identity with hero section and studio description
- Displays furniture catalog from Bitrix24 with real-time or near-real-time sync
- Features portfolio/projects section with detailed case studies
- Provides "Order Design" service inquiry with contact form
- Offers fast, SEO-optimized product and project discovery via SSR
- Delivers app-like mobile experience with PWA patterns
- Supports theming via CSS variables for brand consistency
- Enables seamless checkout for furniture products integrated with Bitrix24
- Scales to 500–2,000 furniture items initially (design studio scale, not mass retail)

---

## Impact

### Users (Customers)
- **Discovery**: Browse furniture catalog and design projects in one place
- **Inspiration**: Portfolio section showcases studio capabilities and design style
- **Performance**: Sub-2s page loads (LCP < 1.5s) improve engagement and conversion
- **Mobile**: 60%+ mobile traffic gets app-like experience for browsing and inquiries
- **Trust**: Premium design aesthetic reflects studio quality; smooth interactions increase perceived professionalism
- **Service Access**: Easy "Order Design" CTA and contact form for custom projects

### Business (BELLEDAR Studio)
- **Revenue**: Enable 24/7 furniture sales + design service inquiries
- **Brand Presence**: Professional online showcase of studio capabilities and portfolio
- **Lead Generation**: Contact forms capture design consultation requests
- **Efficiency**: Reduce manual order entry; Bitrix24 integration automates furniture order creation
- **Scalability**: Support catalog growth from 100 → 2,000 furniture items without architecture change
- **Marketing**: Portfolio section serves as case studies for attracting new clients

### Technical
- **Maintainability**: Single codebase (Next.js 16) reduces operational complexity
- **Performance**: SSR + ISR deliver fast TTFB (< 200ms) and excellent Core Web Vitals
- **Integration**: Clean Bitrix24 API layer isolates external dependency

---

## Success Metrics

| Metric | Current | Target | Measurement |
|--------|---------|--------|-------------|
| **Time to Market** | N/A | 8–12 weeks MVP | Project timeline |
| **Page Load (LCP)** | N/A | < 1.5s (p75) | Lighthouse, RUM |
| **Furniture Sales Conversion** | 0% (no platform) | 1.5–3% (premium furniture baseline) | Analytics funnel |
| **Design Inquiry Conversion** | 0% | 5–10% (visitors → inquiry form submission) | Form analytics |
| **Mobile Traffic** | N/A | 60%+ | Analytics device breakdown |
| **Catalog Sync Lag** | N/A | < 15 min | Monitoring dashboard |
| **Uptime** | N/A | 99.5% | Uptime monitoring |
| **Portfolio Engagement** | N/A | 40%+ visitors view projects | Analytics (homepage → project page) |
| **Search Success Rate** | N/A | > 80% | Search analytics (query → product view) |

---

## Out of Scope (Phase 1)

- Multi-vendor marketplace (single brand: BELLEDAR)
- Advanced recommendation engine (ML-based)
- Native mobile apps (iOS/Android)
- Multi-currency (RUB only initially)
- Inventory management (handled by Bitrix24)
- Customer reviews/ratings (future phase)
- Online design consultation booking system (manual inquiry form only)
- 3D furniture visualization/AR (future phase)
- Custom furniture configurator (future phase)

---

## References

- [REQUIREMENTS.md](./REQUIREMENTS.md) - Functional and non-functional requirements
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical solution design
- [SPECS.md](./SPECS.md) - Behavioral specifications
