# Belledar Marketplace — Architectural Brainstorm

**Document Version**: 1.0  
**Date**: 2025-03-12  
**Status**: Draft for review

---

## Executive Summary

This document outlines 5 architectural approaches for the Belledar marketplace, a B2C e-commerce platform with SSR requirements, Bitrix24 catalog integration, and Figma-driven design. Each option is evaluated against scalability, Bitrix24 integration patterns, theming, and deployment considerations.

---

## Assumptions & Uncertainties

| Assumption | Confidence | Notes |
|------------|------------|-------|
| B2C marketplace (not B2B) | Medium | Typical for Bitrix24 catalog; B2B may need different auth/quoting flows |
| Incoming webhooks = no OAuth token refresh | High | Simplifies integration; verify Bitrix24 webhook payload limits |
| Catalog size: 100–10,000 products | Medium | Affects ISR/caching strategy; 100k+ would need different approach |
| Single brand initially | Low | Multi-brand theming may be future requirement |
| Figma design = component library | Medium | Assumes design system will be translated to code components |
| Self-hosted vs managed hosting | Unknown | Impacts edge vs Node runtime choices |

---

## Option 1: Next.js 16 Enterprise Monolith

### Name
**Next.js 16 RSC Monolith with BFF**

### Stack
- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, TypeScript 5.7
- **Styling**: Tailwind v4 (CSS-first, `@theme` directive)
- **Data**: React Server Components (RSC), Server Actions
- **State**: Zustand (cart, UI), React Context (theme)
- **Deployment**: Vercel (recommended) or self-hosted Node

### Architecture Diagram Description
```
[User Browser] 
    ↕ HTTP/SSR
[Next.js App] — App Router, RSC, API Routes
    ├── [Server Components] — fetch Bitrix24 on server
    ├── [API Routes / BFF] — /api/bitrix/* proxy, webhooks
    └── [Client Components] — cart, filters, interactive UI
         ↕
[Bitrix24 REST API] — catalog, orders (incoming webhooks)
```

- **Flow**: User request → Next.js server → RSC fetches Bitrix24 or reads cache → HTML streamed. Client hydrates interactive islands.
- **BFF**: API routes act as Backend-for-Frontend; encapsulate Bitrix24 calls, add caching, transform responses.

### Pros
1. **Market alignment**: 67% enterprise adoption; large ecosystem, hiring pool.
2. **RSC + ISR**: First-class ISR for product pages; revalidate on webhook or time-based.
3. **Single codebase**: Monolith reduces operational complexity; one deploy pipeline.
4. **Vercel fit**: Optimized for Next.js; edge middleware, preview deploys, analytics.
5. **Tailwind v4**: Native CSS variables, `@theme`, 5x faster builds; aligns with theming.

### Cons
1. **Vendor lock-in risk**: Deep Vercel integration may complicate self-hosting.
2. **RSC learning curve**: Team must understand server vs client boundaries.
3. **Cold starts**: Serverless functions can add latency on low traffic.
4. **Bitrix24 rate limits**: Direct calls need throttling/caching; no built-in queue.

### Best For
- Teams familiar with React/Next.js
- Need for fast time-to-market and strong ecosystem
- Catalog up to ~10k products with ISR
- Preference for managed hosting (Vercel)

### Bitrix24 Integration Approach
- **Server Components**: `fetch()` to Bitrix24 REST in `async` Server Components; no client exposure of credentials.
- **BFF routes**: `/api/bitrix/catalog`, `/api/bitrix/product/[id]` — centralize auth, retries, caching.
- **Caching**: `unstable_cache` or Redis for catalog lists; ISR for product pages (e.g. `revalidate: 3600`).
- **Webhooks**: Incoming webhooks hit `/api/webhooks/bitrix` → invalidate cache or trigger revalidation.

### Theming Approach
- **CSS variables**: Defined in `@theme` (Tailwind v4) or `:root`; e.g. `--color-primary`, `--font-heading`.
- **Structure**: `theme/` folder with `tokens.css` (design tokens) and `variants/` (brand overrides).
- **Multi-brand**: CSS variable overrides per domain or `data-theme` attribute; single build, runtime theme switch.

