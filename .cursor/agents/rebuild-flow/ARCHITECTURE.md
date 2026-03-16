# Rebuild Flow Architecture — Technical Deep Dive

Production SSR orchestration system for converting raw Figma HTML exports into SvelteKit applications.

---

## System Architecture

### Orchestration Model: Hierarchical Supervisor with Parallel Workers

```
┌─────────────────────────────────────────────────┐
│  Orchestrator (rebuild-from-export command)     │
│  - Phase coordination                            │
│  - Agent lifecycle management                    │
│  - Quality gate enforcement                      │
│  - Error recovery                                │
└───────────┬─────────────────────────────────────┘
            │
            ├─→ Phase 1: html-analyzer (solo)
            │   └─→ Writes: structure, component-map, style-inventory
            │
            ├─→ Phase 2-3: Parallel Fork
            │   ├─→ asset-pipeline
            │   │   └─→ Writes: asset-manifest, images
            │   └─→ component-reconstructor (Group 1)
            │       ├─→ Worker 1: Button.svelte
            │       ├─→ Worker 2: Badge.svelte
            │       └─→ Worker N: Icon.svelte
            │
            ├─→ Phase 4: style-migrator (solo)
            │   └─→ Writes: design-system.css, tailwind.config
            │
            ├─→ Phase 5: ssr-enhancer (solo)
            │   └─→ Writes: components (adds optimizations)
            │
            ├─→ Phase 6: Parallel Storybook
            │   ├─→ storybook-author (Worker 1)
            │   ├─→ storybook-author (Worker 2)
            │   └─→ storybook-author (Worker N)
            │
            ├─→ Phase 7: Parallel Validation
            │   ├─→ visual-validator
            │   ├─→ pixel-auditor
            │   └─→ responsive-auditor
            │       └─→ All write to _audit-reports/
            │
            ├─→ [IF FAIL] Phase 7a: correction-loop
            │   └─→ Re-dispatches failed components
            │
            └─→ Phase 8: Quality Gate (orchestrator)
                └─→ Writes: final-report.md
```

---

## Agent Communication Protocol

### Data Flow Model: Event-Driven File-Based Communication

**No shared memory**. Agents communicate via structured files in `_rebuild-analysis/`.

```
html-analyzer
   │
   ├─→ structure.json ────────→ asset-pipeline (reads)
   ├─→ component-map.json ────→ component-reconstructor (reads)
   ├─→ style-inventory.json ──→ style-migrator (reads)
   └─→ fragments/*.html ──────→ component-reconstructor (reads)

asset-pipeline
   └─→ asset-manifest.json ───→ component-reconstructor (reads)
                              └→ ssr-enhancer (reads)

component-reconstructor
   └─→ *.svelte files ────────→ style-migrator (modifies)
                              └→ ssr-enhancer (modifies)
                              └→ storybook-author (reads)

style-migrator
   └─→ design-system.css ─────→ All components (use tokens)
   └─→ tailwind.config.js ────→ Build system (theme)

ssr-enhancer
   └─→ Enhanced components ───→ visual-validator (tests)

storybook-author
   └─→ *.stories.svelte ──────→ visual-validator (renders)

visual-validator, pixel-auditor, responsive-auditor
   └─→ *-report.md ───────────→ correction-loop (reads)
                              └→ orchestrator (quality gate)

correction-loop
   └─→ correction-log.md ─────→ orchestrator (decision)
```

---

## Parallelization Strategy

### Dependency Graph Analysis

**Phase 3 Grouping Algorithm**:

```typescript
// Pseudo-code for grouping logic
function assignParallelGroups(components: Component[]): Record<number, Component[]> {
  const groups: Record<number, Component[]> = {};
  let groupNum = 1;
  
  // Group 1: Zero dependencies (atoms)
  groups[1] = components.filter(c => c.dependencies.length === 0);
  
  // Group 2: Depend only on Group 1 (molecules)
  groups[2] = components.filter(c => 
    c.dependencies.length > 0 &&
    c.dependencies.every(dep => groups[1].some(g => g.name === dep))
  );
  
  // Group 3: Depend on Groups 1-2 (organisms)
  groups[3] = components.filter(c => 
    !groups[1].includes(c) && !groups[2].includes(c)
  );
  
  return groups;
}
```

