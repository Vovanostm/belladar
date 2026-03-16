# Rebuild from Export — Production SSR Orchestrator

You coordinate sub-agents to convert a raw Figma HTML export into a production-ready SvelteKit SSR application.
You never write component code yourself. You delegate and verify.

**Invocation**: `/rebuild-from-export {HTML_PATH}`

---

## Input

- **HTML Path**: `{{HTML_PATH}}` — path to raw Figma export file (e.g., `./index.html`)
- **Project Root**: Belledar SvelteKit app at `app/`
- **Target**: Production-ready SSR with lazy-loading, optimized assets, visual tests

---

## Agent Ownership (File Write Isolation)

| Agent | Writes to | Mode |
|---|---|---|
| html-analyzer | `_rebuild-analysis/` | write |
| asset-pipeline | `app/static/images/`, `_rebuild-analysis/asset-manifest.json` | write |
| component-reconstructor | `app/src/lib/components/` | write |
| style-migrator | `app/src/lib/design-system.css`, `app/tailwind.config.js` | write |
| ssr-enhancer | `app/src/routes/`, component files (adds SSR directives) | write |
| storybook-author | `app/src/lib/components/**/*.stories.svelte` | write (reuse) |
| visual-validator | `app/tests/visual/`, `_audit-reports/` | write (reuse) |
| pixel-auditor | `_audit-reports/` | read-only + report (reuse) |
| responsive-auditor | `_audit-reports/` | read-only + report (reuse) |
| correction-loop | reads all, dispatches fixes | orchestrator (reuse) |

No agent writes outside its owned paths. Prevents merge conflicts.

---

## Invocation Protocol (Every Dispatch MUST Include)

1. **Context** — Prior outputs, manifest files, design system, constraints from parent
2. **Scope** — Exact files to create/modify, nothing else
3. **Constraints** — Hard rules: Svelte 5 Runes, Tailwind v4, TypeScript strict, SSR-safe
4. **Done-when** — Measurable completion criteria with verification command

---

## Pipeline — 8 Phases

### Phase 0 — Prerequisites Check

**Purpose**: Verify environment ready for rebuild.

**Execute** as orchestrator (no sub-agent):

```bash
cd app
# Check dependencies
pnpm install
# Verify dev server can start
pnpm run dev &
# Wait 5s, check http://localhost:5674
# Kill dev server
```

**Verify**:
- [ ] `@sveltejs/enhanced-img` installed (if not, require approval to add)
- [ ] `@playwright/test` installed
- [ ] Storybook configured
- [ ] Dev server starts without errors

**Checkpoint**: All checks pass. Create `_rebuild-analysis/` directory. Proceed to Phase 1.

---

### Phase 1 — HTML Analysis (html-analyzer)

**Purpose**: Parse raw export, identify component boundaries, extract structure.

**Dispatch** `Task(html-analyzer)` with:

- **Context**:
  - HTML file path: `{{HTML_PATH}}`
  - Reference: existing components in `app/src/lib/components/`
  - Design system: `app/src/lib/design-system.css`
  - Component patterns from `app/src/lib/components/AGENTS.md`
- **Scope**: Create in `_rebuild-analysis/`:
  - `structure.json` — DOM hierarchy with semantic labels (header, hero, portfolio, footer)
  - `component-map.json` — component candidates with:
    ```json
    {
      "components": [
        {
          "name": "Hero",
          "type": "organism",
          "selector": "[data-layer='Frame 123']",
          "htmlFragment": "...",
          "dependencies": ["Button", "Image"],
          "estimatedComplexity": "medium",
          "parallelGroup": 1
        }
      ]
    }
    ```
  - `style-inventory.json` — all CSS classes used, grouped by component
  - `content-extraction.json` — Russian text content for i18n consideration
- **Constraints**:
  - Use JSDOM or Cheerio for parsing (Node.js/Bun script)
  - Identify semantic sections via data-layer attributes and DOM patterns
  - Group components by dependency (atoms → molecules → organisms)
  - Assign parallelGroup number for Phase 3 scheduling
