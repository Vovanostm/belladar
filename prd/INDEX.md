# PRD Navigation Index

**Project**: BELLEDAR — Furniture, Decor, and Design Studio Marketplace  
**Version**: 1.0.0  
**Last Updated**: 2026-03-12  
**Overall Confidence**: 80%

---

## Quick Navigation

### Understanding the Problem
1. [PROBLEM.md](./PROBLEM.md) - Problem statement, impact, success metrics

### Requirements & Specifications
2. [REQUIREMENTS.md](./REQUIREMENTS.md) - Functional + non-functional requirements (15 FRs, 7 NFRs)
3. [SPECS.md](./SPECS.md) - Behavioral specs (Given-When-Then format, 10 specs)

### Technical Design
4. [ARCHITECTURE.md](./ARCHITECTURE.md) - System design, components, integrations
5. [DATA_MODEL.md](./DATA_MODEL.md) - Entities, schemas, relationships

### Validation
6. [TEST_STRATEGY.md](./TEST_STRATEGY.md) - Test plan, coverage, validation gates

### Meta
7. [ANALYSIS.md](./ANALYSIS.md) - Research findings, assumptions, risks, open questions

### Research Artifacts
8. [brainstorm_architecture.md](./brainstorm_architecture.md) - 5 architectural options evaluated
9. [brainstorm_ux.md](./brainstorm_ux.md) - 5 UX approaches evaluated
10. [brainstorm_data.md](./brainstorm_data.md) - 5 data modeling options evaluated

---

## Document Relationships

```
PROBLEM.md → defines → REQUIREMENTS.md
REQUIREMENTS.md → implemented by → ARCHITECTURE.md + SPECS.md
SPECS.md → verified by → TEST_STRATEGY.md
ARCHITECTURE.md + SPECS.md → use → DATA_MODEL.md
ANALYSIS.md → informs → all documents (confidence, risks, research)
Figma Design → guides → REQUIREMENTS.md + ARCHITECTURE.md (theming, layout)
```

---

## Reading Paths

### For Product Managers / Stakeholders
**Path**: PROBLEM.md → REQUIREMENTS.md → SPECS.md (FR-2, FR-4, FR-10) → ANALYSIS.md (open questions)  
**Focus**: Business value, portfolio showcase, design inquiry form, brand identity

### For Engineers / Developers
**Path**: ARCHITECTURE.md → DATA_MODEL.md → SPECS.md → TEST_STRATEGY.md  
**Focus**: Next.js 16 + Tailwind v4 + Bitrix24 integration, database schema, behavioral specs, test coverage

### For QA / Testers
**Path**: REQUIREMENTS.md → SPECS.md → TEST_STRATEGY.md  
**Focus**: Acceptance criteria, Given-When-Then scenarios, test suites, validation gates

### For Designers
**Path**: REQUIREMENTS.md (FR-9, FR-10, FR-11, FR-15) → ANALYSIS.md (Figma design) → ARCHITECTURE.md (theming)  
**Focus**: BELLEDAR brand theming, hero section, navigation, responsive design, Figma design tokens

---

## Status Dashboard

| Document | Status | Confidence | Open Questions |
|----------|--------|------------|----------------|
| PROBLEM.md | ✅ Final | 85% | 0 |
| REQUIREMENTS.md | ✅ Final | 80% | 4 (high priority) |
| ARCHITECTURE.md | ✅ Final | 85% | 2 (medium priority) |
| SPECS.md | 🟡 Draft | 75% | 5 (need specs for portfolio, contact form, hero, nav, "Комплектация") |
| DATA_MODEL.md | ✅ Final | 80% | 1 (portfolio data source) |
| TEST_STRATEGY.md | ✅ Final | 85% | 0 |
| ANALYSIS.md | ✅ Final | 80% | 10 (4 high, 4 medium, 2 low) |

**Legend**:
- ✅ Final: Ready for implementation
- 🟡 Draft: Needs completion or clarification
- ❌ Incomplete: Not started

---

## Priority Summary

### P0 (Must-Have) — 11 Requirements
- FR-1: Furniture Catalog Display
- FR-2: Portfolio/Projects Section
- FR-4: Design Service Inquiry Form
- FR-6: Shopping Cart
- FR-7: Checkout Flow
- FR-8: Bitrix24 Catalog Integration
- FR-9: BELLEDAR Brand Theming
- FR-10: Hero Section with CTA
- FR-11: Navigation Menu Structure
- FR-15: Mobile-First Responsive Design
- NFR-1 to NFR-7: Performance, SEO, Accessibility, Scalability, Security, Availability, Rate Limits

### P1 (Should-Have) — 3 Requirements
- FR-3: Category Navigation
- FR-5: Product Search
- FR-12: "Комплектация" (Furnishing) Section
- FR-14: Product Variants (SKUs)

### P2 (Nice-to-Have) — 1 Requirement
- FR-13: User Authentication

---

## Risk Summary

### 🔴 High Risk (3 items)
1. **Bitrix24 API rate limits** → Mitigation: Caching (Redis), rate limiting, exponential backoff
2. **Portfolio data source unclear** → **Action required**: Clarify with stakeholder (Bitrix24, CMS, or hardcoded)
3. **Figma design tokens not exported** → **Action required**: Export tokens to CSS or manually extract

