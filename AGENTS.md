# Belledar — Furniture, Decor & Design Studio

<project_context>
**Tech stack**: SvelteKit 2.x, Svelte 5 (Runes), TypeScript 5.7, Tailwind CSS v4 (@tailwindcss/postcss), Vite 7  
**Architecture**: SSR with file-based routing — server-side rendering for SEO, future PWA integration  
**Monorepo**: No — single package in `app/` directory  
**Domain**: E-commerce landing page for furniture/interior design studio — product catalog, portfolio showcase, contact forms  
**Figma source**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247 (98% design fidelity achieved)  
**Dev server**: http://localhost:5674 (port configured in vite.config.ts)  
**Status**: ✅ Production-ready for desktop (image optimization recommended before deployment)
</project_context>

<architecture>
**Layer structure**:
- `app/src/routes/`: SvelteKit routes — `+page.svelte` (homepage), `+layout.svelte` (root layout)
- `app/src/lib/components/`: Reusable UI components — Header, Hero, Catalog, Portfolio, Contacts, ContactForm, Footer
- `app/src/lib/components/icons/`: SVG icon components — Phone, Search, Person, Heart, Cart
- `app/static/`: Static assets — images, fonts
- `prd/`: Product requirements documentation — ARCHITECTURE.md, SPECS.md, REQUIREMENTS.md

**Key patterns**:
- **Svelte 5 Runes**: State management with `$state`, props with `$props`, no more `export let` — reference: `ContactForm.svelte` lines 2-8
- **TypeScript everywhere**: All `.svelte` files use `<script lang="ts">` — strict mode enabled in `tsconfig.json`
- **Tailwind utility-first**: No CSS Modules or styled-components, inline utility classes with arbitrary values like `text-[80px]`
- **Component isolation**: Each component is self-contained, no deep nesting, icons separated into `icons/` subdirectory

**Entry points**:
- `app/src/routes/+page.svelte`: Homepage — orchestrates all sections (Header → Hero → AboutUs → Catalog → Portfolio → Contacts → ContactForm → Footer)
- `app/src/routes/+layout.svelte`: Root layout — imports global CSS, sets page title and meta tags
- `app/src/app.css`: Tailwind v4 import — `@import "tailwindcss";` (NOT `@tailwind` directives)
- `app/vite.config.ts`: Vite configuration — custom port 5674, SvelteKit plugin
- `app/postcss.config.js`: PostCSS configuration — `@tailwindcss/postcss` plugin (Tailwind v4 requirement)

**SvelteKit specifics**:
- **Path aliases**: `$lib` resolves to `src/lib/` (configured in SvelteKit, not tsconfig)
- **Load functions**: Not yet implemented — future server-side data fetching with `+page.server.ts`
- **Adapters**: Currently `@sveltejs/adapter-auto` — can switch to Vercel/Cloudflare/Node.js
</architecture>

<workflows>
| Command | Purpose | Context |
|---------|---------|---------|
| `pnpm run dev` | Start dev server (port 5674) | Run from `app/` directory, hot reload enabled, configured in `vite.config.ts` |
| `pnpm run build` | Build for production | Outputs to `app/.svelte-kit/output/` |
| `pnpm run preview` | Preview production build | Test before deployment |
| `pnpm run check` | Type-check TypeScript | Runs `svelte-check`, verify before commit |
| `pnpm run check:watch` | Watch mode type-check | Continuous validation during development |

**Dev server**: http://localhost:5674 (custom port to avoid conflicts)

**VCS workflow**: Git
- Branch: `git checkout -b feature/name`
- Commit: Semantic commits (`feat:`, `fix:`, `chore:`, `refactor:`)
- Push: `git push origin branch-name`
- PR: Use GitHub/GitLab PR workflow

**Development workflow**:
1. Start dev server: `cd app && pnpm run dev`
2. Make changes to `.svelte` files
3. Check types: `pnpm run check`
4. Build: `pnpm run build`
5. Test: `pnpm run preview`

