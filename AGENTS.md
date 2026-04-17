# Belledar Agent Rules

## Product

Belledar is a **full e-commerce storefront** for **furniture and decor**: catalog, product discovery, content pages, checkout-related flows, and lead capture. Treat every change as **production-ready**: correct error handling, SSR-safe data access, predictable caching, and no placeholder shortcuts that would not ship. Prefer **widely accepted practices** for the stack (SvelteKit load boundaries, semantic HTML, accessible components, REST contracts, typed boundaries). **Server-side rendering** is first-class so public pages stay **SEO- and crawler-friendly** (meaningful HTML without relying on client-only data).

**Backend**: **Bitrix24** via incoming webhooks — catalog and products, **orders** (`sale.*`), **leads** / CRM-style capture, optional **blog/news** iblock, brands, and related integrations. The app maps Bitrix REST to domain types in `app/src/lib/server/bitrix24/`; see the Bitrix section below.

## Stack
SvelteKit 2, Svelte 5 Runes, TypeScript 5.7, Tailwind v4, Vite 7
- Dev: http://localhost:5674
- Storybook: http://localhost:6006
- Figma: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247

## Core Rules
1. Delete unused code immediately (no archives)
2. English only, no code comments, mask tokens
3. Svelte 5 Runes: `$state()`, `$props()`, `$derived()`, `$effect()`
4. Tailwind v4: `@import "tailwindcss";` with `@tailwindcss/postcss`
5. TypeScript strict mode, all `.svelte` files use `<script lang="ts">`
6. Repository must always be clean: commit useful changes, delete garbage immediately
7. **Production mindset**: ship behavior that works under load, with real Bitrix and Redis where applicable; avoid demo-only paths on public routes
8. **SSR for SEO**: put indexable content and metadata in `+page.server.ts` / layouts where appropriate; do not hide primary copy behind client-only gates

## Bitrix24

**Project skill**: [.cursor/skills/belledar-bitrix24-api/SKILL.md](.cursor/skills/belledar-bitrix24-api/SKILL.md) — REST patterns, env, troubleshooting.

**Role in the product**: Bitrix24 is the **system of record** for commerce data: **catalog** (products, sections), **orders**, **leads**, and optional **news/blog** (iblock) when configured. Integrations must stay **consistent and resilient** (typed mappers, stable JSON for APIs, graceful empty states when a slice is not wired).

**Quick switch**: `BITRIX24_MODE` in `app/.env` (see `.env.template`)

**Modes** (single switch in [`create-bitrix-repository.ts`](app/src/lib/server/bitrix24/create-bitrix-repository.ts); `hooks.server.ts` sets `event.locals.bitrix`):
- `mock`: [`mock-bitrix-repository.ts`](app/src/lib/server/bitrix24/mock-bitrix-repository.ts) → [`mock/mock-client.ts`](app/src/lib/server/bitrix24/mock/mock-client.ts) and fixtures
- `production`: [`rest-bitrix-repository.ts`](app/src/lib/server/bitrix24/rest-bitrix-repository.ts) → [`callRestMethod`](app/src/lib/server/bitrix24/client.ts) (`BITRIX24_WEBHOOK_URL` required)

**Env (never commit secrets)**:
- `BITRIX24_WEBHOOK_URL` — single incoming webhook base URL from Bitrix (**Торговый каталог**, **Интернет-магазин**, **CRM** in webhook rights, plus **iblock** if blog/news REST); listed under `https://{portal}/devops/list/`
- `BITRIX24_CATALOG_IBLOCK_ID` — trade catalog `iblockId` (default **14** if unset); confirm with `catalog.catalog.list` on the portal
- `BITRIX24_RATE_LIMIT_MS`, optional `REDIS_URL`

**SDK envelope**: `@bitrix24/b24jssdk` returns payloads under `_data.result`. [`callRestMethod`](app/src/lib/server/bitrix24/client.ts) unwraps to `{ result }` for REST slices built in [`catalog.ts`](app/src/lib/server/bitrix24/catalog.ts) (`createCatalogSlice`).