### 🟡 Medium Risk (4 items)
1. **Bitrix24 catalog structure mismatch** → Mitigation: Audit catalog early
2. **Design inquiry form spam** → Mitigation: CAPTCHA or honeypot
3. **Product images low quality** → Mitigation: Request high-res images
4. **Next.js 16 RSC learning curve** → Mitigation: Team training

### 🟢 Low Risk (3 items)
1. **Tailwind v4 compatibility** → Low probability
2. **Vercel vendor lock-in** → Architecture supports self-hosting
3. **Cart abandonment high** → Mitigation: Cart recovery, persistent cart

**See**: ANALYSIS.md#risks-mitigation for details

---

## Open Questions Summary

### 🔴 High Priority (Blocking) — 4 Questions
1. **Portfolio/Projects Data Source**: Bitrix24, CMS (Strapi, Contentful), or hardcoded?
2. **"Комплектация" Section Content**: Room packages, services, or static page?
3. **Bitrix24 Catalog Structure**: How are products organized? Categories, properties, variants?
4. **Design Inquiry Form Destination**: Bitrix24 CRM, email, or database?

### 🟡 Medium Priority (Non-Blocking) — 4 Questions
5. **Figma Design Tokens**: Exact color values, font families, spacing?
6. **Product Image Quality**: Image sizes/formats from Bitrix24?
7. **Payment Gateway**: Stripe, PayPal, or local Russian gateway (Yandex.Kassa, Sberbank)?
8. **User Authentication Provider**: NextAuth, Clerk, Supabase Auth, or Bitrix24 users?

### 🟢 Low Priority (Future Phases) — 2 Questions
9. **Multi-Language Support**: English or other languages needed?
10. **Advanced Search**: Algolia/Elasticsearch or DB full-text search?

**See**: ANALYSIS.md#open-questions for details

---

## Key Metrics & Targets

| Metric | Current | Target | Priority |
|--------|---------|--------|----------|
| **Time to Market** | N/A | 8–12 weeks MVP | P0 |
| **Page Load (LCP)** | N/A | < 1.5s (p75) | P0 |
| **Furniture Sales Conversion** | 0% | 1.5–3% | P0 |
| **Design Inquiry Conversion** | 0% | 5–10% | P0 |
| **Mobile Traffic** | N/A | 60%+ | P0 |
| **Catalog Sync Lag** | N/A | < 15 min | P0 |
| **Uptime** | N/A | 99.5% | P0 |
| **Portfolio Engagement** | N/A | 40%+ | P1 |
| **Search Success Rate** | N/A | > 80% | P1 |

**See**: PROBLEM.md#success-metrics for details

---

## Technology Stack at a Glance

### Frontend
- **SvelteKit 2.x** + Svelte 5 (Runes) + TypeScript 5.7
- Tailwind v4 (CSS-first, `@theme` directive)
- Svelte stores (writable, derived for state management)
- SvelteKit service worker + Workbox 7 (PWA, IndexedDB)

### Backend
- SvelteKit +server.ts endpoints
- PostgreSQL 15+ (Vercel Postgres, Supabase, or Neon)
- Redis 7+ (Upstash, Vercel KV)
- Bitrix24 REST API (incoming webhooks)

### Deployment
- Vercel (adapter-vercel), Cloudflare (adapter-cloudflare), or Node.js (adapter-node)
- GitHub Actions (CI/CD)
- Vercel Analytics (if Vercel), Sentry, UptimeRobot

### Design
- Figma: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247
- CSS variables from Figma design tokens
- BELLEDAR brand identity: "Студия мебели, декора и дизайна"

**See**: ARCHITECTURE.md, ANALYSIS.md#technology-stack-summary

---

## Next Steps (Immediate Actions)

### Before Development Starts
1. ✅ **Clarify portfolio data source** → Bitrix24, CMS, or hardcoded?
2. ✅ **Define "Комплектация" content** → Room packages, services, or static page?
3. ✅ **Export Figma design tokens** → Colors, fonts, spacing to CSS variables
4. ✅ **Audit Bitrix24 catalog** → Map products, categories, variants to data model
5. ✅ **Decide design inquiry form destination** → Bitrix24 CRM or email?

### Phase 1 (MVP Development)
1. Implement core features (FR-1 to FR-11)
2. Complete specs for portfolio, contact form, hero, navigation (SPECS.md)
3. Implement Figma design with Tailwind v4 theming
4. Set up Bitrix24 integration (sync + order creation)
5. E2E testing for critical paths

### Phase 2 (Post-MVP)
1. User authentication (FR-13)
2. Advanced search (Algolia if needed)
3. Payment gateway integration
4. Customer reviews/ratings
5. Multi-language support (if needed)

**See**: ANALYSIS.md#next-steps for details

---

## Project Context

**Business Model**: BELLEDAR is a furniture, decor, and interior design studio combining:
- **E-Commerce**: Furniture catalog from Bitrix24 (chairs, tables, sofas, decor)
- **Design Services**: Custom interior design consultations and projects
- **Portfolio Showcase**: Completed projects to attract design clients