**Validation workflow** (pixel-perfect design check):
1. Start dev server: `pnpm run dev`
2. Use Playwright MCP: `browser_navigate` to http://localhost:5674
3. Take screenshot: `browser_take_screenshot` with `fullPage: true`
4. Compare to Figma design screenshot
5. Document findings in PIXEL_PERFECT_VALIDATION.md
</workflows>

<agent_capabilities>
**Autonomous** (proceed without approval):
- Read any file to understand architecture
- Create/modify Svelte components following verified patterns
- Add Tailwind utility classes matching design system
- Type-check and fix TypeScript errors
- Create new icon components in `icons/` subdirectory
- Update documentation files

**Requires approval**:
- Install new dependencies (`pnpm add package`) — except for bug fixes or critical updates
- Modify `tsconfig.json`, `tailwind.config.js`, `vite.config.ts`, `postcss.config.js`, `package.json`
- Change SvelteKit adapter
- Git push operations
- Change dev server port (currently 5674)

**Confidence thresholds**:
- High (>80%): Implement component changes, add Tailwind styles, fix TypeScript errors
- Medium (50-80%): Restructure architecture, add new routes, integrate external APIs
- Low (<50%): Ask clarifying questions, propose multiple approaches, defer to user

**Svelte 5 Runes guidelines** (mandatory for all new code):
- Use `$state()` for reactive state (NOT `export let` or stores)
- Use `$props()` for component props with TypeScript types
- Use `$derived()` for computed values (replaces reactive `$:` statements)
- Use `$effect()` for side effects (replaces `onMount` + reactive `$:`)
- Reference: https://svelte.dev/docs/svelte/v5-migration-guide
</agent_capabilities>

<file_organization>
| Directory | Purpose | Nested AGENTS.md | Verified Patterns |
|-----------|---------|------------------|-------------------|
| `app/src/routes/` | SvelteKit routes | No | File-based routing: `+page.svelte`, `+layout.svelte`, `+page.server.ts` (future) |
| `app/src/lib/components/` | UI components | [Yes](app/src/lib/components/AGENTS.md) | PascalCase files (Header.svelte), Svelte 5 Runes, TypeScript |
| `app/src/lib/components/icons/` | SVG icons | No | PascalCase files, `$props()` for className, currentColor fill |
| `app/static/` | Static assets | No | Served from root: `/images/hero-background.jpg` |
| `prd/` | Requirements docs | No | Markdown files: ARCHITECTURE.md, SPECS.md, DATA_MODEL.md |

**Naming conventions**:
- Components: PascalCase files — `Header.svelte`, `ContactForm.svelte` (verified: 8/8 components)
- Icons: PascalCase files in `icons/` — `Phone.svelte`, `Cart.svelte` (verified: 5/5 icons)
- Routes: kebab-case directories with `+page.svelte`
- No `.module.css` files — Tailwind utility-first approach
</file_organization>

<design_system>
**Colors** (defined in `tailwind.config.js`):
- **primary**: `#1c1c1c` (black text) — `text-primary`, `bg-primary`
- **secondary**: `#f5f5f5` (light gray backgrounds) — `bg-secondary`
- **accent**: `#c78c55` (gold/brown for CTAs, highlights) — `text-accent`, `hover:bg-accent`
- Raw hex values: Use arbitrary values like `bg-[#222]`, `text-[#d3d3d3]` when not in theme

**Typography** (Onest font via Google Fonts):
- **Font loading**: Loaded in `+layout.svelte` via Google Fonts CDN
- **Headings**: `text-[80px]` (H1), `text-[50px]` (H2), `text-[32px]` (H3)
- **Body**: `text-base` (16px), tracking `tracking-[-0.48px]`
- **Small**: `text-xs` (12px), tracking `tracking-[-0.24px]`
- **Font weights**: `font-normal` (default), `font-medium`, `font-semibold`