**Catalog pipeline**:
- Lists: `catalog.product.list`, `catalog.section.list` — filters use **`active`** (not `ACTIVE`), **`order`** (not raw `sort` string), category filter **`iblockSectionId`**
- Domain mapping: `locals.bitrix.catalog` (from `createCatalogSlice`); homepage catalog tiles in [`app/src/routes/+page.server.ts`](app/src/routes/+page.server.ts) use **root** sections with products in **subtree** (matches Figma grid intent)
- Smoke: `cd app && node scripts/utils/bitrix-test-connection.mjs` (loads `dotenv`; masks webhook in output)

**Docs**: [`docs/bitrix/`](docs/bitrix/) — API notes, webhooks, setup

**After webhook rotate or empty grids**: update server `app/.env`, redeploy; if `REDIS_URL` is set run `cd app && pnpm run cache:clear`

## Redis Cache

**Required for**: Production, integration tests
**Optional for**: Development (has fallback)

**Installation**: See [docs/setup/redis-installation.md](docs/setup/redis-installation.md)

**Configuration**: Set `REDIS_URL=redis://localhost:6379` in `app/.env`

**Implementation**: [`app/src/lib/server/cache/redis.ts`](app/src/lib/server/cache/redis.ts)

**Fallback**: If Redis unavailable, app calls Bitrix24 API directly without caching.

**Full flush**: With `REDIS_URL` set, `cd app && pnpm run cache:clear` removes **all** keys in that Redis database — use when catalog or product lists look stale or empty after Bitrix or env changes.

## File Structure
```
app/src/
├── routes/        # +page.svelte, +layout.svelte
├── lib/
│   ├── components/  # Header.svelte, Hero.svelte
│   │   ├── atoms/   # Button, Input, Badge
│   │   ├── molecules/ # SearchBar, Card
│   │   ├── organisms/ # Header, Hero, ContactForm
│   │   └── icons/   # Phone.svelte, Cart.svelte
│   ├── actions/   # Svelte actions (clickOutside)
│   ├── commands/  # Command pattern (keyboard shortcuts)
│   └── utils/     # Pure functions, API clients
├── app.css        # @import "tailwindcss";
└── static/        # /images/, /fonts/

prd/               # ARCHITECTURE.md, SPECS.md, VISUAL_TESTING.md
figma/specs/       # Node specs, screenshots, tokens
tests/visual/      # Playwright visual regression
```

## Responsive Design

**Breakpoints**: Mobile (375-1023px, default) | Desktop (1024px+, `lg:` prefix)

**No tablet**: Removed tablet breakpoint for simplicity. Only 2 viewports.

### Patterns

**Layout: Mobile stack, Desktop row**
```svelte
<div class="flex flex-col lg:flex-row gap-4 lg:gap-8">
  <div class="w-full lg:w-1/2">Left</div>
  <div class="w-full lg:w-1/2">Right</div>
</div>
```

**Grid: 2 col mobile, 4 col desktop**
```svelte
<div class="grid grid-cols-2 lg:grid-cols-4 gap-5">
  {#each items as item}
    <ItemCard {item} />
  {/each}
</div>
```

**Fluid Typography**
```svelte
<h1 class="text-[clamp(20px,5vw,40px)]">
  Scales from 20px to 40px
</h1>
```

**Responsive Width**
```svelte
<div class="w-full lg:w-[320px]">
  Full width mobile, fixed 320px desktop
</div>
```

**Centering: Mobile center, Desktop right**
```svelte
<div class="
  flex flex-col items-center lg:items-end
  mx-auto lg:mx-0
">
  Content
</div>
```

### Testing

**Playwright timeouts (fast smoke)**  
In `app/playwright.config.ts`, the **`e2e`** project uses **2000 ms** for `expect`, `actionTimeout`, and `navigationTimeout`; API checks in `tests/e2e/link-helpers.ts` use the same per-request budget. Default **`pnpm run test:e2e`** (mock) runs **sample** Bitrix routes only. Full category/brand/news/product matrices need **`E2E_FULL_BITRIX_SWEEP=1`** (`pnpm run test:e2e:sweep` locally; **`test:e2e:prod`** / **`test:smoke:staging`** set it). Deep internal-link clicking is **`pnpm run test:e2e:links`** (separate **`e2e-links`** project with relaxed timeouts).

**Visual Regression**
```bash
npx playwright test tests/responsive/component.spec.ts
```