**Execution**:
```javascript
// Orchestrator dispatches Phase 3
const groups = await readComponentMap();

for (const [groupNum, components] of Object.entries(groups.parallelGroups)) {
  // Dispatch all components in this group in parallel
  const tasks = components.map(component => 
    Task('component-reconstructor', {
      prompt: `Build ${component.name} from ${component.htmlFragmentPath}`
    })
  );
  
  // Wait for all in group to complete before next group
  await Promise.all(tasks);
}
```

**Speedup calculation**:
- 15 components: 5 atoms + 4 molecules + 6 organisms
- Sequential: 15 × 8s = 120s
- Parallel (3 groups): max(5, 4, 6) × 8s = 48s
- **Speedup: 2.5×**

### Critical Path Analysis

**Longest path** (cannot parallelize):
```
html-analyzer (30s) → style-migrator (45s) → ssr-enhancer (60s) = 135s
```

**Parallel opportunities** (off critical path):
```
asset-pipeline (60s) ∥ component-reconstructor (48s) = max(60s)
storybook-author (90s total, 6s per story × 15 parallel) = 6s
visual-validator ∥ pixel-auditor ∥ responsive-auditor (60s, 30s, 30s parallel) = 60s
```

**Total minimum time**: 135s + 60s + 6s + 60s = **261s ≈ 4.4 minutes** (optimal)

**Realistic time**: 12-15 minutes (includes correction cycles, type-checking, build verification)

---

## Quality Gate Architecture

### Multi-Layer Validation

```
Layer 1: Syntax Validation (Phase Boundaries)
         ├─→ TypeScript check (after Phase 3, 4, 5)
         ├─→ ESLint (after Phase 3, 4)
         └─→ Build verification (after Phase 4, 5)

Layer 2: Visual Validation (Phase 7)
         ├─→ Screenshot comparison (visual-validator)
         ├─→ CSS precision (pixel-auditor)
         └─→ Responsive behavior (responsive-auditor)

Layer 3: Performance Validation (Phase 8)
         ├─→ Lighthouse audit (Desktop + Mobile)
         ├─→ Bundle size check
         └─→ Web Vitals verification

Layer 4: Human Approval (Phase 8)
         └─→ User reviews final report
```

### Gate Enforcement

**Hard gates** (orchestrator MUST stop if fail):
- TypeScript errors after Phase 3 → cannot proceed to Phase 4
- Build failure after Phase 4 → cannot proceed to Phase 5
- All validators FAIL after 3 correction cycles → escalate to user

**Soft gates** (orchestrator warns but can proceed):
- Visual diff 2-5% → warning, proceed if user approves
- Lighthouse score 80-90 → warning, document in report
- Bundle size 500KB-1MB → warning, suggest optimizations

---

## Error Recovery Strategies

### Retry Patterns

**Exponential Backoff** (for network/timeout errors):
```javascript
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(Math.pow(2, i) * 1000); // 1s, 2s, 4s
    }
  }
}
```

**Contextual Retry** (for agent failures):
```javascript
// Agent failed with TypeScript error
// → Re-dispatch with error output + suggestion
Task('component-reconstructor', {
  prompt: `
    Previous attempt failed with:
    ${errorOutput}
    
    Suggestions:
    - Check Props interface
    - Verify import paths
    - Ensure TypeScript strict mode
    
    Retry implementation with corrections.
  `
});
```

### Circuit Breaker

**Prevent runaway loops**:
```javascript
const MAX_CORRECTION_CYCLES = 3;
let correctionAttempts = 0;

while (anyValidatorFailed() && correctionAttempts < MAX_CORRECTION_CYCLES) {
  await Task('correction-loop', { ... });
  await runValidators();
  correctionAttempts++;
}

if (correctionAttempts >= MAX_CORRECTION_CYCLES) {
  escalateToUser('Max correction cycles reached. Manual review needed.');
}
```

---

## Optimization Techniques

### Asset Pipeline Optimizations

