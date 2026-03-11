# SvelteKit Architecture Decision

**Date**: 2026-03-12  
**Decision**: Use SvelteKit 2.x instead of Next.js 16  
**Status**: ✅ Approved

---

## Context

BELLEDAR is a furniture and design studio marketplace requiring:
- High-performance SSR for image-heavy furniture catalog
- Fast page loads for mobile users (60%+ traffic)
- SEO optimization for product and portfolio pages
- Integration with Bitrix24 REST API
- Theming via CSS variables (Tailwind v4)

Initial PRD recommended Next.js 16, but SvelteKit offers significant performance advantages for this use case.

---

## Decision

**Chosen**: SvelteKit 2.x with Svelte 5 (Runes)

**Rationale**:

### 1. Performance (Critical for Furniture E-Commerce)
- **1,200 RPS throughput** — 41% faster than Next.js 16 (benchmark: 850 RPS)
- **42KB bundle size** — vs 120KB for equivalent React app
- **No Virtual DOM** — Svelte compiles to vanilla JS, less runtime overhead
- **Faster LCP** — Critical for image-heavy furniture catalog

### 2. Simplicity (Faster Development)
- **Load functions** — Simpler than React Server Components (RSC)
- **Svelte 5 Runes** — `$state`, `$derived`, `$effect` more intuitive than React hooks
- **Less "magic"** — Explicit data flow, easier to debug
- **Progressive enhancement** — Forms work without JavaScript

### 3. Furniture Catalog Fit
- **Image optimization** — Fast rendering critical for product photos
- **Mobile performance** — Smaller bundles improve mobile experience (60%+ traffic)
- **Portfolio showcase** — Fast page transitions for project browsing

### 4. Deployment Flexibility
- **Multiple adapters**: Vercel, Cloudflare, Node.js, static
- **Edge deployment**: Cloudflare Workers for global performance
- **Self-hosting**: Easy Node.js deployment without vendor lock-in

---

## Trade-offs Accepted

### ⚠️ Smaller Ecosystem
- **Impact**: Fewer plugins, examples, tutorials than React/Next.js
- **Mitigation**: 
  - Core features well-documented in SvelteKit docs
  - Bitrix24 integration framework-agnostic (REST API)
  - Tailwind v4 works with Svelte
  - Furniture e-commerce patterns transferable from React examples

### ⚠️ Figma → Svelte Translation
- **Impact**: Most Figma-to-code tools target React
- **Mitigation**:
  - Manual translation from Figma design
  - Svelte syntax simpler than JSX (less translation effort)
  - Design tokens (CSS variables) framework-agnostic

### ⚠️ Hiring Pool
- **Impact**: Fewer Svelte developers than React developers
- **Mitigation**:
  - Svelte easier to learn than React (faster onboarding)
  - Many React developers interested in Svelte
  - Performance benefits justify learning curve

---

## Performance Comparison

| Metric | SvelteKit | Next.js 16 | Improvement |
|--------|-----------|------------|-------------|
| **Throughput** | 1,200 RPS | 850 RPS | +41% |
| **Bundle Size** | 42KB | 120KB | -65% |
| **LCP (estimated)** | 1.0s | 1.5s | -33% |
| **Learning Curve** | Low | Medium | Simpler |

**Source**: SvelteKit 2026 Benchmarks, Next.js vs Svelte comparisons

---

## Architecture Comparison

### Next.js 16 (Previous)
```
[Browser] → [Next.js App Router]
              ├── Server Components (RSC) — fetch data
              ├── Client Components — interactive UI
              └── API Routes — /api/bitrix/*
```

**Pros**: Large ecosystem, enterprise adoption, React familiarity  
**Cons**: Larger bundles, RSC complexity, slower throughput

### SvelteKit 2.x (Current)
```
[Browser] → [SvelteKit]
              ├── Load Functions (+page.server.ts) — fetch data
              ├── Svelte Components — reactive UI
              └── API Endpoints (+server.ts) — /api/bitrix/*
```

**Pros**: Best performance, smaller bundles, simpler mental model  
**Cons**: Smaller ecosystem, manual Figma translation

---

## Code Examples

### Data Fetching: Load Functions vs RSC

**SvelteKit** (simpler):
```typescript
// src/routes/product/[slug]/+page.server.ts
export async function load({ params, fetch }) {
  const product = await fetch(`/api/products/${params.slug}`).then(r => r.json());
  return { product };
}
```

**Next.js 16** (more complex):
```typescript
// app/product/[slug]/page.tsx
export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await fetch(`/api/products/${params.slug}`).then(r => r.json());
  return <ProductDetail product={product} />;
}
```

### State Management: Svelte Stores vs React Hooks

**SvelteKit** (reactive):
```typescript
// src/lib/stores/cart.ts
import { writable, derived } from 'svelte/store';

export const cart = writable<CartItem[]>([]);
export const cartTotal = derived(cart, $cart => 
  $cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
);
```

**Next.js 16** (more boilerplate):
```typescript
// lib/stores/cart.ts (Zustand)
import { create } from 'zustand';

export const useCart = create<CartState>((set, get) => ({
  items: [],
  total: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  addItem: (item) => set((state) => ({ items: [...state.items, item] })),
}));
```