---

## Option 2: Remix Full-Stack with Loaders

### Name
**Remix Loader-First Full-Stack**

### Stack
- **Framework**: Remix (React Router v7)
- **UI**: React 19, TypeScript 5.7
- **Styling**: Tailwind v4
- **Data**: Loaders (parallel data fetching), Actions (mutations)
- **State**: Remix loaders + React Query for client cache
- **Deployment**: Cloudflare Workers, Vercel, or Node

### Architecture Diagram Description
```
[User Browser]
    ↕ HTTP
[Remix Server] — Loaders run on server before render
    ├── [Loaders] — loaders.ts, parallel fetch to Bitrix24
    ├── [Actions] — form submissions, cart updates
    └── [Routes] — file-based routing, nested layouts
         ↕
[Bitrix24 REST API]
```

- **Flow**: Request → Remix matches route → loaders run in parallel → data passed to components → HTML rendered. No RSC; explicit data flow.

### Pros
1. **Explicit data flow**: Loaders/actions are clear; no RSC mental model.
2. **Cloudflare fit**: Remix runs well on Workers; edge deployment, low latency.
3. **Form-centric**: Native HTML forms + actions; good for checkout, filters.
4. **Progressive enhancement**: Works without JS for core flows.
5. **Smaller bundle**: Less framework magic; predictable client JS.

### Cons
1. **Smaller ecosystem**: Fewer plugins, examples than Next.js.
2. **No built-in ISR**: Must implement caching/revalidation manually (e.g. Cache API, KV).
3. **Catalog scaling**: Large catalogs need custom pagination/cache strategy.
4. **Less enterprise adoption**: Harder to find Remix-specific talent.

### Best For
- Teams preferring explicit over implicit
- Edge deployment (Cloudflare) as primary target
- Form-heavy flows (checkout, filters)
- Smaller catalogs (<5k products) or custom caching layer

### Bitrix24 Integration Approach
- **Loaders**: `loader` functions call Bitrix24; use `Promise.all` for parallel fetches.
- **Caching**: Cloudflare KV or Cache API for catalog; custom `getCacheHeaders` or `stale-while-revalidate`.
- **Webhooks**: Dedicated route `/webhooks/bitrix` → purge cache or update KV.
- **No BFF**: Direct Bitrix24 calls from loaders; credentials in env.

### Theming Approach
- Same as Option 1: CSS variables in `@theme` or `:root`; `theme/tokens.css`; multi-brand via variable overrides.

---

## Option 3: Astro Islands + React

### Name
**Astro Static-First with React Islands**

### Stack
- **Framework**: Astro 4.x
- **UI**: Astro (HTML-first), React 19 for islands
- **Styling**: Tailwind v4
- **Data**: Astro `getStaticPaths` + `fetch` at build; `client:load` for interactive parts
- **State**: Zustand in React islands only
- **Deployment**: Cloudflare Pages, Vercel, Netlify

### Architecture Diagram Description
```
[User Browser]
    ↕ HTML (minimal JS)
[Astro Pages] — Static/SSR hybrid
    ├── [Static pages] — catalog list, product pages (build-time or on-demand)
    ├── [React Islands] — cart, filters, search (client:load)
    └── [API endpoints] — /api/bitrix, webhooks (serverless)
         ↕
[Bitrix24 REST API]
```

- **Flow**: Catalog pages are mostly static HTML; React hydrates only cart, filters, search. Minimal JS per page.

### Pros
1. **Performance**: Near-zero JS for catalog; fast LCP, good Core Web Vitals.
2. **Flexible rendering**: Static, SSR, or hybrid per route.
3. **Framework agnostic**: Can mix React, Vue, Svelte islands.
4. **Edge-friendly**: Astro adapters for Cloudflare, Vercel.
5. **SEO**: Static HTML by default; ideal for product pages.

### Cons
1. **Two mental models**: Astro + React; team must learn both.
2. **Hydration boundaries**: Careful design to avoid layout shift.
3. **Dynamic data**: Catalog updates require rebuild or on-demand SSR.
4. **Less mature for e-commerce**: Fewer marketplace-specific examples.

