# Rebuild Flow — Verification Checklist

Use this checklist to verify the system is working correctly after orchestration completes.

**Purpose**: Production readiness validation  
**Time**: 10-15 minutes manual verification

---

## Phase 1: Prerequisites ✓

Before running orchestrator:

- [ ] HTML export saved to project root (index.html)
- [ ] File size reasonable (< 10 MB recommended)
- [ ] HTML valid (open in browser, no errors)
- [ ] Working directory is belledar project root
- [ ] Node.js >= 20 installed
- [ ] pnpm >= 9 installed
- [ ] Dependencies installed: `cd app && pnpm install`

---

## Phase 2: Orchestration Execution ✓

During orchestrator run:

- [ ] Phase 0 (Prerequisites) completed — no errors
- [ ] Phase 1 (HTML Analysis) completed — created component-map.json
- [ ] Phase 2 (Asset Pipeline) completed — optimized images present
- [ ] Phase 3 (Components) completed — *.svelte files created
- [ ] Phase 4 (Style Migration) completed — design-system.css updated
- [ ] Phase 5 (SSR Enhancement) completed — enhanced-img configured
- [ ] Phase 6 (Storybook) completed — *.stories.svelte created
- [ ] Phase 7 (Validation) completed — all auditors PASS or diff < 2%
- [ ] Phase 7a (Correction Loop) completed — if triggered, resolved issues
- [ ] Phase 8 (Quality Gate) completed — final report generated

**Total time**: 10-15 minutes

---

## Phase 3: File Structure Validation ✓

Check generated files exist:

### Analysis Artifacts
- [ ] `_rebuild-analysis/structure.json` exists
- [ ] `_rebuild-analysis/component-map.json` exists
- [ ] `_rebuild-analysis/style-inventory.json` exists
- [ ] `_rebuild-analysis/content-extraction.json` exists
- [ ] `_rebuild-analysis/fragments/*.html` exist (15+ files)

### Assets
- [ ] `app/static/images/` has optimized images
- [ ] Each image has 3 variants: {name}.jpg, {name}.webp, {name}.avif
- [ ] `_rebuild-analysis/asset-manifest.json` exists

### Components
- [ ] `app/src/lib/components/atoms/` exists with 5+ components
- [ ] `app/src/lib/components/molecules/` exists with 4+ components
- [ ] `app/src/lib/components/organisms/` exists with 6+ components
- [ ] All components have TypeScript (`<script lang="ts">`)
- [ ] All components use Svelte 5 Runes ($props, $state, $derived)

### Styles
- [ ] `app/src/lib/design-system.css` updated with tokens
- [ ] `app/tailwind.config.js` extended with custom theme

### Tests
- [ ] `app/src/lib/components/**/*.stories.svelte` exist (15+)
- [ ] `app/tests/visual/baselines/` has screenshots

### Reports
- [ ] `_audit-reports/rebuild-from-export-final-*.md` exists
- [ ] Report contains all 8 phases with status
- [ ] Report has performance metrics
- [ ] Report has Lighthouse scores

---

## Phase 4: Build Validation ✓

Run build and verify success:

```bash
cd app

# 1. Type check
pnpm run check
```
- [ ] Zero TypeScript errors
- [ ] Zero type warnings

```bash
# 2. Build
pnpm run build
```
- [ ] Build succeeds
- [ ] No build errors
- [ ] Output in .svelte-kit/output/

```bash
# 3. Preview (production mode)
pnpm run preview
```
- [ ] Server starts (default port 4173)
- [ ] No startup errors

---

## Phase 5: Runtime Validation ✓

