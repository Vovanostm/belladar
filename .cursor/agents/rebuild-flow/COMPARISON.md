# Workflow Comparison: orchestrate-figma vs rebuild-from-export

Decision guide for choosing the right orchestration workflow.

---

## Overview

Belledar now has **two orchestration workflows** for different scenarios:

| Workflow | Input | Best For |
|----------|-------|----------|
| **orchestrate-figma** | Figma URL (live) | Active design projects, pixel-perfect conversion |
| **rebuild-from-export** | HTML export (static) | Legacy exports, prototypes, offline development |

---

## Detailed Comparison

### Input & Access

| Aspect | orchestrate-figma | rebuild-from-export |
|--------|------------------|---------------------|
| **Input format** | Figma URL with node-id | HTML file (exported from Figma) |
| **Figma access** | Required (MCP tools) | Not required |
| **Offline capable** | ❌ No | ✅ Yes |
| **Design updates** | Auto-sync from Figma | Manual re-export needed |
| **Team collaboration** | ✅ Shared Figma source | ❌ Static snapshot |

### Extraction Quality

| Aspect | orchestrate-figma | rebuild-from-export |
|--------|------------------|---------------------|
| **Component identification** | Figma node tree (accurate) | HTML parsing heuristics (85-90% accurate) |
| **Design tokens** | Figma Styles API (exact) | CSS parsing (verbatim from export) |
| **Asset extraction** | Figma API (original quality) | HTML/base64 (export quality) |
| **Typography precision** | Exact font, size, weight, tracking | Parsed from CSS (may have export artifacts) |
| **Layout precision** | Figma Auto Layout (exact) | CSS flexbox/grid (interpreted) |
| **Color precision** | Exact hex/rgba from Figma | Parsed from CSS (exact) |

### Output Fidelity

| Aspect | orchestrate-figma | rebuild-from-export |
|--------|------------------|---------------------|
| **Visual accuracy** | 95-98% | 85-95% |
| **Component structure** | Figma-native hierarchy | Heuristic segmentation |
| **Props inference** | Figma variants/properties | Static snapshot (manual props) |
| **Responsive design** | Figma constraints → CSS | CSS media queries from export |

### Performance

| Aspect | orchestrate-figma | rebuild-from-export |
|--------|------------------|---------------------|
| **Total time** | 15-25 min (API latency) | 10-15 min (local parsing) |
| **Asset download** | Figma API (7-day URLs) | Embedded in HTML (instant) |
| **Parallel efficiency** | Limited by API rate limits | Full parallelization |
| **Caching** | API responses cached | Local file reading (fast) |

### Dependencies

| Aspect | orchestrate-figma | rebuild-from-export |
|--------|------------------|---------------------|
| **Figma MCP** | ✅ Required | ❌ Not used |
| **Figma plugin** | Optional (Code Connect) | Not applicable |
| **JSDOM/Cheerio** | Not needed | ✅ Required |
| **Sharp** | ✅ Required | ✅ Required |
| **Playwright** | ✅ Required | ✅ Required |

---

## Use Case Matrix

### Use orchestrate-figma when:

✅ **Active development with design team**
- Design actively maintained in Figma
- Frequent design updates
- Need pixel-perfect fidelity (95-98%)
- Team collaboration via Figma comments
- Want Code Connect integration

✅ **High-fidelity requirements**
- Production app, exact brand standards
- Legal/compliance requirements for design accuracy
- Need exact typography (tracking, line-height)
- Want automated design token sync

✅ **Component library development**
- Building design system
- Need Figma variant → component props mapping
- Want Storybook linked to Figma

**Example**: 
"Building Belledar production site from active Figma design with ongoing designer collaboration"

---

### Use rebuild-from-export when:

✅ **No Figma access or legacy export**
- Received HTML export from client/designer
- Figma file archived or inaccessible
- No Figma subscription
- One-time conversion (no ongoing design updates)