### Best For
- Performance-critical catalog (100–5k products)
- SEO as top priority
- Willing to accept Astro + React complexity
- Static/ISR-heavy catalog with few real-time needs

### Bitrix24 Integration Approach
- **Build-time**: `getStaticPaths` + `fetch` for product IDs; generate static pages.
- **On-demand**: Astro server endpoints or middleware for dynamic product lookup.
- **Caching**: Build cache + CDN; webhook triggers rebuild or on-demand invalidation.
- **Islands**: Cart/filters call `/api/bitrix` from client; or use Astro server endpoints.

### Theming Approach
- Astro supports CSS variables; same structure as Options 1–2. Use `define:vars` for passing theme to islands.

---

## Option 4: Microfrontend Shell + Catalog Module

### Name
**Microfrontend with Module Federation**

### Stack
- **Shell**: Next.js 16 or Remix (host)
- **Catalog MFE**: React 19 + Module Federation (remote)
- **Styling**: Tailwind v4, shared design tokens
- **Data**: BFF in shell; catalog MFE consumes API
- **State**: Shared Zustand store or event bus
- **Deployment**: Separate deploys for shell and catalog

### Architecture Diagram Description
```
[User Browser]
    ↕
[Shell App] — Next.js/Remix, auth, layout, routing
    ├── [BFF] — /api/* aggregates Bitrix24 + other services
    ├── [Catalog MFE] — loaded via Module Federation
    └── [Shared] — design tokens, auth context
         ↕
[BFF / API Gateway]
    ↕
[Bitrix24] [Other Services]
```

- **Flow**: Shell loads; fetches catalog remote at runtime; BFF centralizes Bitrix24 and other backends.

### Pros
1. **Team autonomy**: Catalog team can deploy independently.
2. **Scalability**: Catalog can scale separately; different release cadence.
3. **Technology flexibility**: Catalog could be React, shell could change.
4. **Clear boundaries**: BFF isolates Bitrix24; MFEs consume clean APIs.

### Cons
1. **Operational overhead**: Two+ deploy pipelines, version coordination.
2. **Bundle duplication**: Shared deps (React) may duplicate if not carefully configured.
3. **Complexity**: Module Federation setup; debugging across boundaries.
4. **Overkill for small team**: Best for 10+ engineers, multiple squads.

### Best For
- Multiple teams owning different domains
- Catalog as separate product with own roadmap
- Need to integrate multiple backends (Bitrix24 + ERP + CRM)
- Larger org (10+ devs)

### Bitrix24 Integration Approach
- **BFF**: Shell hosts BFF; all Bitrix24 calls go through `/api/bitrix/*`.
- **Catalog MFE**: Fetches from BFF only; no direct Bitrix24 access.
- **Caching**: BFF layer caches; Redis or CDN.
- **Webhooks**: BFF receives webhooks; invalidates cache; MFEs refetch on next request.

### Theming Approach
- **Shared tokens**: Published as npm package or copied to both shell and MFE.
- **CSS variables**: Injected by shell; MFE reads `:root` vars. Single source of truth in shell.

---

## Option 5: SvelteKit Full-Stack

### Name
**SvelteKit Svelte-First**

### Stack
- **Framework**: SvelteKit 2.x
- **UI**: Svelte 5 (runes), TypeScript
- **Styling**: Tailwind v4
- **Data**: `+page.server.ts` load functions, `+server.ts` API
- **State**: Svelte stores, runes
- **Deployment**: Vercel, Cloudflare, Node, adapters

### Architecture Diagram Description
```
[User Browser]
    ↕
[SvelteKit Server] — load functions, hooks
    ├── [+page.server.ts] — load product data from Bitrix24
    ├── [+server.ts] — API routes, webhooks
    └── [Svelte components] — reactive, minimal runtime
         ↕
[Bitrix24 REST API]
```

- **Flow**: Request → load function fetches data → passes to Svelte component → HTML. Svelte compiles to minimal JS.

### Pros
1. **Small bundle**: Svelte compiles away framework; smaller than React.
2. **Reactivity**: Built-in; no extra state library for most cases.
3. **Load functions**: Similar to Remix; explicit, easy to reason about.
4. **Adapters**: Deploy anywhere (Vercel, Cloudflare, Node).
5. **Performance**: Often faster than React for equivalent UIs.