**Update Baselines**
```bash
npx playwright test tests/responsive/ --update-snapshots
```

**LCP Validation**
```bash
npx playwright test tests/performance/lcp.spec.ts
```

**Viewports**: Always test at 375px, 1024px (boundary), 1440px

### Common Issues

**Fixed Width Overflow**
```svelte
<!-- Bad -->
<div class="w-[320px]">Overflows on 375px</div>

<!-- Good -->
<div class="w-full lg:w-[320px]">Responsive</div>
```

**Absolute Positioning**
```svelte
<!-- Bad -->
<div class="absolute left-[137px] top-[580px]">Broken</div>

<!-- Good -->
<div class="absolute inset-x-5 bottom-20 lg:right-20 lg:left-auto">
  Responsive
</div>
```

**Non-Fluid Typography**
```svelte
<!-- Bad -->
<h1 class="text-[80px]">Huge on mobile</h1>

<!-- Good -->
<h1 class="text-[clamp(40px,10vw,80px)]">Scales</h1>
```

### Checklist

Before committing responsive changes:
- [ ] Test at 375px (mobile)
- [ ] Test at 1024px (breakpoint boundary)
- [ ] Test at 1440px (desktop)
- [ ] Run `pnpm run check` (TypeScript)
- [ ] Update visual regression baselines if layout changed
- [ ] Check LCP hasn't regressed (< 1.5s mobile)

## Commands

### Dev Workflow
```bash
# Start dev server
cd app && pnpm run dev

# Type check
pnpm run check

# Visual tests (regression + Figma validation)
pnpm run test:visual

# Update baselines
UPDATE_SNAPSHOTS=1 pnpm run test:visual

# Storybook
pnpm run storybook
pnpm run test:storybook
```

### Create Component
**Trigger**: User asks "add component", "create section"
**Steps**:
1. Create `app/src/lib/components/{Name}.svelte`
2. Use Svelte 5 Runes pattern:
```svelte
<script lang="ts">
 interface Props { title: string; }
 let { title }: Props = $props();
 let count = $state(0);
</script>
```
3. Add Tailwind utilities
4. Run `pnpm run check`
**Done**: TypeScript passes, component renders

### Create Icon
**Trigger**: User asks "add icon"
**Pattern** (verified Phone.svelte):
```svelte
<script lang="ts">
 let { class: className = '' } = $props();
</script>
<svg class={className} viewBox="0 0 16 16" fill="none">
 <path d="..." fill="currentColor"/>
</svg>
```
**Done**: Icon accepts className, uses currentColor

### Implement from Figma
**Trigger**: User provides Figma URL or node ID
**Steps**:
1. Save spec: `figma/specs/{component}-{nodeId}.md`
2. Figma MCP: `get_design_context`, `get_screenshot`, `get_metadata`
3. Download assets to `app/static/images/`
4. Implement component (React→Svelte 5)
5. Create `{Component}.stories.svelte`
6. Validate: Compare with Figma screenshot via Playwright
**Done**: Visual diff < 2%, all specs met

### Visual Validation
**Trigger**: User says "check design", "validate implementation", "найди отличия"
**Steps**:
1. Get Figma screenshot (NEVER resize)
2. Save to `tests/visual/fixtures/figma/{desktop|mobile}/{section}.png`
3. Run `UPDATE_SNAPSHOTS=1 pnpm run test:visual`
4. Run `pnpm run test:visual`
5. Check `tests/visual/diffs/` for failures
**Thresholds**: 0.05% strict, 2% warning, 5% fail
**Done**: All tests pass < 0.05% diff

### Extract All Components
**Trigger**: User says "extract components", "get all Figma components"
```bash
export FIGMA_TOKEN=figd_xxx
cd app && node scripts/extract-all-figma-components.mjs
```
**Output**: `figma/specs/nodes/*.json`, `manifest.json`
**Done**: 69 components extracted with specs

### Fix TypeScript Errors
**Trigger**: `pnpm run check` fails
**Steps**:
1. Run `pnpm run check`
2. Fix common issues:
   - Form: `(e: SubmitEvent) => void`
   - Mouse: `(e: MouseEvent) => void`
   - Input: `(e: Event & { currentTarget: HTMLInputElement })`