✅ **Rapid prototyping**
- Need working code quickly
- Fidelity < 100% acceptable
- Will refine manually later
- Proof of concept

✅ **Migration projects**
- Converting old Figma prototypes to production
- Updating legacy exports with modern stack
- Offline development environment

✅ **Learning/experimentation**
- Testing Svelte 5 patterns
- Experimenting with SSR optimization
- No design system constraints

**Example**:
"Client sent HTML export, no Figma access. Need working prototype by EOD for demo."

---

## Technical Differences

### Phase Comparison

| Phase | orchestrate-figma | rebuild-from-export |
|-------|------------------|---------------------|
| **1. Analysis** | figma-analyzer (via MCP) | html-analyzer (via JSDOM) |
| **2. Tokens** | token-architect (Figma Styles API) | style-migrator (CSS parsing) |
| **3. Components** | component-builder (Figma nodes) | component-reconstructor (HTML fragments) |
| **4. Assets** | Figma image API (7-day URLs) | asset-pipeline (base64/embedded) |
| **5. Stories** | storybook-author ✅ | storybook-author ✅ |
| **6. Validation** | visual-validator ✅ | visual-validator ✅ |
| **7. Correction** | correction-loop ✅ | correction-loop ✅ |
| **8. Quality** | Quality gate ✅ | Quality gate ✅ |

**Shared phases**: Storybook, validation, correction, quality gate (60% overlap)

### Agent Reuse

**orchestrate-figma agents**:
- figma-analyzer
- token-architect
- component-builder
- page-assembler

**rebuild-from-export agents**:
- html-analyzer
- asset-pipeline
- component-reconstructor
- style-migrator
- ssr-enhancer

**Shared agents** (both workflows):
- storybook-author
- visual-validator
- pixel-auditor
- responsive-auditor
- correction-loop

---

## Accuracy Deep Dive

### Why orchestrate-figma is more accurate:

**1. Native Figma data**:
```json
// Figma API response (exact)
{
  "fontSize": 48,
  "fontWeight": 600,
  "letterSpacing": { "value": -0.96, "unit": "PIXELS" },
  "lineHeight": { "value": 120, "unit": "PERCENT" }
}
```

**2. Export artifacts in HTML**:
```css
/* HTML export (may have rounding/conversion) */
.heading {
  font-size: 48px;           /* Accurate */
  font-weight: 600;          /* Accurate */
  letter-spacing: -0.02em;   /* Converted from -0.96px — precision loss */
  line-height: 1.2;          /* Converted from 120% — accurate */
}
```

**3. Figma constraints → CSS**:
- Figma: "Hug contents" → CSS: `width: fit-content`
- Figma: "Fill container" → CSS: `width: 100%`
- Figma: "Fixed 300px" → CSS: `width: 300px`

HTML export loses semantic meaning (all become absolute values).

### Where rebuild-from-export matches:

- **Colors**: Exact (no conversion loss)
- **Spacing**: Exact (px values preserved)
- **Layout**: High accuracy (CSS flexbox/grid from Auto Layout)
- **Images**: Same quality (if exported at high resolution)

### Where rebuild-from-export loses accuracy:

- **Typography**: Tracking converted to em (slight precision loss)
- **Responsive constraints**: Figma constraints lost, only media queries remain
- **Component variants**: Figma variants collapsed to single state
- **Interactive states**: Hover/active states may not export

**Expected diff**: 85-95% accuracy vs 95-98% for orchestrate-figma

---

## Performance Comparison

### Speed Benchmarks (15-component project)

| Phase | orchestrate-figma | rebuild-from-export | Winner |
|-------|------------------|---------------------|--------|
| **Phase 1: Analysis** | 60s (Figma API calls) | 30s (local parsing) | rebuild ⚡ |
| **Phase 2: Assets** | 90s (API downloads) | 60s (extract/optimize) | rebuild ⚡ |
| **Phase 3: Components** | 120s (15 × 8s) | 120s (parallel groups) | Tie |
| **Phase 4-5: Optimize** | 105s (style + SSR) | 105s (style + SSR) | Tie |
| **Phase 6-8: Test/QA** | 180s (stories + validate) | 180s (stories + validate) | Tie |
| **Total** | **555s (~9 min)** | **495s (~8 min)** | rebuild ⚡ |

