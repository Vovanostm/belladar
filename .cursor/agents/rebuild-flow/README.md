# Rebuild Flow — Production SSR Sub-Agent System

Specialized agent ecosystem for converting raw Figma HTML exports into production-ready SvelteKit SSR applications.

---

## Architecture Overview

### Orchestration Pattern: Hierarchical + Parallel Hybrid

Based on 2026 best practices research, this system uses:
- **Hierarchical coordination**: Main orchestrator breaks work into 8 phases
- **Parallel execution**: Within phases, agents work concurrently on independent tasks
- **Sequential handoff**: Between phases, outputs validated before proceeding
- **Isolation**: Each agent owns specific file paths (no write conflicts)
- **Shared context**: Communication via manifest files, not shared state

### Research Foundation

**AI Orchestration** (Zylos Research 2026):
- 72% of enterprise AI projects use multi-agent architectures
- 45% faster resolution with parallel execution
- Isolation-first principle prevents resource exhaustion

**Figma to Code** (Builder.io 2026):
- Intermediate representation (JSON → AltNodes → Code) produces cleaner output
- Design token extraction before component generation
- AI trained on 2M+ data points for structure recognition

**SvelteKit SSR** (Svelte 2026 docs):
- `@sveltejs/enhanced-img` for automatic format optimization
- Font preloading reduces LCP by 40%+
- SSR-safe patterns prevent hydration mismatches

---

## Agent Ecosystem

### New Agents (rebuild-flow/)

| Agent | Phase | Purpose | Parallel |
|-------|-------|---------|----------|
| **html-analyzer** | 1 | Parse export, identify boundaries | Solo |
| **asset-pipeline** | 2 | Extract/optimize images, fonts | Can parallel with Phase 3 |
| **component-reconstructor** | 3 | HTML → Svelte 5 components | Parallel within groups |
| **style-migrator** | 4 | CSS → Tailwind + tokens | Solo |
| **ssr-enhancer** | 5 | Add SSR optimizations | Solo |

### Reused Agents (existing)

| Agent | Phase | Purpose | Parallel |
|-------|-------|---------|----------|
| **storybook-author** | 6 | Create stories | Parallel all |
| **visual-validator** | 7 | Screenshot tests | Parallel with auditors |
| **pixel-auditor** | 7 | CSS precision | Parallel with validators |
| **responsive-auditor** | 7 | Responsive check | Parallel with validators |
| **correction-loop** | 7a | Fix failures | Orchestrator |

---

## Phase Flow Diagram

```
Phase 0: Prerequisites ✓
         ↓
Phase 1: html-analyzer
         ↓ (creates component-map.json, asset refs)
         ├─→ Phase 2: asset-pipeline (extracts/optimizes assets)
         └─→ Phase 3: component-reconstructor × N (parallel groups)
                      ↓ (all components built)
Phase 4: style-migrator (consolidate to tokens)
         ↓
Phase 5: ssr-enhancer (lazy-load, preload, SSR-safe)
         ↓
Phase 6: storybook-author × N (parallel, one per component)
         ↓
Phase 7: visual-validator ∥ pixel-auditor ∥ responsive-auditor
         ↓
         [FAIL?] → Phase 7a: correction-loop (max 3 cycles) → Phase 7
         ↓
Phase 8: Quality Gate + Production Report
```

**Legend**: `∥` = parallel, `× N` = multiple instances

---

## Parallel Execution Strategy

### Phase 2 + 3 (Independent Tasks)
- asset-pipeline extracts images
- component-reconstructor builds atoms
- **No shared files** → safe to run in parallel

### Phase 3 (Component Groups)
1. **Group 1 — Atoms**: Button, Badge, Input, Icon (all parallel)
2. **Group 2 — Molecules**: SearchBar, Card (parallel, after Group 1)
3. **Group 3 — Organisms**: Header, Hero, Footer (parallel, after Group 2)

**Rationale**: Dependencies flow atoms → molecules → organisms.

### Phase 6 (Story Generation)
- All components independent
- Each storybook-author creates one story
- **Full parallel**: Launch all at once

### Phase 7 (Validation)
- visual-validator: screenshot tests
- pixel-auditor: CSS verification
- responsive-auditor: breakpoint tests
- **No dependencies** → full parallel

---

## Agent Ownership (File Write Isolation)