3. Re-run check
**Done**: Check passes with no errors

### Git Workflow
```bash
# Semantic commits
git commit -m "feat: add Hero component"
git commit -m "fix: Header mobile menu z-index"
git commit -m "chore: delete unused scripts"

# Precommit: ESLint + Prettier (~2s)
# Pre-push: Type-check + visual tests (~30-60s)

# Bypass (only if needed)
git commit --no-verify
git push --no-verify
```

## Figma Integration

### Node-by-Node Pattern
Process one Figma node completely:
1. Spec → Implementation → Storybook → Validation
2. Use parallel subagents for independent nodes
3. Each node: `figma/specs/{component}-{nodeId}.md`

### URL Parsing
`node-id=1-247` → `1:247` (replace `-` with `:`)

### Assets
28 assets in `app/static/images/` (~134MB)
- Organized: hero/, about/, portfolio/, products/, blog/, icons/
- Re-download: `node scripts/download-figma-all-assets.mjs`
- ⚠️ Compress to 2-3MB before production

### Design Tokens
```css
/* app/src/lib/design-system.css */
--color-primary: #1c1c1c;
--color-primary-dark: #191e39;
--color-accent: #c78c55;
--font-size-h1-fluid: clamp(40px, 3.76vw + 25.9px, 80px);
--section-padding-y-fluid: clamp(40px, 3.76vw + 25.9px, 80px);
```

## Testing

### Visual Tests
- **Regression**: Dev vs dev (0.05% threshold) - catches UI breaks
- **Figma validation**: Dev vs Figma (0.5% threshold) - design fidelity
- **Location**: `tests/visual/`, `tests/regression/`, `tests/figma-validation/`
- **Tools**: Playwright + pixelmatch + Storybook

### Critical Rules
- NEVER resize/extend baselines (causes color inversion)
- Use original Figma exports only
- Test sections separately (Hero.spec.ts, Header.spec.ts)
- Use `data-testid` for isolation

### Dual MCP Verification
If diff > 2%:
1. Figma MCP: `get_design_context` (design specs)
2. Playwright MCP: Browser computed styles
3. Compare: Figma → Code → Browser
4. Verdict: If all match, regenerate baseline

## Orchestration

### /orchestrate-figma {URL}
**7-phase Figma-to-Svelte pipeline**:
1. Scaffolding: Playwright, Storybook, dirs
2. Extraction: figma-analyzer gets all data
3. Implementation: Parallel component-builder agents
4. Stories: Parallel storybook-author agents
5. Validation: visual-validator runs tests
6. Correction: correction-loop fixes (max 5 iterations)
7. Quality Gate: Final verification
**Fidelity**: 95-98% pixel-perfect
**Time**: 15-25 min

### /rebuild-from-export {HTML_PATH}
**8-phase HTML-to-SSR pipeline**:
1. Prerequisites: Deps, dev server, Storybook
2. Analysis: html-analyzer parses export
3. Assets: asset-pipeline extracts/optimizes (parallel)
4. Components: component-reconstructor builds Svelte
5. Styles: style-migrator → Tailwind + tokens
6. SSR: ssr-enhancer adds lazy-load, preload
7. Tests: storybook-author (parallel)
8. Validation: visual-validator, auditors (parallel)
9. Correction: correction-loop (max 3 cycles)
10. Quality Gate: Production report
**Fidelity**: 85-95%
**Time**: 10-15 min