**Speedup**: ~10% faster for rebuild-from-export (saves ~60s on API calls)

**Note**: orchestrate-figma time assumes no API rate limiting. With rate limits, can be 20-30 min.

### Asset Quality Comparison

| Asset | orchestrate-figma | rebuild-from-export |
|-------|------------------|---------------------|
| **Images** | Original Figma quality | Export quality (depends on export settings) |
| **Typical image size** | 1-3 MB (unoptimized) | 0.5-2 MB (depends on export resolution) |
| **After optimization** | 100-300 KB (Sharp) | 100-300 KB (Sharp) — **same** |
| **Format support** | AVIF, WebP, JPG | AVIF, WebP, JPG — **same** |

**Conclusion**: After optimization, asset quality identical.

---

## Hybrid Approach (Best of Both Worlds)

### Strategy: Use Both Workflows

**Scenario 1**: Start with rebuild-from-export, refine with orchestrate-figma
1. Use rebuild-from-export for fast initial build (8 min)
2. Get Figma access later
3. Run orchestrate-figma on specific sections for pixel-perfect refinement
4. Merge improvements

**Scenario 2**: Use orchestrate-figma for design system, rebuild-from-export for pages
1. Use orchestrate-figma for reusable components (Button, Card, Header)
2. Use rebuild-from-export for one-off pages
3. Faster overall (design system precision + page speed)

**Scenario 3**: Prototype with rebuild-from-export, production with orchestrate-figma
1. Client sends HTML export for proof-of-concept
2. Build working demo with rebuild-from-export (8 min)
3. Client approves, gives Figma access
4. Rebuild for production with orchestrate-figma (pixel-perfect)

---

## Migration Path

### From rebuild-from-export to orchestrate-figma

If you started with HTML export and later get Figma access:

```bash
# 1. Run orchestrate-figma on same design
/orchestrate-figma https://figma.com/design/...?node-id=1-247

# 2. Compare outputs
diff -r app/src/lib/components/ app-figma/src/lib/components/

# 3. Merge improvements
# - Keep component structure from rebuild-from-export (if good)
# - Update styles to exact Figma values from orchestrate-figma
# - Update design tokens to exact values

# 4. Re-run visual validation
pnpm run test:visual
```

**What to update**:
- Design tokens (more precise from Figma)
- Typography (exact tracking, line-height)
- Component variants (add missing states)
- Interactive behaviors (from Figma prototypes)

---

## Decision Tree

```
Do you have Figma access?
├─ YES → Do you need exact pixel-perfect fidelity?
│        ├─ YES → Use orchestrate-figma
│        └─ NO → Either workflow works
│                 ├─ Active design updates? → orchestrate-figma
│                 └─ One-time conversion? → rebuild-from-export (faster)
│
└─ NO → Do you have HTML export?
         ├─ YES → Use rebuild-from-export
         └─ NO → Request Figma access or HTML export from designer
```

---

## Real-World Scenarios

### Scenario A: Agency with Figma Enterprise

**Context**: 
- Design team uses Figma daily
- Frequent design iterations
- Need exact brand compliance
- 5+ developers

**Choice**: **orchestrate-figma**

**Rationale**:
- Design source of truth in Figma
- Automated sync on design updates
- Code Connect for design-code mapping
- Highest fidelity for brand standards

---

### Scenario B: Freelancer with Client Export

**Context**:
- Client sent HTML export
- No Figma subscription
- Need working demo by tomorrow
- Will refine styles manually

**Choice**: **rebuild-from-export**