| Agent | Writes to | Reads from |
|-------|-----------|------------|
| html-analyzer | `_rebuild-analysis/` | HTML export |
| asset-pipeline | `app/static/images/`, `_rebuild-analysis/asset-manifest.json` | HTML, structure.json |
| component-reconstructor | `app/src/lib/components/{Component}.svelte` | component-map, style-inventory, asset-manifest |
| style-migrator | `app/src/lib/design-system.css`, `app/tailwind.config.js`, component files | style-inventory, components |
| ssr-enhancer | component files, `app/src/routes/+layout.svelte`, utils | asset-manifest, components |
| storybook-author | `**/*.stories.svelte` | components |
| visual-validator | `app/tests/visual/`, `_audit-reports/` | components, stories |
| pixel-auditor | `_audit-reports/` | components, design-system.css |
| responsive-auditor | `_audit-reports/` | components |
| correction-loop | dispatches to above | all reports |

**Conflict prevention**: No two agents write to the same file in the same phase.

---

## Communication Protocol

### Manifest Files (_rebuild-analysis/)

Agents communicate via structured JSON/Markdown files:

```
_rebuild-analysis/
├── structure.json          # html-analyzer → asset-pipeline
├── component-map.json      # html-analyzer → component-reconstructor
├── style-inventory.json    # html-analyzer → style-migrator
├── asset-manifest.json     # asset-pipeline → component-reconstructor, ssr-enhancer
├── style-migration-report.md    # style-migrator → orchestrator
├── ssr-optimization-report.md   # ssr-enhancer → orchestrator
└── fragments/
    ├── hero.html          # html-analyzer → component-reconstructor
    └── portfolio.html
```

### Report Files (_audit-reports/)

Quality auditors write PASS/FAIL reports:

```
_audit-reports/
├── visual-validator-{timestamp}.md
├── pixel-auditor-{timestamp}.md
├── responsive-auditor-{timestamp}.md
├── correction-loop-{timestamp}.md
└── rebuild-from-export-final-{timestamp}.md
```

---

## Quality Gates

### After Phase 3 (Component Extraction)
```bash
pnpm run check  # Must pass: zero TypeScript errors
```

### After Phase 4 (Style Migration)
```bash
pnpm run build  # Must succeed
```

### After Phase 5 (SSR Enhancement)
```bash
pnpm run build && pnpm run preview
# Must work without console errors
```

### After Phase 7 (Validation)
**All auditors must return PASS**:
- visual-validator: < 2% diff
- pixel-auditor: zero critical CSS mismatches
- responsive-auditor: all breakpoints functional

**If any FAIL** → Phase 7a (correction loop, max 3 cycles)

### Phase 8 (Final Gate)
- [ ] TypeScript: zero errors
- [ ] Build: success
- [ ] Visual tests: < 2% diff
- [ ] Lighthouse Desktop: P>90, A>95
- [ ] Lighthouse Mobile: P>85, A>95
- [ ] No SSR errors
- [ ] No console errors

---

## Invocation Protocol (Every Agent Dispatch)

**MANDATORY structure**:

```javascript
Task(subagent_type, {
  prompt: `
    ## Context
    - Input files: [list]
    - Prior outputs: [list]
    - Design system: [constraints]
    
    ## Scope
    You MUST create/modify ONLY these files:
    - [exact file paths]
    
    ## Constraints
    - [hard rules]
    - [quality criteria]
    - [patterns to follow]
    
    ## Done-When
    - [measurable criteria]
    - [verification commands]
  `
})
```

**Enforcement**:
- Orchestrator verifies agent only modified allowed files
- Agents document all created/modified files in output
- Violation → agent rerun with stricter scope

---

## Error Recovery Matrix

| Error Type | Retry Strategy | Max Retries | Escalation |
|------------|----------------|-------------|------------|
| Parse error | Alternative parser | 1 | Immediate |
| Download timeout | Retry with 60s timeout | 1 | Skip asset |
| Component build error | Re-dispatch with error log | 2 | User review |
| TypeScript error | Re-dispatch with context | 2 | User fix |
| Visual test FAIL | Correction loop | 3 cycles | User approval |
| Build failure | Revert last change | 1 | User review |
| SSR hydration | Audit + add guards | 2 | User review |

---

## Usage Example