## Agent Ownership
| Agent | Writes to | Mode |
|---|---|---|
| figma-analyzer | figma/specs/, _figma-analysis/ | write |
| token-architect | app/src/lib/styles/, utils/ | write |
| component-builder | app/src/lib/components/ | write |
| page-assembler | app/src/routes/ | write |
| storybook-author | **/*.stories.svelte | write |
| visual-validator | tests/visual/, deviation-report.json | write |
| pixel-auditor | _audit-reports/ | read + report |
| responsive-auditor | _audit-reports/ | read + report |
| correction-loop | reads all, dispatches fixes | orchestrator |

## Patterns

### Component
```svelte
<script lang="ts">
 interface Props { title: string; price?: number; }
 let { title, price = 0 }: Props = $props();
 let count = $state(0);
 let total = $derived(count * price);
</script>
```

### Icon
```svelte
<script lang="ts">
 let { class: className = '' } = $props();
</script>
<svg class={className} viewBox="0 0 16 16" fill="none">
 <path d="..." fill="currentColor"/>
</svg>
```

### Logic Separation
```typescript
// utils/products-api.ts
export async function fetchProducts(): Promise<Product[]> {
 const res = await fetch('/api/products');
 return res.json();
}
```

### Atomic Design
- Atoms: Button, Input (single-purpose)
- Molecules: SearchBar = Input + Button + Icon
- Organisms: Header, Hero (full sections)

## Agent Capabilities

### Autonomous (no approval)
- Read files, understand architecture
- Create/modify components (verified patterns)
- Add Tailwind utilities
- Fix TypeScript errors
- Create icons in `icons/`
- Update docs
- Delete unused code

### Requires Approval
- Install dependencies
- Modify configs (tsconfig, tailwind, vite, postcss)
- Change SvelteKit adapter
- Git push
- Change dev server port

## Subagents

### Task(explore)
**When**: Understand codebase patterns, find file usage
**Thoroughness**: quick | medium | very thorough
```
Task(explore, "medium", "Find all $state() patterns")
```

### Task(generalPurpose)
**When**: Multi-step workflows, Figma integration, complex analysis
```
Task(generalPurpose, "Extract Figma design tokens from node 1:247")
```

### Task(browser-use)
**When**: Test in browser, verify rendering
```
Task(browser-use, "Navigate to Storybook, screenshot Hero section")
```

### Parallel Strategy
Launch 2-3 agents for independent areas:
```
Task(explore, "medium", "Find color patterns")
Task(explore, "medium", "Find Svelte 5 Runes usage")
Task(generalPurpose, "Extract Figma tokens")
```

## References

### Specs
- [prd/ARCHITECTURE.md](prd/ARCHITECTURE.md) - System architecture, SSR, Bitrix24
- [prd/SPECS.md](prd/SPECS.md) - Behavioral specifications
- [prd/VISUAL_TESTING.md](prd/VISUAL_TESTING.md) - Testing strategy, correction loop

### Components
- [app/src/lib/components/AGENTS.md](app/src/lib/components/AGENTS.md) - Component patterns

### Agents
- [.cursor/agents/](.cursor/agents/) - Agent definitions (figma-analyzer, component-builder, etc.)
- [.cursor/commands/](.cursor/commands/) - Custom commands (orchestrate-figma, rebuild-from-export)

### Docs
- [Belledar Bitrix24 skill](.cursor/skills/belledar-bitrix24-api/SKILL.md)
- [docs/bitrix/](docs/bitrix/)
- [Svelte 5 Migration](https://svelte.dev/docs/svelte/v5-migration-guide)
- [Svelte Actions](https://svelte.dev/docs/svelte/svelte-action)
- [Command Pattern](https://refactoring.guru/design-patterns/command)

## External Knowledge

### Use WebSearch
- Svelte 5 Runes syntax → "Svelte 5 runes migration guide 2026"
- SvelteKit 2.x features → "SvelteKit 2 load functions 2026"
- Tailwind v4 → "Tailwind CSS v4 new features 2026"

### Use Figma MCP
- `get_design_context` (fileKey: DJBC63r2JueF1NbN1TxFzK)
- `get_metadata` (tokens, components)
- `get_screenshot` (visual comparison)

### Use user-context7 MCP
- `get-docs` (latest Svelte, SvelteKit, Tailwind)

### Use Memory MCP
- `create_entities` (store user info, preferences)
- `create_relations` (connect entities)
- `add_observations` (add facts to entities)
- `read_graph` (retrieve stored knowledge)
- `search_nodes` (search knowledge graph)
- Storage: `.cursor/memory.json`

### Use Think Tool MCP
- `think` (structured reasoning scratchpad)
- `get_thoughts` (retrieve recorded thoughts)
- `clear_thoughts` (reset thinking process)
- `get_thought_stats` (analyze patterns)
- Use before complex decisions, multi-step tasks, policy checks

**Priority**: Codebase patterns > user-context7 > WebSearch > Assumptions