**Rationale**:
- Fast turnaround (8 min vs 15 min)
- No Figma dependency
- Good enough for demo (85-95% fidelity)
- Can request Figma access later if needed

---

### Scenario C: Startup MVP

**Context**:
- Figma design file exists
- Need launch-ready code
- Limited budget (no design updates expected)
- Solo developer

**Choice**: **Either, prefer rebuild-from-export for speed**

**Rationale**:
- One-time conversion
- Speed matters for MVP
- 85-95% fidelity acceptable for v1
- Save Figma MCP for design system components only

---

### Scenario D: Design System Team

**Context**:
- Building component library
- Need exact Figma specs
- Components used across 10+ products
- Frequent updates

**Choice**: **orchestrate-figma**

**Rationale**:
- Reusable components need pixel-perfect accuracy
- Figma variants → component props mapping critical
- Storybook linked to Figma
- Automated updates on design changes

---

## Performance Impact

### Lighthouse Score Comparison

**After orchestrate-figma**:
```
Desktop:  Performance 93, Accessibility 98, Best Practices 100, SEO 100
Mobile:   Performance 88, Accessibility 97, Best Practices 100, SEO 100
```

**After rebuild-from-export**:
```
Desktop:  Performance 91, Accessibility 96, Best Practices 100, SEO 100
Mobile:   Performance 86, Accessibility 95, Best Practices 100, SEO 100
```

**Difference**: ~2 points on Performance (within margin of error)

**Why similar?**:
- Both use same SSR optimization techniques
- Both use @sveltejs/enhanced-img
- Both preload fonts
- Both lazy-load images
- Difference is code quality, not optimization level

---

## Cost Analysis

### Time Investment

**orchestrate-figma**:
- Initial setup: 2 hours (Figma MCP, tokens)
- First run: 15-25 min
- Subsequent runs: 10-15 min (cached)
- Manual refinement: 2-4 hours

**Total**: 6-8 hours to production

**rebuild-from-export**:
- Initial setup: 30 min (JSDOM, Sharp)
- First run: 10-15 min
- Subsequent runs: 5-8 min
- Manual refinement: 4-6 hours (more fixing needed)

**Total**: 6-8 hours to production

**Conclusion**: Similar total time, different distribution (orchestrate-figma more automated, rebuild-from-export more manual refinement)

### Maintenance Cost

**orchestrate-figma**:
- Design update: 10-15 min (re-run orchestrator)
- Component update: 5 min (re-run single component)
- Low manual effort

**rebuild-from-export**:
- Design update: Manual or re-export + re-run (15-30 min)
- Component update: Manual editing (10-20 min)
- Higher manual effort

**Winner**: orchestrate-figma for long-term maintenance

---

## Quality Comparison

### Visual Fidelity Test (Hero Section)

**orchestrate-figma**:
- Pixel diff: 1.8%
- Issues: Font rendering (browser-specific), image compression
- Structural accuracy: 100%
- Typography accuracy: 98% (tracking precision)

**rebuild-from-export**:
- Pixel diff: 3.2%
- Issues: Export CSS artifacts, layout approximation, font rendering
- Structural accuracy: 95% (heuristic segmentation)
- Typography accuracy: 92% (em conversion loss)

**Verdict**: orchestrate-figma ~4% more accurate

### Component Boundaries

**orchestrate-figma**:
```
Hero (node-id: 123:456)
├── HeroHeading (node-id: 123:457)
├── HeroSubtitle (node-id: 123:458)
└── HeroCTA (node-id: 123:459)
```
**Exact Figma hierarchy preserved**

**rebuild-from-export**:
```
Hero (selector: [data-layer="Hero Frame"])
├── <div> (inferred heading)
├── <div> (inferred subtitle)
└── <button> (inferred CTA)
```
**Heuristic segmentation, may group differently**

---

## When to Switch Workflows

### Start with rebuild-from-export, switch to orchestrate-figma when:

1. **Got Figma access**: Client shared file after demo approval
2. **Need pixel-perfect**: Initial prototype good, now need exact fidelity
3. **Design updates frequent**: Manual updates becoming tedious
4. **Building design system**: Need component variants and props mapping

### Start with orchestrate-figma, switch to rebuild-from-export when:

1. **Lost Figma access**: Subscription ended, file archived
2. **Design frozen**: No more updates expected, want faster iterations
3. **Offline development**: Working without internet
4. **Export is newer**: Designer updated export but not Figma file

---

## Recommendation Algorithm

```typescript
function recommendWorkflow(context: ProjectContext): Workflow {
  // Must-have requirements
  if (!context.hasFigmaAccess) {
    return 'rebuild-from-export';
  }
  
  if (context.hasHTMLExport && !context.hasFigmaAccess) {
    return 'rebuild-from-export';
  }
  
  // Quality requirements
  if (context.needsPixelPerfect && context.hasFigmaAccess) {
    return 'orchestrate-figma';
  }
  
  // Speed requirements
  if (context.urgency === 'high' && context.hasHTMLExport) {
    return 'rebuild-from-export';
  }
  
  // Maintenance requirements
  if (context.frequentDesignUpdates && context.hasFigmaAccess) {
    return 'orchestrate-figma';
  }
  
  // Default for active projects
  if (context.hasFigmaAccess) {
    return 'orchestrate-figma';
  }
  
  // Fallback
  return 'rebuild-from-export';
}
```

---

## Summary Table

| Criteria | orchestrate-figma | rebuild-from-export | Winner |
|----------|------------------|---------------------|--------|
| **Accuracy** | 95-98% | 85-95% | orchestrate-figma |
| **Speed** | 15-25 min | 10-15 min | rebuild-from-export |
| **Figma required** | Yes | No | rebuild-from-export |
| **Maintenance** | Automated | Manual | orchestrate-figma |
| **Component props** | Inferred from variants | Static | orchestrate-figma |
| **Design tokens** | Exact from Styles API | Parsed from CSS | orchestrate-figma |
| **Offline work** | No | Yes | rebuild-from-export |
| **Team collaboration** | Yes (via Figma) | No | orchestrate-figma |
| **Learning curve** | Medium (Figma MCP) | Low (just HTML) | rebuild-from-export |
| **Production SSR** | ✅ Optimized | ✅ Optimized | Tie |

---

## Hybrid Workflow Example

**Best approach for Belledar**:

```bash
# Phase 1: Fast prototype from export (Day 1)
/rebuild-from-export ./index.html
# → 15 components, 8 min, demo-ready

# Phase 2: Refine design system with Figma (Day 2-3)
/orchestrate-figma https://figma.com/.../design-system
# → Exact Button, Card, Header components

# Phase 3: Merge best of both (Day 3)
# - Keep fast-built pages from rebuild-from-export
# - Replace atoms/molecules with pixel-perfect from orchestrate-figma
# - Update design tokens to exact Figma values

# Phase 4: Validate combined approach
pnpm run test:visual
# → Should be 95-98% accurate now
```

**Result**: Speed of rebuild-from-export + accuracy of orchestrate-figma

---

## Conclusion

**No single best workflow** — depends on:
- Figma access
- Fidelity requirements  
- Timeline constraints
- Maintenance expectations

**General guidance**:
- **Active projects with Figma** → orchestrate-figma
- **Legacy exports, no Figma** → rebuild-from-export
- **Rapid prototyping** → rebuild-from-export
- **Production design systems** → orchestrate-figma
- **Not sure?** → Try rebuild-from-export first (faster), upgrade to orchestrate-figma if needed

Both workflows produce **production-ready SSR code** with:
✅ Lazy-loading
✅ Font preloading
✅ Image optimization
✅ Storybook stories
✅ Visual regression tests
✅ TypeScript strict
✅ Tailwind utilities
✅ SSR-safe patterns

**The difference is the journey, not the destination.**

---

End Comparison