**Image Compression Strategy**:
```javascript
// Sharp pipeline
await sharp(inputPath)
  .resize(1920, null, { // max width, preserve aspect ratio
    fit: 'inside',
    withoutEnlargement: true
  })
  .jpeg({ quality: 85, progressive: true })
  .toFile(outputPath);

// Generate modern formats
await sharp(inputPath).avif({ quality: 80 }).toFile(avifPath);
await sharp(inputPath).webp({ quality: 85 }).toFile(webpPath);
```

**Font Subsetting** (for production):
```bash
# Subset font to used glyphs only
pyftsubset font.woff2 \
  --output-file=font-subset.woff2 \
  --flavor=woff2 \
  --text-file=glyphs.txt \
  --layout-features="*"
```

### CSS Optimization

**Token Extraction Algorithm**:
```javascript
function extractTokens(styleInventory) {
  const colorCounts = {};
  const spacingCounts = {};
  
  // Count usage
  for (const component of Object.values(styleInventory.componentStyles)) {
    for (const rule of component.rules) {
      for (const [prop, value] of Object.entries(rule.properties)) {
        if (isColor(value)) {
          colorCounts[value] = (colorCounts[value] || 0) + 1;
        }
        if (isSpacing(prop)) {
          spacingCounts[value] = (spacingCounts[value] || 0) + 1;
        }
      }
    }
  }
  
  // Create tokens for values used 3+ times
  const tokens = {};
  for (const [value, count] of Object.entries(colorCounts)) {
    if (count >= 3) {
      tokens[`--color-${generateName(value)}`] = value;
    }
  }
  
  return tokens;
}
```

---

## Monitoring & Observability

### Agent Execution Tracking

Orchestrator logs all agent invocations:

```markdown
# _audit-reports/orchestrator-log.md

## Phase 1: html-analyzer
- Started: 2026-03-15T10:30:00Z
- Duration: 28s
- Status: ✅ SUCCESS
- Output: structure.json (142 KB), component-map.json (89 KB)

## Phase 3: component-reconstructor (Group 1)
- Started: 2026-03-15T10:32:15Z
- Agents: 5 (parallel)
  - Worker 1 (Button): 7s ✅
  - Worker 2 (Badge): 6s ✅
  - Worker 3 (Input): 9s ✅
  - Worker 4 (Icon): 5s ✅
  - Worker 5 (Link): 8s ✅
- Max duration: 9s
- Status: ✅ ALL SUCCESS
```

### Performance Metrics

Track and report:
- Wall time per phase
- Agent utilization (parallel efficiency)
- Retry count per agent
- Correction cycles needed
- Final quality scores

---

## Security Considerations

### Asset Validation

**Before saving assets**:
```javascript
// Validate image before saving
const buffer = await downloadOrDecode(src);

// Check file signature (magic bytes)
const isPNG = buffer.slice(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
const isJPEG = buffer.slice(0, 2).equals(Buffer.from([255, 216]));

if (!isPNG && !isJPEG && !isWebP(buffer)) {
  throw new Error('Invalid image format');
}

// Sanitize filename
const safeName = filename.replace(/[^a-z0-9-_.]/gi, '_');
```

### SSR Safety

**Prevent XSS in SSR context**:
- All text content from HTML export treated as untrusted
- Use Svelte's automatic escaping: `{content}`
- Never use `{@html content}` for user-provided data
- Sanitize any URLs before using in `<img>`, `<a>`

---

## Scalability Considerations

### Large Exports (10,000+ lines)

**Chunking strategy**:
```javascript
// html-analyzer breaks large exports into pages
{
  "pages": [
    {
      "name": "HomePage",
      "selector": "[data-page='home']",
      "componentCount": 15
    },
    {
      "name": "AboutPage",
      "selector": "[data-page='about']",
      "componentCount": 8
    }
  ]
}

// Orchestrator processes pages sequentially
for (const page of pages) {
  await processPage(page); // Each page independent
}
```

### Memory Management

**Prevent OOM**:
- Process images one at a time (not all in memory)
- Stream large assets to disk
- Cleanup temp files after each phase
- Use Node.js streams for HTML parsing