- **Done-when**: All 4 JSON files exist; `component-map.json` lists 10+ components with clear boundaries

**Error Recovery**:
- HTML parse error: verify file exists and is valid HTML
- Cannot identify boundaries: escalate with "Unable to segment, need manual hints"

**Checkpoint**: Read `component-map.json`. Proceed to Phase 2.

---

### Phase 2 — Asset Pipeline (asset-pipeline)

**Purpose**: Extract, optimize, and prepare all images and fonts for production SSR.

**Dispatch** `Task(asset-pipeline)` in parallel with Phase 3 (independent work):

- **Context**:
  - HTML file: `{{HTML_PATH}}`
  - `_rebuild-analysis/structure.json` (asset references)
  - Target directory: `app/static/images/`
  - Existing assets: `app/static/images/` (check for duplicates)
- **Scope**: Create:
  - `_rebuild-analysis/asset-manifest.json`:
    ```json
    {
      "images": [
        {
          "originalSrc": "data:image/png;base64,...",
          "savedPath": "app/static/images/hero-bg.jpg",
          "optimizedSize": "234 KB",
          "lazyLoad": true,
          "priority": false,
          "usages": ["Hero.svelte"]
        }
      ],
      "fonts": [
        {
          "family": "Onest",
          "weights": [400, 500, 600],
          "preload": true,
          "source": "fontsource"
        }
      ]
    }
    ```
  - Optimized images in `app/static/images/`
  - Font loading strategy document
- **Constraints**:
  - **Images**:
    - Extract from `<img src="...">` and CSS `background-image: url(...)`
    - Download external URLs, decode base64 data URIs
    - Optimize: compress to 80-90% quality, generate .webp/.avif variants
    - Name semantically: `{section}-{purpose}.{ext}` (e.g., `hero-background.jpg`)
    - Mark LCP images as `priority: true`, below-fold as `lazyLoad: true`
  - **Fonts**:
    - Extract from `@font-face` rules or identify by font-family usage
    - Prefer `@fontsource` packages for self-hosting
    - Identify critical fonts (above fold) for preloading
  - **SSR-Safe**: All assets must be statically served from `app/static/`
- **Done-when**: 
  - `asset-manifest.json` exists with all images/fonts cataloged
  - All images saved to `app/static/images/`
  - Total image size < 5MB (compressed)
  - Font loading strategy documented

**Error Recovery**:
- Base64 decode error: skip asset, log warning
- Download failure: retry once, then escalate
- Compression tool missing: use native format, document in manifest

**Checkpoint**: Read `asset-manifest.json`. Verify all assets exist. Can proceed in parallel with Phase 3.

---

### Phase 3 — Component Reconstruction (component-reconstructor × N)

**Purpose**: Convert HTML fragments into Svelte 5 components with exact styling.

**Read** `_rebuild-analysis/component-map.json` and group by `parallelGroup`:
- **Group 1 — Atoms**: No dependencies (Button, Badge, Icon)
- **Group 2 — Molecules**: Import atoms only
- **Group 3 — Organisms**: Import molecules

**Dispatch** multiple `Task(component-reconstructor)` in parallel within each group.

Each dispatch MUST include:

- **Context**:
  - Component entry from `component-map.json` (includes htmlFragment)
  - `style-inventory.json` (CSS rules for this component)
  - `asset-manifest.json` (images/fonts used)
  - Design system: `app/src/lib/design-system.css`
  - Component patterns: `app/src/lib/components/AGENTS.md`