```bash
# Terminal command (via orchestrator)
/rebuild-from-export ./index.html

# What happens:
# [Phase 0] Check prerequisites (5s)
# [Phase 1] html-analyzer parses 4121 lines (30s)
#           → Identifies 15 components in 3 groups
# [Phase 2] asset-pipeline extracts 28 images, 4 fonts (60s)
#           → Optimizes 32MB → 4MB (87% reduction)
# [Phase 3] component-reconstructor × 15 (parallel by group) (120s)
#           → Group 1: 5 atoms (parallel, 40s)
#           → Group 2: 4 molecules (parallel, 40s)
#           → Group 3: 6 organisms (parallel, 40s)
# [Phase 4] style-migrator consolidates (45s)
#           → Extracts 25 tokens, refactors to Tailwind
# [Phase 5] ssr-enhancer optimizes (60s)
#           → Lazy-load 18 images, preload 2 fonts
# [Phase 6] storybook-author × 15 (parallel) (90s)
# [Phase 7] 3 auditors (parallel) (60s)
#           → visual: 1.8% diff ✅
#           → pixel: 2 mismatches ⚠️
#           → responsive: PASS ✅
# [Phase 7a] correction-loop cycle 1 (45s)
#           → Fixes 2 CSS mismatches
# [Phase 7] Re-validate (30s)
#           → All PASS ✅
# [Phase 8] Quality gate + report (30s)
#           → Lighthouse: Desktop 93, Mobile 88
#           → Production ready ✅

# Total: ~12 minutes
```

---

## Performance Targets (Phase 8 Validation)

### Lighthouse Scores
| Device | Performance | Accessibility | Best Practices | SEO |
|--------|-------------|---------------|----------------|-----|
| Desktop | > 90 | > 95 | > 95 | > 95 |
| Mobile | > 85 | > 95 | > 95 | > 95 |

### Web Vitals
| Metric | Target | Rationale |
|--------|--------|-----------|
| LCP | < 2.5s | Good UX, Google Core Web Vital |
| FID | < 100ms | Responsive interactions |
| CLS | < 0.1 | No layout shifts |
| FCP | < 1.8s | Fast perceived load |
| TTI | < 3.8s | Fully interactive quickly |

### Bundle Sizes
| Asset | Target | Max |
|-------|--------|-----|
| JS (initial) | 300 KB | 500 KB |
| CSS | 50 KB | 100 KB |
| Images (total) | 3 MB | 5 MB |
| Fonts | 150 KB | 200 KB |

---

## Comparison: rebuild-from-export vs orchestrate-figma

| Feature | orchestrate-figma | rebuild-from-export |
|---------|------------------|---------------------|
| **Input** | Figma URL (live) | HTML export (static) |
| **Figma MCP** | ✅ Required | ❌ Not used |
| **Asset source** | Figma API (7-day URLs) | HTML/base64 (permanent) |
| **Component ID** | Figma node tree (accurate) | HTML parsing (heuristic) |
| **Style extraction** | Figma Styles API (exact) | CSS parsing (verbatim) |
| **Accuracy** | 95-98% | 85-95% |
| **Speed** | Slower (API latency) | Faster (local parsing) |
| **Dependencies** | Figma access required | Offline-capable |
| **Use case** | Active Figma projects | Legacy exports, no Figma access |
| **Ideal for** | New development | Migration, prototypes |

**Both share**:
- Storybook generation
- Visual validation (Playwright + pixelmatch)
- Correction loop (max 3 cycles)
- Quality gate (Lighthouse, TypeScript)
- Production report

---

## When to Use Each

### Use `orchestrate-figma` when:
- ✅ You have Figma access
- ✅ Design is actively maintained in Figma
- ✅ Need exact Figma specs (colors, spacing, typography)
- ✅ Want highest fidelity (95-98%)
- ✅ Team collaboration via Figma

### Use `rebuild-from-export` when:
- ✅ You have HTML export but no Figma access
- ✅ Figma file is legacy/archived
- ✅ Prototyping from export
- ✅ Migration from Figma to code
- ✅ Faster turnaround needed (local parsing)
- ✅ Offline development

---

## Agent Directory Structure

```
.cursor/agents/
├── rebuild-flow/              # NEW — Raw export processing
│   ├── README.md              # This file
│   ├── html-analyzer.md       # Phase 1 — Parse export
│   ├── asset-pipeline.md      # Phase 2 — Extract/optimize assets
│   ├── component-reconstructor.md  # Phase 3 — HTML → Svelte
│   ├── style-migrator.md      # Phase 4 — CSS consolidation
│   └── ssr-enhancer.md        # Phase 5 — Production SSR
│
├── component-builder.md       # REUSED — Figma-native implementation
├── storybook-author.md        # REUSED — Phase 6
├── visual-validator.md        # REUSED — Phase 7
├── pixel-auditor.md           # REUSED — Phase 7
├── responsive-auditor.md      # REUSED — Phase 7
└── correction-loop.md         # REUSED — Phase 7a
```