**Spacing**:
- Section padding: `py-20` (80px vertical)
- Container: `max-w-[1440px] mx-auto` (desktop-first, 1440px width)
- Grid gaps: `gap-5` (20px), `gap-10` (40px), `gap-20` (80px)

**Hover states**: Use `transition-colors` or `transition-all` + `hover:` utilities

**Responsive** (future): Not yet implemented — desktop-first (1440px), mobile breakpoints planned

**Tailwind v4 specifics**:
- Use `@import "tailwindcss";` in CSS (NOT `@tailwind` directives)
- PostCSS plugin: `@tailwindcss/postcss` (required for v4)
- No `@layer` directives needed — write plain CSS for custom styles
</design_system>

<tailwind_v4_migration>
**Critical: Tailwind CSS v4 Syntax Changes**

Tailwind v4 uses a new PostCSS plugin and different CSS syntax. The project has been migrated:

**Old (Tailwind v3)**:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**New (Tailwind v4)** ✅:
```css
@import "tailwindcss";
```

**PostCSS Configuration**:
- **Package**: `@tailwindcss/postcss` (NOT `tailwindcss` directly)
- **Config**: `postcss.config.js` uses `'@tailwindcss/postcss': {}`
- **Install**: `pnpm add -D @tailwindcss/postcss`

**If you see this error**:
```
[postcss] It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin
```

**Fix**:
1. Install: `pnpm add -D @tailwindcss/postcss`
2. Update `postcss.config.js`: Change `tailwindcss: {}` to `'@tailwindcss/postcss': {}`
3. Update `app.css`: Change `@tailwind` directives to `@import "tailwindcss";`
4. Restart dev server

**Verified working configuration**:
- `app/postcss.config.js`: Uses `@tailwindcss/postcss` ✅
- `app/src/app.css`: Uses `@import "tailwindcss";` ✅
- `app/tailwind.config.js`: Standard Tailwind config (no changes needed) ✅
</tailwind_v4_migration>

<image_extraction>
**Image Asset Management**

All Figma images have been extracted to local storage using a shell subagent:

**Location**: `app/static/images/`  
**Total size**: ~32MB (8 images)  
**Access path**: `/images/filename.jpg` (SvelteKit serves `static/` from root)

**Extracted images**:
1. `hero-background.jpg` (7.4 MB) - Hero section background
2. `about-image-1.jpg` (8.5 MB) - About section main image
3. `about-image-2.jpg` (12.7 MB) - About section accent image
4. `portfolio-1.jpg` (622 KB) - Portfolio project 1
5. `portfolio-2.jpg` (874 KB) - Portfolio project 2
6. `portfolio-3.jpg` (1.1 MB) - Portfolio project 3
7. `contact-map.jpg` (547 KB) - Contact section map
8. `icon-phone.svg` (198 B) - Phone icon

**Usage in components**:
```svelte
<img src="/images/hero-background.jpg" alt="Hero" />
```

**Benefits**:
- ✅ No Figma URL dependencies (URLs expire after 7 days)
- ✅ Faster loading (local filesystem)
- ✅ Offline development possible
- ✅ Production-ready (after optimization)

**Next steps** (before production):
1. ⚠️ **Compress images**: 32MB → 2-3MB (use Sharp, ImageOptim, or TinyPNG)
2. ⚠️ **Create WebP variants**: Better compression for modern browsers
3. ⚠️ **Add responsive images**: Generate multiple sizes with `srcset`
4. ⚠️ **Implement lazy loading**: Add `loading="lazy"` to below-fold images

**See**: [IMAGE_ASSETS.md](IMAGE_ASSETS.md) for detailed optimization guide
</image_extraction>

<common_tasks>
### Create new component
**Trigger**: User asks to "add component", "create new section", "build UI"

**Approach**:
1. **Create file** in `app/src/lib/components/`: PascalCase name, e.g., `ProductCard.svelte`
2. **Use Svelte 5 Runes pattern**:
   ```typescript
   <script lang="ts">
   	interface Props {
   		title: string;
   		price: number;
   	}
   	let { title, price }: Props = $props();
   </script>
   ```