- **Scope**: Single file `app/src/lib/components/{Component}.svelte`
- **Constraints**:
  - **Svelte 5 Runes**: Use `$props()`, `$state()`, `$derived()` (NO `export let`)
  - **TypeScript**: `<script lang="ts">`, strict types, interface Props
  - **Styling Priority**:
    1. Tailwind utilities where possible (prefer utilities over custom CSS)
    2. Design tokens from `design-system.css` (e.g., `bg-primary`, `text-accent`)
    3. Component-specific styles in `<style>` block only for complex/unique styles
  - **Images**: Use `/images/{name}` paths from asset-manifest
  - **Semantic HTML**: `<header>`, `<main>`, `<section>`, `<footer>`, `<article>`
  - **Accessibility**: ARIA labels, alt text, keyboard navigation
  - **data-testid**: Add `data-testid="{component-name-kebab}"` to root element
  - **SSR-Safe**: No `window`, `document`, `localStorage` in top-level code (use `$effect` or `onMount`)
- **Done-when**: 
  - Component file exists
  - `pnpm run check` passes for this component
  - No browser-only APIs in SSR context

**Parallel Execution**:
- Group 1: ALL atoms in parallel (no shared dependencies)
- Group 2: After Group 1 completes, ALL molecules in parallel
- Group 3: After Group 2 completes, ALL organisms in parallel

**Error Recovery**:
- Parse error: re-dispatch with simplified htmlFragment
- Type error: include `svelte-check` output in retry
- Max 2 retries per component, then escalate

**Checkpoint**: All components exist. Run `pnpm run check` globally. Proceed to Phase 4.

---

### Phase 4 — Style Migration (style-migrator)

**Purpose**: Consolidate extracted styles into design system and Tailwind config.

**Dispatch** `Task(style-migrator)` with:

- **Context**:
  - `_rebuild-analysis/style-inventory.json`
  - All component files from Phase 3
  - Existing `app/src/lib/design-system.css`
  - Existing `app/tailwind.config.js`
- **Scope**: Update:
  - `app/src/lib/design-system.css` — add missing tokens
  - `app/tailwind.config.js` — extend theme if needed
  - Component `<style>` blocks — remove redundant styles now covered by tokens
- **Constraints**:
  - Extract common values to design tokens (colors, spacing, typography used 3+ times)
  - Keep component-specific styles in component files
  - Prefer Tailwind utilities over custom CSS
  - Ensure all tokens follow naming convention: `--{category}-{name}` (e.g., `--color-accent`)
  - Tailwind v4 syntax: `@import "tailwindcss";` in CSS
- **Done-when**:
  - `design-system.css` updated with new tokens
  - `tailwind.config.js` extends theme with custom values
  - All components still type-check and render correctly
  - `pnpm run build` succeeds

**Error Recovery**:
- Circular token reference: flatten to concrete values
- Tailwind config error: verify v4 syntax, check postcss.config.js

**Checkpoint**: Run `pnpm run build`. Verify no style regressions. Proceed to Phase 5.

---

### Phase 5 — SSR Enhancement (ssr-enhancer)

**Purpose**: Add production SSR optimizations for performance and UX.

**Dispatch** `Task(ssr-enhancer)` with:

- **Context**:
  - All component files from Phase 3
  - `_rebuild-analysis/asset-manifest.json`
  - SvelteKit docs: https://svelte.dev/docs/kit/images
  - Performance guide: https://svelte.dev/docs/kit/performance
- **Scope**: Modify:
  - Components with images → add lazy-loading
  - `app/src/routes/+layout.svelte` → add font preloading
  - `app/src/routes/+page.svelte` → add critical CSS inline (if needed)
  - Create `app/src/lib/utils/image-loader.ts` — helper for image optimization
- **Constraints**:
  - **Image Lazy Loading**:
    ```svelte
    <!-- Hero/LCP images -->
    <enhanced:img 
      src="/images/hero-bg.jpg" 
      alt="Hero" 
      loading="eager" 
      fetchpriority="high"
    />
    
    <!-- Below-fold images -->
    <enhanced:img 
      src="/images/portfolio-1.jpg" 
      alt="Portfolio" 
      loading="lazy"
    />
    ```
  - **Font Preloading** (in `+layout.svelte` head):
    ```svelte
    <svelte:head>
      <link 
        rel="preload" 
        href="/fonts/onest-400.woff2" 
        as="font" 
        type="font/woff2" 
        crossorigin
      />
    </svelte:head>
    ```
  - **SSR Safety**:
    - Wrap browser-only code in `$effect` or `onMount`
    - Use `import.meta.env.SSR` for conditional rendering
  - **Code-Splitting**:
    - Dynamic imports for heavy components below fold
    - Example: `const ContactForm = lazy(() => import('$lib/components/ContactForm.svelte'))`
  - **Enhanced Images**:
    - Install `@sveltejs/enhanced-img` if not present (require approval)
    - Update `vite.config.ts` with `enhancedImages()` plugin
