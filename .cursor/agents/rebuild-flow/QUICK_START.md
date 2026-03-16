# Rebuild from Export — Quick Start Guide

Transform raw Figma HTML export into production SvelteKit app in minutes.

---

## Prerequisites

```bash
cd app

# Install dependencies
pnpm install

# Install optimization tools (require approval)
pnpm add -D @sveltejs/enhanced-img sharp jsdom @types/jsdom

# Verify Playwright installed
pnpm add -D @playwright/test

# Verify Storybook configured
pnpm run storybook  # Should start on port 6006
```

---

## Basic Usage

### Step 1: Prepare Export

Save Figma HTML export to project root:
```bash
belledar/
├── index.html              # ← Place raw export here
├── app/
└── .cursor/
```

### Step 2: Run Orchestrator

```bash
/rebuild-from-export ./index.html
```

### Step 3: Monitor Progress

Watch for phase completions:
```
✅ Phase 0: Prerequisites (5s)
✅ Phase 1: HTML Analysis (30s) — 15 components identified
✅ Phase 2: Asset Extraction (60s) — 28 images, 4 fonts
✅ Phase 3: Component Reconstruction (120s) — 15 components built
✅ Phase 4: Style Migration (45s) — 25 tokens extracted
✅ Phase 5: SSR Enhancement (60s) — Lazy-load, preload added
✅ Phase 6: Storybook Generation (90s) — 15 stories created
✅ Phase 7: Validation (60s) — All PASS ✅
✅ Phase 8: Quality Gate (30s) — Production ready ✅
```

### Step 4: Review Report

Check `_audit-reports/rebuild-from-export-final-{timestamp}.md`:
- Components created
- Asset optimization ratio
- Performance scores
- Any manual steps needed

### Step 5: Test Locally

```bash
cd app

# Dev mode
pnpm run dev
# Visit http://localhost:5674

# Production preview
pnpm run build && pnpm run preview
# Visit http://localhost:4173
```

---

## What Gets Created

### Components (app/src/lib/components/)
```
atoms/
├── Button.svelte
├── Button.stories.svelte
├── Badge.svelte
└── ...

molecules/
├── ProductCard.svelte
├── ProductCard.stories.svelte
└── ...

organisms/
├── Hero.svelte
├── Hero.stories.svelte
├── Portfolio.svelte
└── ...

icons/
└── Phone.svelte
```

### Optimized Assets (app/static/images/)
```
hero/
├── background.jpg      # Optimized JPEG
├── background.webp     # WebP variant
└── background.avif     # AVIF variant

portfolio/
├── project-1.jpg
├── project-1.webp
└── ...
```

### Configuration Updates
- `design-system.css` — New tokens
- `tailwind.config.js` — Extended theme
- `vite.config.ts` — Enhanced images plugin
- `+layout.svelte` — Font preloading

### Analysis Files (_rebuild-analysis/)
```
├── structure.json              # DOM hierarchy
├── component-map.json          # Component specs
├── style-inventory.json        # CSS extraction
├── asset-manifest.json         # Images, fonts, strategies
└── fragments/
    ├── hero.html
    └── ...
```

### Reports (_audit-reports/)
```
├── visual-validator-*.md
├── pixel-auditor-*.md
├── responsive-auditor-*.md
└── rebuild-from-export-final-*.md
```

---

## Common Workflows

### Full Rebuild (Fresh Start)
```bash
# Clean previous outputs
rm -rf _rebuild-analysis _audit-reports
rm -rf app/src/lib/components/*
rm -rf app/static/images/*

# Run orchestrator
/rebuild-from-export ./index.html
```

### Incremental Update (Existing Components)
```bash
# Update assets only
/rebuild-from-export ./index.html --phases=2

# Rebuild single component
Task('component-reconstructor', {
  prompt: 'Rebuild Hero from _rebuild-analysis/fragments/hero.html'
})

# Re-optimize SSR
/rebuild-from-export ./index.html --phases=5
```

### Quality Check Only
```bash
# Skip to validation
/rebuild-from-export ./index.html --start-phase=7

# Just run auditors
Task('visual-validator')
Task('pixel-auditor')
Task('responsive-auditor')
```

---

## Troubleshooting