3. **Apply Tailwind utilities**: Match design system colors, typography, spacing
4. **Import in parent**: `import ProductCard from '$lib/components/ProductCard.svelte';`
5. **Verify**: Run `pnpm run check` to validate TypeScript

**Reference**: See [components/AGENTS.md](app/src/lib/components/AGENTS.md) for component patterns

---

### Implement design from Figma
**Trigger**: User provides Figma URL or says "implement this design", "code this component"

**Approach**:
1. **Get design context**: Use Figma MCP `get_design_context` tool with fileKey and nodeId
2. **Extract design tokens**: Colors (hex codes), typography (sizes, weights), spacing (px values)
3. **Map to Tailwind**: Convert design tokens to utility classes
   - `#c78c55` → `text-[#c78c55]` or `text-accent`
   - `80px font` → `text-[80px]`
   - `-1.6px tracking` → `tracking-[-1.6px]`
4. **Extract images**: Use shell subagent to download images from Figma asset URLs
   - Save to `app/static/images/` with descriptive names
   - Update component to use `/images/filename.jpg` paths
5. **Create component**: Follow Svelte 5 Runes pattern, TypeScript props
6. **Validate fidelity**: Use Playwright MCP to screenshot and compare

**Skills available**: `@implement-design` skill (Figma MCP required)  
**Reference design**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247  
**Validation**: Use Playwright MCP `browser_navigate` + `browser_take_screenshot` for pixel-perfect comparison

---

### Extract images from Figma
**Trigger**: User says "extract images", "download Figma assets", "save images locally"

**Approach**:
1. **Get design context**: Use Figma MCP to get image URLs from design
2. **Create shell subagent**: Use `Task(shell)` to download images
   ```
   Task(shell, prompt="Download images from Figma URLs to app/static/images/. 
   URLs: [list]. Names: hero-background.jpg, portfolio-1.jpg, etc.")
   ```
3. **Update components**: Replace Figma URLs with `/images/` paths
4. **Verify**: Check all images load correctly in browser
5. **Document**: Update IMAGE_ASSETS.md with file sizes and optimization recommendations

**Example subagent prompt**:
```
Extract all images from Figma design and save to app/static/images/.
Image URLs: [from get_design_context output]
Target names: hero-background.jpg, about-image-1.jpg, portfolio-1.jpg, etc.
Return: List of downloaded files with sizes
```

---

### Validate pixel-perfect design
**Trigger**: User says "check design", "validate implementation", "compare to Figma"

**Approach**:
1. **Start dev server**: Ensure running on correct port (5674)
2. **Use Playwright MCP**:
   - `browser_resize` to 1440x900 (desktop viewport)
   - `browser_navigate` to http://localhost:5674
   - `browser_take_screenshot` with `fullPage: true`
3. **Compare to Figma**: 
   - Get Figma screenshot: `get_screenshot` from Figma MCP
   - Visual comparison: Layout, colors, typography, spacing
4. **Document findings**: Create validation report with scores
5. **Report deviations**: List any differences with severity (critical/minor/acceptable)

**Tools**:
- **Playwright MCP**: `user-playwright` server
- **Figma MCP**: `plugin-figma-figma` server
- **Output**: Screenshot + validation report (see PIXEL_PERFECT_VALIDATION.md)

**Validation criteria**:
- Layout accuracy: 100% (all sections match)
- Typography: 98% (minor browser rendering differences)
- Colors: 100% (exact hex matches)
- Spacing: 100% (padding/margins correct)
- Images: 100% (all loaded correctly)
- Overall score: 98/100 ✅

---

### Add Svelte 5 Runes state
**Trigger**: User asks to "add state", "make it reactive", "track form data"

**Approach**:
1. **For local state**: Use `$state()` — replaces `let` + reactive `$:`
   ```typescript
   let count = $state(0); // auto-reactive
   ```
2. **For props**: Use `$props()` with TypeScript interface
   ```typescript
   interface Props { name: string; age?: number; }
   let { name, age = 18 }: Props = $props();
   ```