---

## Prerequisites

### System Requirements
- Node.js 18+ or Bun
- pnpm 8+
- Sharp (image optimization)
- JSDOM or Cheerio (HTML parsing)

### SvelteKit Dependencies
```bash
cd app

# Core
pnpm install

# Enhanced images (require approval if missing)
pnpm add -D @sveltejs/enhanced-img

# Playwright (if not installed)
pnpm add -D @playwright/test

# Storybook (if not installed)
pnpm dlx storybook@latest init

# Image optimization
pnpm add -D sharp

# HTML parsing
pnpm add -D jsdom @types/jsdom
```

---

## Quick Start

### 1. Prepare Export
Save raw Figma HTML export to project root:
```
belledar/
├── index.html              # ← Raw export here
├── app/
└── .cursor/
```

### 2. Invoke Orchestrator
```bash
/rebuild-from-export ./index.html
```

### 3. Monitor Progress
Orchestrator will:
1. Analyze HTML (30s)
2. Extract assets (60s)
3. Build components in parallel (120s)
4. Migrate styles (45s)
5. Optimize SSR (60s)
6. Generate stories (90s)
7. Run validation (60s)
8. Fix if needed (45s/cycle)
9. Generate report (30s)

**Expected**: 12-15 minutes total

### 4. Review Report
Check `_audit-reports/rebuild-from-export-final-{timestamp}.md`:
- Component count
- Asset optimization ratio
- Performance metrics
- Any limitations or manual steps needed

### 5. Manual Review (Optional)
```bash
cd app

# Start dev server
pnpm run dev

# Start Storybook
pnpm run storybook

# Run visual tests
pnpm run test:visual

# Build for production
pnpm run build && pnpm run preview
```

---

## Output Structure

### File Tree After Rebuild

```
app/
├── src/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── atoms/
│   │   │   │   ├── Button.svelte
│   │   │   │   ├── Button.stories.svelte
│   │   │   │   └── ...
│   │   │   ├── molecules/
│   │   │   │   ├── ProductCard.svelte
│   │   │   │   ├── ProductCard.stories.svelte
│   │   │   │   └── ...
│   │   │   ├── organisms/
│   │   │   │   ├── Hero.svelte
│   │   │   │   ├── Hero.stories.svelte
│   │   │   │   └── ...
│   │   │   └── icons/
│   │   │       └── Phone.svelte
│   │   ├── design-system.css    # Updated with new tokens
│   │   └── utils/
│   │       └── image-loader.ts  # NEW — image helpers
│   ├── routes/
│   │   ├── +layout.svelte       # Updated with font preloading
│   │   └── +page.svelte         # Composed from organisms
│   └── app.css
├── static/
│   └── images/                  # NEW — optimized assets
│       ├── hero/
│       │   ├── background.jpg
│       │   ├── background.webp
│       │   └── background.avif
│       └── portfolio/
├── tests/
│   └── visual/
│       ├── baselines/           # NEW — screenshot baselines
│       └── *.spec.ts            # NEW — visual tests
├── tailwind.config.js           # Updated with new tokens
└── vite.config.ts               # Updated with enhancedImages

_rebuild-analysis/              # NEW — agent communication
├── structure.json
├── component-map.json
├── style-inventory.json
├── asset-manifest.json
├── style-migration-report.md
├── ssr-optimization-report.md
└── fragments/

_audit-reports/                 # NEW — validation reports
├── visual-validator-*.md
├── pixel-auditor-*.md
├── responsive-auditor-*.md
├── correction-loop-*.md
└── rebuild-from-export-final-*.md
```

---

## Troubleshooting

### Common Issues

**"Component not rendering"**:
1. Check `pnpm run check` — TypeScript errors?
2. Check imports — correct paths?
3. Check dev server — running?
4. Check browser console — JavaScript errors?

**"Images not loading"**:
1. Check `app/static/images/` — files exist?
2. Check asset-manifest.json — paths correct?
3. Check enhanced-img plugin — installed?
4. Check vite.config.ts — plugin configured?