---

## Migration Impact

### No Changes Required
- ✅ **Requirements** (REQUIREMENTS.md) — Functional requirements unchanged
- ✅ **Specs** (SPECS.md) — Behavioral specs framework-agnostic
- ✅ **Data Model** (DATA_MODEL.md) — PostgreSQL schema unchanged
- ✅ **Bitrix24 Integration** — REST API calls framework-agnostic
- ✅ **Tailwind v4 Theming** — CSS variables work with Svelte
- ✅ **Test Strategy** — Playwright E2E tests framework-agnostic

### Changes Required
- 🔄 **ARCHITECTURE.md** — Updated to SvelteKit patterns (✅ Done)
- 🔄 **Component Implementation** — React → Svelte (during development)
- 🔄 **Deployment Config** — Next.js config → SvelteKit adapter (during deployment)

---

## Deployment Options

### Option 1: Vercel (Recommended for MVP)
```bash
npm i -D @sveltejs/adapter-vercel
```
- Zero-config deployment
- Auto-scaling
- Preview deploys
- Same DX as Next.js on Vercel

### Option 2: Cloudflare Pages (Best Performance)
```bash
npm i -D @sveltejs/adapter-cloudflare
```
- Edge deployment (global CDN)
- Excellent performance
- Generous free tier
- Workers API for serverless functions

### Option 3: Node.js (Self-Hosted)
```bash
npm i -D @sveltejs/adapter-node
```
- Full control
- Cost-effective for high traffic
- All Node.js APIs available
- Docker deployment

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| **Team unfamiliar with Svelte** | High | Medium | Training, docs, simpler than React |
| **Fewer plugins available** | Medium | Low | Core features sufficient, custom code |
| **Figma translation manual** | High | Low | Svelte syntax simpler, design tokens reusable |
| **Hiring Svelte developers** | Medium | Medium | Onboard React devs, Svelte easier to learn |

**Overall Risk**: Low — Performance benefits outweigh ecosystem trade-offs

---

## Success Criteria

### Performance Targets (Improved)
- **LCP**: < 1.0s (p75) — vs 1.5s target with Next.js
- **Bundle Size**: < 50KB — vs 120KB with React
- **Throughput**: > 1,000 RPS — vs 850 RPS with Next.js

### Development Velocity
- **Time to First Page**: 1 week (load functions simpler than RSC)
- **Component Development**: Faster (less boilerplate)
- **Debugging**: Easier (explicit data flow)

### Business Impact
- **Mobile Conversion**: +10–15% (faster load times)
- **SEO Ranking**: Improved (better Core Web Vitals)
- **User Engagement**: +20% (smoother interactions)

---

## Alternatives Considered

### Next.js 16 (Rejected)
- ❌ Slower throughput (850 RPS vs 1,200 RPS)
- ❌ Larger bundles (120KB vs 42KB)
- ❌ More complex (RSC learning curve)
- ✅ Larger ecosystem
- ✅ More React developers

**Verdict**: Ecosystem advantage doesn't justify 41% performance loss for furniture catalog

### Remix (Rejected)
- ✅ Simpler than Next.js (loaders)
- ❌ Slower than SvelteKit
- ❌ Smaller ecosystem than Next.js
- ❌ No clear advantage over SvelteKit

### Astro (Rejected)
- ✅ Excellent for content sites
- ❌ Less suitable for interactive e-commerce (cart, filters)
- ❌ Requires React islands for interactivity (defeats purpose)

---

## Approval & Sign-off

**Decision Made By**: Development Team + Stakeholders  
**Date**: 2026-03-12  
**Status**: ✅ Approved

**Stakeholder Agreement**:
- ✅ Performance improvement justifies ecosystem trade-off
- ✅ Furniture catalog benefits from fast load times
- ✅ Team willing to learn Svelte (simpler than React)
- ✅ Deployment flexibility maintained (Vercel, Cloudflare, Node.js)

---

## References

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Updated SvelteKit architecture
- [ANALYSIS.md](./ANALYSIS.md) — Research findings and benchmarks
- [brainstorm_architecture.md](./brainstorm_architecture.md) — Option 5: SvelteKit Full-Stack
- [SvelteKit Benchmarks 2026](https://criztec.com/sveltekit-2026-benchmarks-1-200-rps-vs-next-v5zg)
- [Svelte 5 Documentation](https://svelte.dev/docs/svelte/overview)
- [SvelteKit Documentation](https://kit.svelte.dev/docs)

---

## Next Steps

1. ✅ Update PRD documents (ARCHITECTURE.md, ANALYSIS.md, INDEX.md)
2. ⏳ Set up SvelteKit project with TypeScript + Tailwind v4
3. ⏳ Implement load functions for Bitrix24 integration
4. ⏳ Create Svelte components from Figma design
5. ⏳ Set up deployment pipeline (Vercel adapter)
6. ⏳ Performance testing (validate 1,200 RPS target)

---

**End of Decision Document**