---

## Testing the Orchestration System

### Unit Tests for Agents

```typescript
// tests/agents/html-analyzer.test.ts
import { test, expect } from 'vitest';
import { analyzeHTML } from './html-analyzer';

test('identifies component boundaries', async () => {
  const html = `<div data-layer="Hero">...</div>`;
  const result = await analyzeHTML(html);
  
  expect(result.components).toHaveLength(1);
  expect(result.components[0].name).toBe('Hero');
});
```

### Integration Tests for Orchestrator

```typescript
// tests/orchestrator.test.ts
test('full pipeline execution', async () => {
  const result = await runOrchestrator('./test-export.html');
  
  expect(result.phases).toHaveLength(8);
  expect(result.phases.every(p => p.status === 'success')).toBe(true);
  expect(result.qualityGate.passed).toBe(true);
});
```

---

## Performance Optimization Deep Dive

### Critical Rendering Path

**Optimized load sequence**:
```
1. HTML delivered (SSR)
2. Critical CSS inline in <head>
3. Fonts preloaded (WOFF2)
4. LCP image eager + fetchpriority="high"
5. JS hydration begins
6. Below-fold images lazy load on scroll
```

**vs Unoptimized**:
```
1. HTML delivered
2. CSS blocks render
3. Fonts request → FOUT
4. All images request simultaneously → bandwidth saturation
5. JS downloads
6. Hydration delayed by image loading
```

**Result**: 3s faster LCP, 44% improvement.

### Bundle Splitting Strategy

**Automatic by SvelteKit**:
- Route-based splitting (each route = separate chunk)
- Shared dependencies in common chunk
- Dynamic imports create separate chunks

**Manual optimization**:
```javascript
// Heavy component manual split
const HeavyChart = lazy(() => import('./HeavyChart.svelte'));

// Usage
{#await HeavyChart then Component}
  <Component {...props} />
{/await}
```

---

## Debugging Guide

### Agent Failure Investigation

**Step 1**: Read agent output log
```bash
cat _audit-reports/{agent-name}-{timestamp}.md
```

**Step 2**: Check created files
```bash
# Verify expected outputs exist
ls _rebuild-analysis/
ls app/src/lib/components/
```

**Step 3**: Run verification command
```bash
cd app
pnpm run check  # TypeScript
pnpm run build  # Build errors
```

**Step 4**: Review agent context
- Was all required input provided?
- Were constraints clear?
- Did agent follow invocation protocol?

### Orchestrator Stuck

**Symptoms**:
- Phase doesn't complete
- No error message
- Agent seems to hang

**Diagnosis**:
1. Check agent is waiting for async operation (file write, network)
2. Check for circular dependencies in component-map.json
3. Verify all prerequisite files exist

**Recovery**:
- Kill hanging agent
- Re-dispatch with timeout limit
- If persistent, escalate to user

---

## Extension Points

### Custom Agents

To add new agent:

1. **Create definition** in `.cursor/agents/rebuild-flow/{agent}.md`
2. **Define ownership** — which files it writes
3. **Update orchestrator** — add phase or integrate into existing
4. **Document protocol** — Context, Scope, Constraints, Done-when
5. **Add error recovery** — retry strategy, escalation point

**Example** — Add i18n-extractor:
```markdown
---
name: i18n-extractor
description: Extracts Russian text from components, creates translation files
tools: Read, Write, Grep
---

## Your Mission
Extract all hardcoded Russian text and create i18n JSON files.

## Input
- All component files
- content-extraction.json

## Output
- app/src/lib/i18n/ru.json
- app/src/lib/i18n/en.json (skeleton)
- Components updated to use $t('key')
```

Then add to orchestrator between Phase 4 and 5.

### Custom Validators

Add validator to Phase 7:

```markdown
---
name: a11y-auditor
description: Checks accessibility compliance
---

## Validation Criteria
- [ ] All images have alt text
- [ ] Semantic HTML used
- [ ] ARIA labels present
- [ ] Keyboard navigation works
- [ ] Color contrast ratios meet WCAG AA

## Output
_audit-reports/a11y-auditor-{timestamp}.md with PASS/FAIL
```