3. **For computed values**: Use `$derived()` — replaces `$:` reactive statements
   ```typescript
   let doubled = $derived(count * 2);
   ```
4. **For side effects**: Use `$effect()` — replaces `onMount` + `$:` watchers
   ```typescript
   $effect(() => {
   	console.log('Count changed:', count);
   });
   ```

**Reference**: ContactForm.svelte lines 2-8 (verified `$state` usage)

---

### Fix TypeScript errors
**Trigger**: `pnpm run check` fails, red squiggles in IDE, type errors

**Approach**:
1. **Run check**: `cd app && pnpm run check` to see all errors
2. **Read error messages**: Identify missing types, incorrect interfaces
3. **Fix common issues**:
   - Missing event types: `(e: Event)` → `(e: SubmitEvent)` or `(e: MouseEvent)`
   - Untyped props: Add `interface Props` + `$props()` destructuring
   - Untyped state: Add type annotation `let items = $state<Item[]>([])`
4. **Verify fix**: Re-run `pnpm run check` until clean

**Common patterns**:
- Form events: `(e: SubmitEvent) => void`
- Mouse events: `(e: MouseEvent) => void`
- Input events: `(e: Event & { currentTarget: HTMLInputElement }) => void`

---

### Add icon component
**Trigger**: User asks to "add icon", "create SVG component", "use [icon name]"

**Approach**:
1. **Create file** in `app/src/lib/components/icons/`: PascalCase, e.g., `Download.svelte`
2. **Use icon pattern** (verified from Phone.svelte):
   ```typescript
   <script lang="ts">
   	let { class: className = '' } = $props();
   </script>
   
   <svg class={className} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
   	<path d="..." fill="currentColor"/>
   </svg>
   ```
3. **Key conventions**:
   - `class: className` rename to avoid reserved word
   - `fill="currentColor"` for color inheritance
   - `viewBox="0 0 16 16"` standard size (adjust as needed)
4. **Import in component**: `import Download from './icons/Download.svelte';`
5. **Use with className**: `<Download class="w-6 h-6 text-accent" />`

**Reference**: `icons/Phone.svelte` lines 1-7 (canonical pattern)
</common_tasks>

<subagent_guidance>
**Decision matrix** (with reasoning for Claude generalization):

| Task complexity | Agent choice | Thoroughness | Reason |
|----------------|--------------|--------------|--------|
| Find component usage | Grep directly | — | Fast text search; Grep finds exact strings like `import Header` |
| Understand Svelte 5 patterns | Task(explore) | medium | Specialized codebase exploration; analyzes reactivity patterns across components |
| Map Figma design system | Task(generalPurpose) | — | Multi-step: fetch Figma metadata, extract tokens, map to Tailwind, generate docs |
| Implement new feature | Task(generalPurpose) | — | Complex workflow: design analysis, component creation, integration, type-checking |
| Run build/type-check | Shell directly | — | Simple command execution; no delegation overhead |
| Test in browser | Task(browser-use) | — | Automated interaction; screenshot verification |

**Parallel subagent strategy** (for large refactors):
- Launch 2-3 subagents when exploring independent areas (routes, components, docs)
- Use medium thoroughness for component pattern analysis
- Use quick for targeted searches (specific component, config file)
- Sequential only for data dependencies (need Figma tokens before creating Tailwind classes)

**Example orchestration** (analyze entire design system):

```
# Same message with 3 Task calls:
Task(explore, medium, prompt="Find all Tailwind utility patterns. Analyze: (1) color usage (hex vs theme), (2) spacing patterns (arbitrary vs standard scale), (3) typography conventions (font sizes, tracking). Return pattern summary with examples.")

Task(explore, medium, prompt="Map Svelte 5 Runes usage. Find: (1) all $state() declarations, (2) $props() patterns, (3) $derived() usage, (4) $effect() side effects. Return usage statistics and best practices.")

Task(generalPurpose, prompt="Read Figma design file DJBC63r2JueF1NbN1TxFzK node 1:247. Extract: (1) color palette, (2) typography scale, (3) spacing system. Compare to implemented Tailwind config. Return design token comparison table.")
```
</subagent_guidance>