### "No components identified"
**Cause**: HTML structure too flat or unusual
**Fix**: 
1. Check `_rebuild-analysis/structure.json`
2. Look for data-layer attributes
3. Manually edit `component-map.json` to add boundaries
4. Re-run from Phase 3

### "Images not loading"
**Cause**: Asset paths incorrect or files missing
**Fix**:
1. Check `_rebuild-analysis/asset-manifest.json`
2. Verify files exist: `ls app/static/images/`
3. Check component image imports
4. Re-run Phase 2 (asset-pipeline)

### "TypeScript errors after Phase 3"
**Cause**: Generated components have type issues
**Fix**:
1. Run `pnpm run check` to see errors
2. Re-dispatch component-reconstructor with error context
3. Check Props interfaces defined
4. Verify imports correct

### "Visual tests failing"
**Cause**: Conversion differences, expected < 2%
**Fix**:
1. Check diff images in `app/tests/visual/diffs/`
2. If diff < 5%: Run correction-loop
3. If diff > 5%: Check baselines correct, component rendering
4. Adjust threshold if needed (export conversion tolerance)

### "SSR hydration errors"
**Cause**: Browser APIs in top-level script
**Fix**:
1. Search components: `grep -r "window\." app/src/lib/components/`
2. Wrap in `onMount` or `$effect` + `browser` check
3. Re-run Phase 5 (ssr-enhancer) to auto-fix

---

## Performance Tips

### Speed Up Orchestration

**Parallel phases**:
- Phases 2-3: Can run together (saves 60s)
- Phase 6: All stories parallel (saves 84s)
- Phase 7: All auditors parallel (saves 60s)

**Skip heavy operations** (for iteration):
- `--skip-asset-optimization` — use original images (faster, larger)
- `--skip-storybook` — no stories (saves 90s)
- `--skip-visual-tests` — trust TypeScript only (saves 60s)

**Example fast iteration**:
```bash
/rebuild-from-export ./index.html \
  --skip-asset-optimization \
  --skip-storybook \
  --start-phase=3
```

**Time**: 5 minutes vs 12 minutes

### Optimize Asset Pipeline

**Use cached assets** if re-running:
```bash
# asset-pipeline checks existing files
# If image already exists and optimized, skip download/compression
# Saves ~40s on second run
```

---

## Advanced Configuration

### Custom Parallel Groups

Edit `component-map.json` after Phase 1:

```json
{
  "parallelGroups": {
    "1": ["Button", "Badge", "Input", "Icon", "Link"],
    "2": ["SearchBar", "ProductCard", "PortfolioCard", "NavItem"],
    "3": ["Header", "Hero", "Portfolio", "Contacts", "Footer"]
  }
}
```

**Rules**:
- Group N can only depend on groups < N
- Within group, no cross-dependencies
- Orchestrator validates before dispatching

### Custom Quality Thresholds

Edit orchestrator invocation:

```bash
/rebuild-from-export ./index.html \
  --visual-threshold=5 \
  --lighthouse-min-desktop=85 \
  --lighthouse-min-mobile=80
```

**Defaults**:
- Visual: 2%
- Lighthouse Desktop: 90
- Lighthouse Mobile: 85

---

## Best Practices

### Do's ✅
1. **Run full orchestration first** — Don't skip phases on first run
2. **Review component-map.json** — Verify boundaries make sense
3. **Optimize assets** — Don't skip, critical for production
4. **Test in preview mode** — Dev mode not representative
5. **Review final report** — Understand limitations before deploy
6. **Version control** — Commit after successful orchestration

### Don'ts ❌
1. **Don't skip Phase 1** — Other phases depend on it
2. **Don't manually edit fragments/** — Regenerate from HTML
3. **Don't disable quality gates** — Ensures production readiness
4. **Don't deploy without preview test** — SSR issues only show in build
5. **Don't ignore correction-loop** — Fixes are usually quick
6. **Don't over-optimize early** — Get it working first

---

## Support

### Getting Help

**Error during orchestration**:
1. Check phase report in `_audit-reports/`
2. Read agent definition in `.cursor/agents/rebuild-flow/{agent}.md`
3. Check ARCHITECTURE.md for deep technical details
4. Search AGENTS.md for troubleshooting tips