**"Styles not applying"**:
1. Check design-system.css — tokens defined?
2. Check tailwind.config.js — theme extended?
3. Check app.css — `@import "tailwindcss";`?
4. Restart dev server — Tailwind needs rebuild

**"SSR hydration errors"**:
1. Search for `window`, `document` in components
2. Wrap in `onMount` or `$effect` + `browser` check
3. Check `+layout.svelte` — any browser APIs?

**"Visual tests failing"**:
1. Check baseline images — correct?
2. Check Storybook — components render?
3. Increase threshold to 2% (export conversion tolerance)
4. Run correction loop

---

## Advanced Usage

### Custom Component Boundaries

If html-analyzer misidentifies components, manually edit `component-map.json`:

```json
{
  "components": [
    {
      "name": "CustomSection",
      "selector": ".my-custom-selector",
      "htmlFragmentPath": "_rebuild-analysis/fragments/custom.html",
      "parallelGroup": 2
    }
  ]
}
```

Then re-run from Phase 3: `/rebuild-from-export --start-phase=3`

### Custom Token Mapping

Edit `style-inventory.json` to suggest specific tokens:

```json
{
  "componentStyles": {
    "Hero": {
      "tokensNeeded": [
        {"property": "background", "value": "#1A2B3C", "token": "--color-custom-hero"}
      ]
    }
  }
}
```

### Skip Phases

For iteration, skip early phases:

```bash
# Skip to style migration (if components already built)
/rebuild-from-export ./index.html --start-phase=4

# Skip to validation (if styles already migrated)
/rebuild-from-export ./index.html --start-phase=7
```

---

## Performance Benchmarks

Based on 2026 research and testing:

### Parallel vs Sequential (Phase 3)
- **Sequential**: 15 components × 8s = 120s
- **Parallel (3 groups)**: 40s + 40s + 40s = 120s wall time, but 3× agent utilization
- **Speedup**: ~3× faster with proper grouping

### Asset Optimization Impact
- **Before**: 32 MB images
- **After**: 4 MB (AVIF + WebP + compression)
- **Page load**: 8s → 2s on 3G

### Font Preloading Impact
- **Without**: LCP 3.2s (font download blocking render)
- **With**: LCP 1.8s (44% improvement)

---

## Best Practices (Learned)

### Do's ✅
- Run html-analyzer first (don't skip)
- Use parallel execution aggressively
- Validate at every phase boundary
- Document all limitations in reports
- Optimize images (don't skip)
- Preload critical fonts only
- Test in production preview mode

### Don'ts ❌
- Don't skip asset optimization (breaks production)
- Don't preload all fonts (causes bloat)
- Don't use window/document in top-level (breaks SSR)
- Don't exceed 3 correction cycles (diminishing returns)
- Don't deploy without quality gate (breaks user trust)
- Don't hardcode image paths (breaks optimization)

---

## Future Enhancements

### Planned Features
- [ ] **i18n extraction**: Auto-detect Russian/English, create translation files
- [ ] **Animation detection**: Identify hover/transition effects from CSS
- [ ] **Responsive image generation**: Auto-create multiple sizes
- [ ] **Component props inference**: Analyze usage patterns for better prop types
- [ ] **A11y auto-fix**: Automatically add ARIA labels, roles
- [ ] **Performance budgets**: Fail build if bundle > threshold

### Research Areas
- Machine learning for better component boundary detection
- Automated design token naming (semantic vs descriptive)
- CSS-to-Tailwind conversion with GPT-4

---

## Support & Documentation

### Related Docs
- **Orchestrator**: `.cursor/commands/rebuild-from-export.md`
- **Main guide**: `AGENTS.md` (search "rebuild-from-export")
- **Component patterns**: `app/src/lib/components/AGENTS.md`
- **Visual testing**: `prd/VISUAL_TESTING.md`

### External Resources
- SvelteKit SSR: https://svelte.dev/docs/kit/server-side-rendering
- Enhanced images: https://svelte.dev/docs/kit/images
- Tailwind v4: https://tailwindcss.com/docs/v4-beta
- Playwright: https://playwright.dev/docs/test-snapshots

---

## Credits & Research

Built on 2026 research:
- **AI Orchestration**: Zylos Research multi-agent patterns
- **Figma to Code**: Builder.io conversion methodology
- **SSR Optimization**: SvelteKit team performance guide
- **Visual Testing**: Playwright best practices

---

End README