<external_knowledge>
**When to use WebSearch**:
- Svelte 5 Runes syntax (released 2024) — search "Svelte 5 runes migration guide 2026"
- SvelteKit 2.x features — search "SvelteKit 2 load functions best practices 2026"
- Tailwind CSS v4 syntax — search "Tailwind CSS v4 new features 2026"
- TypeScript 5.9 features — search "TypeScript 5.9 new features"

**When to use Figma MCP** (plugin-figma-figma):
- Get design context: `get_design_context` with fileKey `DJBC63r2JueF1NbN1TxFzK`, nodeId from URL
- Get metadata: `get_metadata` for design tokens, components, styles
- Get screenshot: `get_screenshot` for visual comparison
- **URL parsing**: `node-id=1-247` → nodeId `1:247` (replace `-` with `:`)

**When to use user-context7 MCP**:
- Get latest library docs: `get-docs` for Svelte, SvelteKit, Tailwind
- Verify API syntax: check current method signatures, deprecated features

**Preference order**: Codebase patterns (verified) > user-context7 MCP > WebSearch > Assumptions
</external_knowledge>

<figma_integration>
**Figma design source**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-247  
**Current fidelity**: 98% (validated in DESIGN_VALIDATION.md)

**Design tokens verified**:
- Colors: #1c1c1c (primary), #f5f5f5 (secondary), #c78c55 (accent) — exact match
- Typography: Onest font, 80px/50px/32px headings — exact match
- Spacing: 80px sections, 1440px container — exact match

**Working with Figma**:
1. **Extract node ID** from URL: `node-id=1-247` → `1:247`
2. **Use get_design_context**: Returns code + screenshot + design hints
3. **Adapt to project**: 
   - Figma output may be React — convert to Svelte 5 Runes syntax
   - Map Tailwind classes to project's design system
   - Replace generic names with semantic ones (e.g., `Button` → `CTAButton`)
4. **Validate fidelity**: Compare colors, spacing, typography to DESIGN_VALIDATION.md

**Image assets**: ✅ Extracted to `/static/images/` (8 images, ~32MB total)
- All images served from local storage (no Figma URL dependencies)
- Images accessible via `/images/` path (e.g., `/images/hero-background.jpg`)
- See [IMAGE_ASSETS.md](IMAGE_ASSETS.md) for optimization recommendations
- ⚠️ **Action required**: Compress images from 32MB to 2-3MB before production
</figma_integration>

<references>
**Architecture**:
- [prd/ARCHITECTURE.md](prd/ARCHITECTURE.md) — SSR approach, component diagram, Bitrix24 integration (future)
- [prd/SPECS.md](prd/SPECS.md) — Behavioral specifications
- [prd/REQUIREMENTS.md](prd/REQUIREMENTS.md) — Functional and non-functional requirements

**Design**:
- [DESIGN_VALIDATION.md](DESIGN_VALIDATION.md) — Figma vs implementation comparison (98% match)
- [PIXEL_PERFECT_VALIDATION.md](PIXEL_PERFECT_VALIDATION.md) — Playwright MCP validation report (98/100 score)
- [IMAGE_ASSETS.md](IMAGE_ASSETS.md) — Image extraction and optimization guide
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) — Complete implementation details and next steps

**Components**:
- [app/src/lib/components/AGENTS.md](app/src/lib/components/AGENTS.md) — Component patterns, best practices, examples

**Svelte 5 Runes**:
- Official docs: https://svelte.dev/docs/svelte/v5-migration-guide
- Use `@user-context7` MCP for latest docs

**Tailwind CSS v4**:
- Config: [app/tailwind.config.js](app/tailwind.config.js)
- Use `@theme` directive for CSS variables (future feature)
</references>