**Feature requests**:
1. Check ARCHITECTURE.md "Future Roadmap" section
2. Consider custom agent (see "Extension Points")

**Performance issues**:
1. Review ssr-optimization-report.md
2. Run Lighthouse audit
3. Check bundle sizes: `ls -lh app/.svelte-kit/output/client/`

---

## Examples

### Typical Run Output

```
Starting rebuild-from-export orchestration...
Source: ./index.html (4121 lines, 6.8 MB)
Target: app/ (SvelteKit SSR)

[Phase 0] Prerequisites ✓
  - Dependencies: ✓
  - Dev server: ✓
  - Storybook: ✓

[Phase 1] html-analyzer
  - Parsing HTML... ✓
  - Identified 15 components
  - Extracted 112 CSS classes
  - Created component-map.json ✓

[Phase 2] asset-pipeline (parallel with Phase 3)
  - Found 28 images, 4 fonts
  - Optimizing images... 32 MB → 4.2 MB (87% reduction) ✓
  - Creating WebP variants... ✓
  - Creating AVIF variants... ✓
  - Font strategy: Fontsource packages ✓
  - Created asset-manifest.json ✓

[Phase 3] component-reconstructor (3 groups)
  - Group 1 (5 atoms): Button, Badge, Input, Icon, Link ✓ (40s)
  - Group 2 (4 molecules): SearchBar, Card, NavItem, Footer ✓ (40s)
  - Group 3 (6 organisms): Header, Hero, Portfolio, About, Contacts, Footer ✓ (40s)
  - TypeScript check: ✓ zero errors

[Phase 4] style-migrator
  - Extracted 25 tokens ✓
  - Updated design-system.css ✓
  - Extended tailwind.config.js ✓
  - Refactored 15 components: 450 lines CSS → 120 lines ✓
  - Build verification: ✓

[Phase 5] ssr-enhancer
  - Added enhanced-img to 18 images ✓
  - Configured font preloading (2 fonts) ✓
  - Wrapped 3 browser API usages ✓
  - SSR safety audit: ✓ zero issues
  - Preview test: ✓ works

[Phase 6] storybook-author (15 parallel)
  - Generated 15 stories ✓ (90s)
  - Captured baselines ✓
  - Storybook build: ✓

[Phase 7] Validation (3 auditors parallel)
  - visual-validator: 1.8% diff ✅ PASS
  - pixel-auditor: 2 mismatches ⚠️ FAIL
  - responsive-auditor: ✅ PASS

[Phase 7a] correction-loop (cycle 1)
  - Fixing Hero heading font-size... ✓
  - Fixing Portfolio card spacing... ✓
  - Re-validating... ✅ All PASS

[Phase 8] Quality Gate
  - TypeScript: ✓ zero errors
  - Build: ✓ success (1.2 MB bundle)
  - Visual tests: ✓ all < 2%
  - Lighthouse Desktop: 93 (P), 98 (A) ✅
  - Lighthouse Mobile: 88 (P), 97 (A) ✅

✅ Production ready!

Report: _audit-reports/rebuild-from-export-final-2026-03-15T10-45-23.md
Total time: 12 minutes 34 seconds
```

---

## Cheat Sheet

```bash
# Full rebuild
/rebuild-from-export ./index.html

# Fast iteration (skip optimization)
/rebuild-from-export ./index.html --skip-asset-optimization

# Re-validate only
/rebuild-from-export ./index.html --start-phase=7

# Custom thresholds
/rebuild-from-export ./index.html --visual-threshold=5

# Check what will run
/rebuild-from-export ./index.html --dry-run
```

---

## Key Metrics to Watch

| Metric | Target | Command |
|--------|--------|---------|
| Components | ~15 | `ls app/src/lib/components/ -R \| grep .svelte \| wc -l` |
| Images | < 5 MB | `du -sh app/static/images/` |
| Bundle | < 500 KB | `ls -lh app/.svelte-kit/output/client/*.js` |
| Lighthouse | P>85 | Use Playwright MCP or DevTools |
| TypeScript | 0 errors | `pnpm run check` |
| Build | Success | `pnpm run build` |

---

End Quick Start