Open browser to preview URL (http://localhost:4173):

### Initial Load
- [ ] Page loads without errors
- [ ] No console errors (red)
- [ ] No 404s in Network tab
- [ ] Layout renders correctly
- [ ] Images load (check Network tab for AVIF/WebP)
- [ ] Fonts load correctly (no FOUT/FOIT)

### Visual Check
- [ ] Header present with navigation
- [ ] Hero section background image visible
- [ ] All sections render (About, Catalog, Portfolio, Contacts, Footer)
- [ ] Spacing looks correct (not collapsed or excessive)
- [ ] Colors match Figma export
- [ ] Typography readable (correct fonts, sizes)

### Performance
- [ ] LCP < 2.5s (Lighthouse)
- [ ] CLS < 0.1 (no layout shifts)
- [ ] FID/INP < 100ms (interactive quickly)

```bash
# Run Lighthouse audit
pnpm dlx playwright test --project=chromium --headed
# Or use browser DevTools → Lighthouse panel
```

- [ ] Desktop Performance score > 90
- [ ] Mobile Performance score > 85
- [ ] Accessibility score > 90
- [ ] Best Practices score > 90
- [ ] SEO score > 90

### SSR Safety
- [ ] No hydration errors in console
- [ ] No "window is not defined" errors
- [ ] No "document is not defined" errors
- [ ] No localStorage errors during SSR

### Lazy Loading
- [ ] Below-fold images NOT loaded initially (check Network tab)
- [ ] Images load when scrolling into view
- [ ] LCP image (hero background) loads eagerly

### Responsive
- [ ] Mobile viewport (375px): Layout adapts, no horizontal scroll
- [ ] Tablet viewport (768px): Layout uses available space
- [ ] Desktop viewport (1440px): Full design visible

---

## Phase 6: Code Quality Validation ✓

Manual review of generated code:

### Component Structure
- [ ] Semantic filenames (Hero.svelte, not Frame1072.svelte)
- [ ] PascalCase component names
- [ ] Organized by complexity (atoms/molecules/organisms)
- [ ] No duplicate components (same content in multiple files)

### Code Quality
- [ ] TypeScript interfaces defined for props
- [ ] $props() used (not export let)
- [ ] $state() used for reactive state (not let + $:)
- [ ] No any types
- [ ] Imports use $lib aliases
- [ ] No hardcoded colors (uses design tokens)

### SSR Safety
- [ ] Browser APIs wrapped in onMount or $effect with browser check
- [ ] No top-level window/document access
- [ ] Dynamic imports for client-only libraries

### Accessibility
- [ ] Semantic HTML (header, main, section, article, footer)
- [ ] Alt text on images
- [ ] aria-label on icon buttons
- [ ] Keyboard navigation works

### Performance
- [ ] Images use enhanced:img or loading="lazy"
- [ ] Large components use dynamic imports
- [ ] No unnecessary re-renders ($derived used correctly)

---

## Phase 7: Storybook Validation ✓

Start Storybook and verify stories:

```bash
cd app
pnpm run storybook
```

Open http://localhost:6006

### Stories Check
- [ ] All components have stories (15+)
- [ ] Stories render without errors
- [ ] Default story shows component
- [ ] Mobile story shows 375px viewport
- [ ] Desktop story shows 1440px viewport

### Visual Variants
- [ ] Variants render different states (if applicable)
- [ ] Props controls work in Storybook UI
- [ ] No console errors when changing props

---

## Phase 8: Visual Testing ✓

Run visual regression tests:

```bash
cd app
pnpm run test:visual
```

### Test Results
- [ ] All tests pass or diff < 2%
- [ ] Baseline screenshots exist in tests/visual/baselines/
- [ ] Actual screenshots match baselines
- [ ] Diff images (if any) show acceptable differences

### Manual Visual Review
- [ ] Open diff images (if any) in tests/visual/diffs/
- [ ] Verify diffs are acceptable (font rendering, anti-aliasing)
- [ ] No major structural differences (layout, spacing, colors)
- [ ] No missing content

---

## Phase 9: Integration Testing ✓

Test in full application context:

### Dev Server
```bash
cd app
pnpm run dev
```

- [ ] Server starts on port 5674
- [ ] Hot reload works (edit component, saves, browser updates)
- [ ] No console errors during hot reload

### Navigation
- [ ] All internal links work
- [ ] Smooth scroll to sections (if implemented)
- [ ] Back button works correctly

### Forms (if present)
- [ ] Contact form submits
- [ ] Validation works
- [ ] Error messages display
- [ ] Success confirmation shows

---

## Phase 10: Production Readiness ✓

Final pre-deployment checks:

### Security
- [ ] No hardcoded secrets (API keys, tokens)
- [ ] No console.log with sensitive data
- [ ] CORS configured correctly (if needed)
- [ ] CSP headers configured (if needed)

### SEO
- [ ] Meta tags present (title, description)
- [ ] Open Graph tags (og:title, og:image)
- [ ] Sitemap generated (if multi-page)
- [ ] robots.txt configured

### Monitoring
- [ ] Error tracking configured (Sentry, etc.)
- [ ] Analytics configured (GA, Plausible, etc.)
- [ ] Performance monitoring (optional)

### Deployment
- [ ] Build artifacts ready (.svelte-kit/output/)
- [ ] Environment variables documented
- [ ] Deployment platform selected (Vercel, Netlify, etc.)
- [ ] Domain configured (if production)

---

## Red Flags 🚩

Stop and investigate if you see:

❌ **TypeScript errors** — Must be zero  
❌ **Build fails** — Must succeed  
❌ **Console errors** — Must be none (warnings acceptable)  
❌ **Hydration errors** — SSR/client mismatch, must fix  
❌ **404s for assets** — Missing images, check asset-manifest  
❌ **Visual diff > 5%** — Major accuracy issue, re-run correction loop  
❌ **Lighthouse Performance < 70** — Severe performance issue, investigate  
❌ **Missing components** — Analyzer failed to segment, manual split needed  

---

## Success Criteria Summary

| Metric | Target | Check |
|--------|--------|-------|
| **TypeScript** | 0 errors | ✓ pnpm run check |
| **Build** | Success | ✓ pnpm run build |
| **Visual diff** | < 2% | ✓ pnpm run test:visual |
| **Lighthouse Desktop** | > 90 | ✓ DevTools audit |
| **Lighthouse Mobile** | > 85 | ✓ DevTools audit |
| **Image compression** | > 80% | ✓ asset-manifest.json |
| **Component count** | 15+ | ✓ ls components/**/*.svelte |
| **Story count** | 15+ | ✓ ls components/**/*.stories.svelte |
| **Execution time** | < 15 min | ✓ orchestrator log |

**All green** = Production ready 🚀

---

## Post-Deployment Checklist

After deploying to production:

- [ ] Real-world performance (Google PageSpeed Insights on live URL)
- [ ] Real device testing (iPhone, Android)
- [ ] Cross-browser (Chrome, Firefox, Safari, Edge)
- [ ] Accessibility audit (WAVE, axe DevTools)
- [ ] SEO verification (Google Search Console)
- [ ] Analytics working (see traffic in dashboard)
- [ ] Error tracking working (trigger test error)
- [ ] CDN configured for assets
- [ ] Cache headers optimized

---

## Maintenance Checklist

Regular maintenance tasks:

### Weekly
- [ ] Check for console errors in production
- [ ] Review Lighthouse scores (should remain stable)
- [ ] Check error tracking dashboard
- [ ] Review analytics for issues

### Monthly
- [ ] Update dependencies: `pnpm update`
- [ ] Re-run visual tests: verify no regressions
- [ ] Review asset sizes: re-optimize if grown
- [ ] Audit bundle size: investigate increases

### Quarterly
- [ ] Full Lighthouse audit
- [ ] Accessibility review
- [ ] Security review (dependencies, CSP)
- [ ] Performance budget review

---

## Rollback Plan

If deployment fails:

```bash
# 1. Revert to previous version
git checkout HEAD~1

# 2. Rebuild
cd app && pnpm run build

# 3. Redeploy
# (platform-specific)

# 4. Investigate failure
# Read _audit-reports/rebuild-from-export-final-*.md
# Check orchestrator logs
# Review failing phase agent definition
```

---

## Getting Help

### Read First
1. This checklist — identify failing phase
2. QUICK_START.md § Troubleshooting
3. ARCHITECTURE.md § Error Recovery
4. Agent definition for failing phase

### Debug Commands

```bash
# Check TypeScript
cd app && pnpm run check

# Build with verbose
cd app && pnpm run build --debug

# Test specific component
cd app && pnpm run test -- Hero.spec.ts

# Lighthouse CLI
cd app && pnpm dlx lighthouse http://localhost:4173 --view
```

### Manual Verification

```bash
# Component count
find app/src/lib/components -name "*.svelte" | wc -l
# Should be 15+

# Story count
find app/src/lib/components -name "*.stories.svelte" | wc -l
# Should be 15+

# Image variants
ls app/static/images/**/*.{jpg,webp,avif} | wc -l
# Should be 3× number of images

# Check design tokens
grep -c "^  --" app/src/lib/design-system.css
# Should be 25+
```

---

## Report Card Example

After successful orchestration, final report should show:

```
============================================================
REBUILD FROM EXPORT — FINAL REPORT
============================================================

EXECUTION SUMMARY
-----------------
Started: 2026-03-15T10:00:00Z
Completed: 2026-03-15T10:13:42Z
Total Time: 13m 42s
Status: ✅ SUCCESS

PHASE BREAKDOWN
---------------
Phase 0: Prerequisites       ✅ 10s
Phase 1: HTML Analysis       ✅ 15s
Phase 2: Asset Pipeline      ✅ 58s (parallel)
Phase 3: Components          ✅ 42s (parallel)
Phase 4: Style Migration     ✅ 18s
Phase 5: SSR Enhancement     ✅ 28s
Phase 6: Storybook           ✅ 44s (parallel)
Phase 7: Validation          ✅ 87s (parallel)
Phase 7a: Correction Loop    ⚠️ 2 cycles (56s)
Phase 8: Quality Gate        ✅ 62s

QUALITY METRICS
---------------
Visual Fidelity:      92%
Component Coverage:   100% (15/15)
TypeScript Errors:    0
Build Status:         ✅ Success
Test Pass Rate:       100% (15/15)

PERFORMANCE METRICS
-------------------
Image Compression:    87% (32 MB → 4.2 MB)
Bundle Size:          420 KB (gzip)
Lighthouse Desktop:   94
Lighthouse Mobile:    87
LCP:                  1.8s
CLS:                  0.02
FID:                  45ms

ASSETS OPTIMIZED
----------------
Images:               28 files
Variants:             84 files (jpg+webp+avif)
Fonts:                4 preloaded
SVGs:                 12 optimized

DELIVERABLES
------------
Components:           15 (.svelte)
Stories:              15 (.stories.svelte)
Visual Baselines:     15 (screenshots)
Design Tokens:        27 (CSS vars)
Reports:              5 (validation)

VALIDATION RESULTS
------------------
visual-validator:     ✅ PASS (avg diff 1.2%)
pixel-auditor:        ✅ PASS
responsive-auditor:   ✅ PASS

CORRECTION CYCLES
-----------------
Cycle 1: 3 components fixed (font-size, spacing)
Cycle 2: 1 component fixed (image aspect ratio)
Cycle 3: Not needed

MANUAL REVIEW REQUIRED
----------------------
- Content: Replace placeholder text with real content
- Interactivity: Add form submission handlers
- SEO: Add meta tags, Open Graph
- Analytics: Configure tracking

NEXT STEPS
----------
1. Test in dev mode: pnpm run dev
2. Manual content review
3. Add interactivity
4. Deploy to staging
5. Final QA
6. Deploy to production

============================================================
```

---

## Green Light Criteria

All must be ✅ before production:

- ✅ This checklist 100% complete
- ✅ Final report shows SUCCESS
- ✅ All phases completed
- ✅ Quality metrics meet targets
- ✅ No red flags present
- ✅ Manual verification passed
- ✅ Staging deployment tested
- ✅ Team sign-off obtained

---

## Status Template

Copy this for tracking:

```markdown
## Rebuild Flow Verification — [Project Name]

**Date**: 2026-03-15  
**HTML Source**: index.html  
**Orchestration Time**: 13m 42s  

### Checklist Status
- [x] Prerequisites (Phase 1)
- [x] Orchestration (Phase 2)
- [x] File Structure (Phase 3)
- [x] Build (Phase 4)
- [x] Runtime (Phase 5)
- [x] Code Quality (Phase 6)
- [x] Storybook (Phase 7)
- [x] Visual Testing (Phase 8)
- [ ] Integration (Phase 9)
- [ ] Production Readiness (Phase 10)

### Metrics
- Visual Fidelity: 92%
- Components: 15
- Images: 28 (87% compressed)
- Lighthouse Desktop: 94
- Lighthouse Mobile: 87

### Issues
None

### Status
✅ Ready for staging deployment

**Sign-off**: [Your Name], [Date]
```

---

End Checklist