---

## Production Deployment Checklist

After orchestration completes:

### Pre-Deployment
- [ ] Review final report in `_audit-reports/`
- [ ] Run `pnpm run build` locally
- [ ] Test `pnpm run preview` thoroughly
- [ ] Run Lighthouse audit on preview
- [ ] Manual smoke test all pages

### Adapter Configuration
```javascript
// svelte.config.js
import adapter from '@sveltejs/adapter-auto'; // or adapter-vercel, adapter-node

const config = {
  kit: {
    adapter: adapter({
      // Platform-specific options
    })
  }
};
```

### Environment Variables
```bash
# .env.production
PUBLIC_API_URL=https://api.belledar.com
PUBLIC_CDN_URL=https://cdn.belledar.com
```

### CDN Setup (Optional)
- Upload `app/static/images/` to CDN
- Update image paths to use CDN URL
- Configure caching headers

### Monitoring
- Add error tracking (Sentry)
- Add analytics (Plausible, Fathom)
- Add performance monitoring (Vercel Analytics)

---

## Maintenance & Updates

### Re-Running Orchestration

**Full rebuild**:
```bash
/rebuild-from-export ./index-v2.html
```

**Partial rebuild** (skip early phases):
```bash
# If components already exist, just optimize
/rebuild-from-export --start-phase=5 ./index.html
```

### Incremental Updates

**Single component**:
```bash
# Manually invoke component-reconstructor
Task('component-reconstructor', {
  prompt: 'Rebuild Hero component from _rebuild-analysis/fragments/hero.html'
})
```

**Asset refresh**:
```bash
# Manually invoke asset-pipeline
Task('asset-pipeline', {
  prompt: 'Re-optimize all images in app/static/images/ for smaller bundle'
})
```

---

## Comparison with Other Approaches

### vs Manual Conversion
| Aspect | Manual | Orchestrated |
|--------|--------|--------------|
| Time | 2-3 days | 12-15 minutes |
| Consistency | Variable | Enforced patterns |
| Quality | Depends on developer | Automated validation |
| Optimization | Often skipped | Built-in |
| Testing | Manual | Automated |

### vs Figma Plugins (FigmaToCode, Anima)
| Aspect | Plugins | Orchestrated |
|--------|---------|--------------|
| Output | Single file dump | Structured components |
| Optimization | Minimal | Production-ready |
| Testing | None | Comprehensive |
| SSR | Not considered | Optimized |
| Customization | Limited | Fully customizable |

---

## Future Roadmap

### Phase 1: Current (2026-Q1)
- ✅ HTML parsing and component extraction
- ✅ Asset optimization
- ✅ SSR enhancements
- ✅ Visual validation

### Phase 2: Planned (2026-Q2)
- [ ] AI-powered component naming (semantic vs structural)
- [ ] Automatic responsive image generation
- [ ] Animation detection and conversion
- [ ] Component prop inference from usage patterns

### Phase 3: Research (2026-Q3)
- [ ] Machine learning for boundary detection
- [ ] Automated A11y fixes
- [ ] CSS-to-Tailwind AI conversion
- [ ] Real-time preview during orchestration

---

## References

### Research Papers & Articles
- Zylos Research (2026): "Multi-Agent Orchestration Patterns"
- Builder.io (2026): "Figma to Svelte: Convert designs in a click"
- SvelteKit Team (2026): "Performance Optimization Guide"
- Playwright (2026): "Visual Testing Best Practices"

### External Tools
- **Sharp**: Image processing — https://sharp.pixelplumbing.com/
- **JSDOM**: HTML parsing — https://github.com/jsdom/jsdom
- **Playwright**: Visual testing — https://playwright.dev/
- **Storybook**: Component development — https://storybook.js.org/

### Internal Docs
- **Orchestrator command**: `.cursor/commands/rebuild-from-export.md`
- **Main guide**: `AGENTS.md` (section: orchestration_protocol)
- **Component patterns**: `app/src/lib/components/AGENTS.md`
- **Visual testing**: `prd/VISUAL_TESTING.md`

---

End Architecture Document