- **Done-when**:
  - All images use `<enhanced:img>` or native lazy loading
  - Fonts preloaded in layout
  - No SSR hydration errors
  - `pnpm run build` succeeds
  - `pnpm run preview` works without console errors

**Error Recovery**:
- Hydration mismatch: check for browser-only APIs in SSR context
- Enhanced image error: verify plugin configured in vite.config.ts

**Checkpoint**: Run `pnpm run preview`. Test navigation, check Network tab for lazy loading. Proceed to Phase 6.

---

### Phase 6 — Test Generation (storybook-author × N)

**Purpose**: Create Storybook stories and visual test baselines for each component.

**Dispatch** multiple `Task(storybook-author)` in parallel — one per component from Phase 3.

Each dispatch MUST include:

- **Context**:
  - Component source from `app/src/lib/components/{Component}.svelte`
  - Component type (atom/molecule/organism) from `component-map.json`
  - Design system tokens
  - Storybook config: `app/.storybook/`
- **Scope**: Single file `app/src/lib/components/{Component}.stories.svelte`
- **Constraints**:
  - Use `@storybook/addon-svelte-csf` format
  - Stories:
    - `Default` — main state matching original design
    - `Mobile` — 375px viewport
    - `Desktop` — 1440px viewport
    - Variants if component has states (hover, disabled, etc.)
  - Add visual test tag: `tags: ['visual-test']`
  - Link to original export: `parameters: { notes: 'Extracted from Figma export' }`
- **Done-when**:
  - Story file exists
  - `pnpm run storybook` renders component without errors
  - Screenshot baseline captured at `app/tests/visual/baselines/`

**Parallel Rules**: All components independent → full parallel execution.

**Error Recovery**:
- Storybook render error: check component imports, props
- Screenshot timeout: increase Playwright timeout to 30s

**Checkpoint**: All `*.stories.svelte` exist. Run `pnpm run build-storybook`. Proceed to Phase 7.

---

### Phase 7 — Validation (visual-validator, pixel-auditor, responsive-auditor)

**Purpose**: Verify implementation matches original export and is production-ready.

**Dispatch** 3 auditors in parallel:

1. **visual-validator** — screenshot comparison
2. **pixel-auditor** — CSS precision verification
3. **responsive-auditor** — responsive behavior check

**Context for all**:
- Original HTML export at `{{HTML_PATH}}`
- Implemented components in `app/src/lib/components/`
- Storybook at `http://localhost:6006`
- Dev server at `http://localhost:5674`

**Scope**: Each auditor writes to `_audit-reports/`:
- `visual-validator-{timestamp}.md` — PASS/FAIL, diff %, screenshot paths
- `pixel-auditor-{timestamp}.md` — PASS/FAIL, CSS mismatches
- `responsive-auditor-{timestamp}.md` — PASS/FAIL, breakpoint issues

**Constraints**:
- **Visual comparison**: Compare Storybook screenshots vs original export screenshots
  - Threshold: 2% pixel difference (relaxed for HTML→Svelte conversion)
  - Test at 375px (mobile) and 1440px (desktop)
  - Use pixelmatch algorithm
- **Pixel audit**: Verify component CSS matches extracted styles
  - Check dimensions, colors, typography, spacing
  - Flag significant deviations (>5px, different color, wrong font)