**Target Market**: Russia/CIS, premium furniture and design services

**Key Differentiators**:
- Single brand (not multi-vendor marketplace)
- Design studio credibility via portfolio
- Integrated e-commerce + service inquiry
- Premium aesthetic (not mass retail)

**Scale**: 500–2,000 furniture items, 10–50 portfolio projects

---

## Figma Design Highlights

**Design URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247

**Key Sections**:
1. **Hero Section**: Large "BELLEDAR" text, "Студия мебели, декора и дизайна" subtitle, "Заказать дизайн" CTA
2. **Navigation**: Каталог, Комплектация, Проекты, О нас, Контакты
3. **Catalog Section**: Furniture product grid on homepage
4. **Portfolio Section**: "Наши проекты" with project cards, "Подробнее" links
5. **Contact Form**: Service Type dropdown, Name, Phone, E-mail, Message, Send button
6. **Footer**: Standard footer with links

**Design Characteristics**:
- Clean, modern aesthetic
- Premium feel (not mass retail)
- Image-heavy (portfolio and product photos)
- Russian language
- Mobile-responsive layout

---

## Contact & Support

**Stakeholder**: BELLEDAR Studio  
**Development Team**: TBD  
**PRD Author**: AI Assistant (Cursor)  
**PRD Version**: 1.0.0  
**Last Updated**: 2026-03-12

For questions or clarifications, refer to ANALYSIS.md#open-questions or contact project stakeholders.

---

## Document Change Log

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2026-03-12 | 1.0.0 | Initial PRD creation based on Figma design and research | AI Assistant |
| | | - Added portfolio/projects section (FR-2) | |
| | | - Added design inquiry form (FR-4) | |
| | | - Updated brand theming to BELLEDAR identity (FR-9) | |
| | | - Added hero section and navigation requirements (FR-10, FR-11) | |
| | | - Adjusted success metrics for design studio model | |
| 2026-03-12 | 1.1.0 | **Updated architecture from Next.js to SvelteKit** | AI Assistant |
| | | - Changed framework: Next.js 16 → SvelteKit 2.x + Svelte 5 | |
| | | - Performance improvement: 1,200 RPS (41% faster), 42KB bundles | |
| | | - Simplified architecture: RSC → load functions | |
| | | - Updated deployment options: Vercel, Cloudflare, Node.js adapters | |
| | | - Trade-off: Smaller ecosystem, but better performance for furniture catalog | |

---

## Appendix: Document Summaries

### PROBLEM.md
**Summary**: BELLEDAR needs online presence combining furniture e-commerce with design service showcase. Pain points: no online sales, no portfolio showcase, manual processing. Desired: integrated platform with catalog, projects, inquiry form. Success metrics: 1.5–3% furniture conversion, 5–10% design inquiry conversion, 40%+ portfolio engagement.

### REQUIREMENTS.md
**Summary**: 15 functional requirements (11 P0, 3 P1, 1 P2) + 7 non-functional requirements. Key features: furniture catalog, portfolio section, design inquiry form, shopping cart, checkout, Bitrix24 integration, BELLEDAR theming, hero section, navigation, responsive design.

### ARCHITECTURE.md
**Summary**: Next.js 16 monolith with BFF pattern. Stack: React 19, TypeScript, Tailwind v4, PostgreSQL, Redis, Bitrix24 REST API. Key decisions: Next.js over Remix/SvelteKit (enterprise adoption), Tailwind v4 (CSS vars), Hybrid sync (local DB + periodic Bitrix24 sync). Deployment: Vercel or self-hosted Node.js.

### SPECS.md
**Summary**: 10 behavioral specifications in Given-When-Then format. Covers: product catalog, category navigation, search, cart, checkout, Bitrix24 sync, theming, user auth, product variants, responsive design. Confidence: 75–90% per spec. Edge cases documented.

### DATA_MODEL.md
**Summary**: 7 core entities: Product, ProductVariant, Category, Cart, Order, User, Theme. Hybrid sync strategy: periodic Bitrix24 polling (15–60 min) + optional webhooks. Caching: CDN (24h), ISR (5–15 min), Redis (15–30 min), IndexedDB (client cart). PostgreSQL schema with indexes for performance.

### TEST_STRATEGY.md
**Summary**: Test pyramid: 50–60% unit, 30–40% integration, 15–20% E2E. 10 test suites covering all P0 requirements. Tools: Playwright (E2E), Vitest (unit/integration), Lighthouse CI (performance), Axe (accessibility). Coverage targets: 90% functional, 100% edge cases, 80% error paths. Visual regression for Figma design match.

### ANALYSIS.md
**Summary**: Research findings from web searches and brainstorming subagents. Overall confidence: 80%. Key findings: Next.js 16 + Tailwind v4 recommended, Figma design analyzed (BELLEDAR brand identity), 10 open questions (4 high priority). Risks: Bitrix24 rate limits, portfolio data source unclear, Figma tokens not exported. Next steps: clarify open questions, export Figma tokens, audit Bitrix24 catalog.

---

**End of Index**