### Cons
1. **Smaller ecosystem**: Fewer e-commerce templates, Bitrix24 examples.
2. **Team skills**: Requires Svelte knowledge; less common than React.
3. **Figma-to-code**: Design tools often target React; manual translation.
4. **No RSC**: Different paradigm; no React Server Components.

### Best For
- Performance-focused team
- Willing to adopt Svelte
- Smaller catalog, simpler flows
- Design system built from scratch (not Figma React components)

### Bitrix24 Integration Approach
- **Load functions**: `+page.server.ts` fetches Bitrix24; use SvelteKit's `fetch` (caching).
- **API routes**: `+server.ts` for webhooks, BFF endpoints.
- **Caching**: `cache` in load, or external Redis.
- **Webhooks**: `+server.ts` POST handler; invalidate cache.

### Theming Approach
- CSS variables in `:root` or `@theme`; Svelte `:global()` for theme application. Same token structure as other options.

---

## Comparison Tables

### Framework & Deployment

| Criterion | Option 1 (Next.js) | Option 2 (Remix) | Option 3 (Astro) | Option 4 (MFE) | Option 5 (SvelteKit) |
|----------|--------------------|------------------|------------------|----------------|----------------------|
| SSR support | ✅ RSC | ✅ Loaders | ✅ Hybrid | ✅ Via shell | ✅ Load functions |
| ISR built-in | ✅ Yes | ❌ Manual | ✅ Yes | ✅ Via shell | ⚠️ Via adapter |
| Edge deployment | ✅ Vercel Edge | ✅ CF Workers | ✅ CF Pages | ⚠️ Per MFE | ✅ Adapters |
| Enterprise adoption | High | Medium | Medium | High (pattern) | Low |
| Learning curve | Medium | Low | Medium | High | Medium |

### Bitrix24 Integration

| Aspect | Option 1 | Option 2 | Option 3 | Option 4 | Option 5 |
|--------|---------|----------|----------|----------|----------|
| Primary pattern | RSC + BFF | Loaders | Build + API | BFF only | Load + API |
| Credential handling | Server-only | Server-only | Server-only | BFF | Server-only |
| Cache invalidation | ISR + webhook | Custom | Rebuild/webhook | BFF | Custom |
| Rate limit handling | BFF + cache | Loader + cache | API + cache | BFF | Load + cache |

### Scalability by Catalog Size

| Catalog Size | Recommended Options | Notes |
|--------------|---------------------|-------|
| 100–1,000 | All | Any approach works; ISR or static sufficient |
| 1,000–10,000 | 1, 2, 3, 5 | Need caching layer; Option 4 BFF helps |
| 10,000+ | 1, 4 | ISR + CDN; consider search service (Algolia, Meilisearch) |
| 100,000+ | 4, custom | Microservices, dedicated catalog service, sync to search index |

### Theming (All Options)

| Approach | Implementation |
|----------|----------------|
| **CSS variables** | `--color-primary`, `--font-heading` in `:root` or `@theme` |
| **Tailwind v4** | `@theme { --color-primary: #...; }` |
| **Multi-brand** | Override vars per `data-theme` or domain |
| **Figma tokens** | Export tokens → CSS vars; single source of truth |

---

## Recommendation Summary

| Scenario | Suggested Option |
|----------|------------------|
| **Fast MVP, React team** | Option 1 (Next.js 16) |
| **Edge-first, Cloudflare** | Option 2 (Remix) |
| **Max performance, SEO** | Option 3 (Astro) |
| **Multi-team, multi-backend** | Option 4 (Microfrontend) |
| **Svelte preference, small bundle** | Option 5 (SvelteKit) |

---

## Next Steps

1. **Validate assumptions**: Confirm Bitrix24 webhook limits, catalog size, hosting preference.
2. **Figma audit**: Assess design system; React component availability.
3. **Proof of concept**: Spike Bitrix24 REST + one framework (e.g. Next.js) for catalog fetch.
4. **Theming spike**: Define token structure; test multi-brand override.
5. **Decision**: Select option; document ADR (Architecture Decision Record).