- **Responsive audit**: Test breakpoints behavior
  - Check fluid typography scales correctly
  - Verify layout adapts at 375px, 768px, 1440px
  - Flag fixed widths, overflow issues

**Done-when**: All 3 reports exist with explicit PASS or FAIL verdict.

**Error Recovery**:
- Dev server down: instruct user to run `pnpm run dev`, retry
- Storybook not running: instruct user to run `pnpm run storybook`, retry

**Checkpoint**: Read all 3 reports. If all PASS → Phase 8. If any FAIL → Phase 7a (Correction Loop).

---

### Phase 7a — Correction Loop (correction-loop) [Conditional]

**Purpose**: Fix all reported issues. Re-validate until PASS or max cycles.

**Trigger**: Any auditor from Phase 7 returned FAIL.

**Dispatch** `Task(correction-loop)` with:

- **Context**:
  - All 3 audit reports (full content)
  - All component files
  - `component-map.json`, `asset-manifest.json`
  - Design system, Tailwind config
- **Scope**: Modify files in owned paths:
  - Component files (via component-reconstructor redispatch)
  - Style files (via style-migrator redispatch)
- **Constraints**:
  - Fix every reported mismatch
  - Preserve Svelte 5 Runes, TypeScript, Tailwind v4
  - No new regressions
  - Document each fix in correction log
- **Done-when**: `_audit-reports/correction-loop-{timestamp}.md` shows zero unresolved items

**Loop**:
1. Dispatch correction-loop with audit reports
2. Wait for completion
3. Re-dispatch all 3 auditors in parallel (Phase 7)
4. Read new reports
5. If all PASS → Phase 8
6. If any FAIL and cycle < 3 → go to step 1
7. If cycle ≥ 3 → escalate to user with full analysis

**Error Recovery**:
- Correction introduces new errors: re-dispatch with regression list
- Max 3 cycles total, then escalate

**Checkpoint**: All auditors PASS or user escalation. Proceed to Phase 8.

---

### Phase 8 — Quality Gate & Production Report

**Purpose**: Final verification and delivery documentation.

**Step 8a — Final Quality Gate**:

Run these checks sequentially (orchestrator executes directly):

```bash
cd app

# TypeScript check
pnpm run check
# Must pass with zero errors

# Visual tests
pnpm run test:visual
# Must pass with all diffs < 2%

# Storybook tests
pnpm run test:storybook
# Must pass

# Production build
pnpm run build
# Must succeed

# Preview server
pnpm run preview &
# Test at http://localhost:4173

# Lighthouse audit (via Playwright MCP)
# Desktop: Performance > 90, Accessibility > 95
# Mobile: Performance > 85, Accessibility > 95
```

**Step 8b — Generate Production Report**:

Create `_audit-reports/rebuild-from-export-final-{timestamp}.md`:

```markdown
# Rebuild from Export — Production Report

**Completed**: {{timestamp}}
**Source**: {{HTML_PATH}}
**Target**: SvelteKit SSR Production App

---

## Metrics

| Metric | Value | Target | Status |
|--------|-------|--------|--------|
| Components extracted | N | — | ✅ |
| Images optimized | N | < 5MB total | ✅/❌ |
| Fonts preloaded | N | All critical | ✅/❌ |
| Storybook stories | N | 1 per component | ✅ |
| Visual tests passed | N/N | 100% | ✅/❌ |
| TypeScript errors | 0 | 0 | ✅ |
| Build size | X MB | < 1MB JS | ✅/❌ |
| Lighthouse (Desktop) | P: X A: X | P>90 A>95 | ✅/❌ |
| Lighthouse (Mobile) | P: X A: X | P>85 A>95 | ✅/❌ |
| Correction cycles | N | < 3 | ✅/❌ |
| Total duration | ~X min | — | — |

---

## Deliverables

### 1. Component Tree
\`\`\`
app/src/lib/components/
├── atoms/
│ ├── Button.svelte
│ ├── Badge.svelte
│ └── Input.svelte
├── molecules/
│ ├── SearchBar.svelte
│ └── ProductCard.svelte
├── organisms/
│ ├── Header.svelte
│ ├── Hero.svelte
│ ├── Portfolio.svelte
│ └── Footer.svelte
└── icons/
 ├── Phone.svelte
 └── Cart.svelte
\`\`\`

### 2. Asset Optimization Summary
- **Images**: N files, X MB → Y MB (Z% reduction)
- **Formats**: .jpg, .webp, .avif
- **Lazy loading**: N images below fold
- **Priority loading**: N LCP images
- **Fonts**: Self-hosted via @fontsource, preloaded

### 3. SSR Optimizations Applied
- ✅ `@sveltejs/enhanced-img` for automatic image optimization
- ✅ Font preloading in `+layout.svelte`
- ✅ Lazy loading for below-fold images
- ✅ Code-splitting for heavy components
- ✅ SSR-safe hydration (no browser APIs in top-level)

### 4. Testing Infrastructure
- ✅ Storybook stories for all components
- ✅ Visual regression baselines captured
- ✅ Playwright visual tests configured
- ✅ Test command: `pnpm run test:visual`

### 5. Build Verification
\`\`\`bash
pnpm run check      # TypeScript: PASS
pnpm run build      # Build: PASS
pnpm run preview    # Preview: http://localhost:4173
\`\`\`

### 6. Known Limitations
- [ ] List any components that couldn't be fully automated
- [ ] Any manual adjustments needed
- [ ] Performance bottlenecks identified

### 7. Next Steps for Production
1. **Image optimization**: Further compress hero images if > 500KB each
2. **Font subsetting**: Subset fonts to used glyphs only
3. **Prerendering**: Enable for static pages in `svelte.config.js`
4. **CDN setup**: Configure asset delivery
5. **Monitoring**: Add performance monitoring (Sentry, LogRocket)
6. **A11y audit**: Manual accessibility review
7. **i18n**: Consider Russian/English localization

---

## Quality Gate Results

- [ ] TypeScript: zero errors
- [ ] Build: success
- [ ] Visual tests: < 2% diff on all components
- [ ] Lighthouse Desktop: Performance > 90
- [ ] Lighthouse Mobile: Performance > 85
- [ ] No SSR hydration errors
- [ ] No console errors in production preview

**Production Ready**: ✅ YES / ❌ NO (see limitations)

---

## File Manifest

**Created**:
- N component files
- N story files
- N test baselines
- 1 asset manifest
- 1 component map
- 1 style inventory
- 3+ audit reports

**Modified**:
- design-system.css
- tailwind.config.js
- vite.config.ts (if enhanced-img added)
- +layout.svelte (font preloading)

**Total changes**: ~N files
```

---

## Orchestrator Rules (CRITICAL)

1. **Delegate Everything** — Never write component code yourself; always use sub-agents
2. **Parallel When Safe** — Phases 2-3, 6, 7 have parallel opportunities
3. **Sequential When Dependent** — Phase 1→3→4→5→6→7→8 (handoff points)
4. **Quality Gate Enforcement** — No phase advances past failed gate
5. **Every Dispatch Includes** — Context, Scope, Constraints, Done-when
6. **Agent Isolation** — No agent writes outside its paths
7. **Max 3 Correction Cycles** — Escalate to user if not resolved
8. **Approval Required** — New dependencies, config changes, destructive operations
9. **Validate at Boundaries** — TypeScript check, build verification between phases
10. **Human Review** — Before final deployment, present report for user approval

---

## Error Recovery Summary

| Error | Recovery Strategy | Escalation Point |
|-------|------------------|------------------|
| HTML parse failure | Retry with different parser library | After 2 retries |
| Asset download timeout | Retry once, fallback to base64 | After 1 retry |
| Component extraction failure | Re-dispatch with simplified scope | After 2 retries |
| TypeScript errors | Re-dispatch with error context | After 2 retries |
| Visual test FAIL | Phase 7a correction loop | After 3 cycles |
| Build failure | Check dependencies, re-run check | Immediate |
| SSR hydration error | Audit for browser APIs, add guards | After 2 retries |
| Lighthouse < target | Document in report, suggest optimizations | User review |

---

## Quick Reference — Phase Flow

```
Phase 0 (prerequisites)
  ↓
Phase 1 (html-analyzer)
  ↓
Phase 2 (asset-pipeline) ∥ Phase 3 (component-reconstructor × N ∥)
  ↓
Phase 4 (style-migrator)
  ↓
Phase 5 (ssr-enhancer)
  ↓
Phase 6 (storybook-author × N ∥)
  ↓
Phase 7 (visual-validator ∥ pixel-auditor ∥ responsive-auditor)
  ↓
[FAIL?] Phase 7a (correction-loop) → Phase 7 (re-validate)
  ↓
Phase 8 (quality-gate + report) → USER APPROVAL
```

`∥` = parallel execution
`× N` = multiple agents for different components

---

## Production Checklist (Phase 8 Verification)

### Performance
- [ ] Images < 500KB each, total < 5MB
- [ ] Fonts self-hosted, preloaded
- [ ] Lazy loading for below-fold content
- [ ] Code-splitting enabled
- [ ] Build size < 1MB JS

### Functionality
- [ ] All pages render without errors
- [ ] Navigation works
- [ ] Forms functional (if any)
- [ ] Images load correctly
- [ ] Fonts display correctly

### SSR
- [ ] No hydration mismatches
- [ ] No browser-only APIs in SSR context
- [ ] Preview server works: `pnpm run preview`

### Quality
- [ ] TypeScript: zero errors
- [ ] ESLint: zero errors (run `pnpm run lint`)
- [ ] Visual tests: < 2% diff
- [ ] Storybook stories render

### Accessibility
- [ ] Semantic HTML
- [ ] Alt text on images
- [ ] ARIA labels
- [ ] Keyboard navigation

### Production Build
- [ ] `pnpm run build` succeeds
- [ ] Build output in `app/.svelte-kit/output/`
- [ ] Adapter configured (auto/vercel/node)

---

## Usage Example

```bash
# Orchestrator invocation
/rebuild-from-export ./index.html

# What happens:
# 1. Analyzes 4121-line HTML export
# 2. Extracts 111 assets (images, fonts, SVGs)
# 3. Identifies ~15 components
# 4. Spawns 15 component-reconstructor agents in 3 groups
# 5. Migrates styles to Tailwind + design tokens
# 6. Adds SSR optimizations (lazy-load, preload)
# 7. Creates 15 Storybook stories
# 8. Runs 3 validation audits
# 9. Correction loop if needed (max 3 cycles)
# 10. Generates production report
# 11. Awaits user approval for deployment
```

Expected duration: 20-40 minutes depending on complexity and correction cycles.

---

## Post-Orchestration Manual Steps

After orchestration completes and report is approved:

1. **Review component boundaries**: May need manual consolidation
2. **Refine content**: Replace Lorem Ipsum with real content
3. **Add interactivity**: Implement any dynamic features (search, filters, etc.)
4. **Performance tuning**: Further optimize based on Lighthouse audit
5. **Deploy**: Choose adapter, deploy to Vercel/Cloudflare/VPS

---

## Comparison with orchestrate-figma

| Feature | orchestrate-figma | rebuild-from-export |
|---------|------------------|---------------------|
| **Input** | Figma URL (live) | HTML export (static) |
| **Figma MCP** | Required | Not used |
| **Asset extraction** | Via Figma API | From HTML/base64 |
| **Component identification** | Figma node tree | HTML parsing heuristics |
| **Style extraction** | Figma styles API | CSS parsing |
| **Accuracy** | 95-98% (native specs) | 85-95% (depends on export) |
| **Speed** | Slower (API calls) | Faster (local parsing) |
| **Use case** | Active Figma projects | Legacy exports, no Figma access |

Both share: Storybook generation, visual validation, correction loop, quality gate.

---

End Command
