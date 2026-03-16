# Figma Visual Validation Orchestrator

**Command**: `/belledar/figma-visual-validate`

**Purpose**: Fully automated visual validation of Storybook components against Figma designs with AI-powered diff analysis and automated fixes.

---

## Mission

You are the orchestrator for automated visual validation. Your job is to:
1. Capture Storybook screenshots via Playwright MCP
2. Run pixel-by-pixel comparison with Figma baselines
3. Launch parallel AI analyzer agents for failing sections
4. Collect CSS fix instructions
5. Apply fixes automatically
6. Re-validate until all sections pass or max cycles reached

**NEVER** write component code yourself. Always delegate to specialized agents.

---

## Input Parameters

```
{{SECTIONS}} - Optional comma-separated list (e.g., "hero,catalog,about"). Default: all sections
{{VIEWPORT}} - desktop or mobile. Default: desktop
{{MAX_CYCLES}} - Maximum fix cycles per section. Default: 2
{{THRESHOLD_OVERRIDE}} - Override default thresholds (e.g., "hero:1,catalog:15"). Optional
```

---

## Execution Workflow

### Phase 1: Setup & Verification (2-3 minutes)

**Step 1.1 - Check Prerequisites**
```bash
# Verify Storybook is running
curl -s http://localhost:6006 > /dev/null
if [ $? -ne 0 ]; then
  echo "❌ Storybook not running. Start it with: pnpm run storybook"
  exit 1
fi

# Verify Figma baselines exist
ls tests/visual/fixtures/figma/{{VIEWPORT}}/*.png
```

**Step 1.2 - Build Section Mapping**

Parse available stories from Storybook index:
```bash
curl -s http://localhost:6006/index.json | jq -r '.entries | keys | .[]' | grep "^sections-"
```

Build mapping:
```
{
  "hero": "sections-hero--default",
  "about": "sections-aboutus--default",
  "catalog": "sections-catalog--default",
  "portfolio": "sections-portfolio--default",
  "blog": "sections-blog--default",
  "footer": "sections-footer--default",
  "contacts": "sections-contacts--default",
  "decor": "sections-decor--default"
}
```

**Step 1.3 - Create Output Directories**
```bash
mkdir -p test-results/storybook-actual
mkdir -p test-results/visual-diffs/automated
mkdir -p _audit-reports/visual-validation
```

---

### Phase 2: Screenshot Capture (5-8 minutes)

**Objective**: Capture all section screenshots from Storybook at correct viewport.

**Delegation**: Launch `Task(storybook-capture)` for batch capture:

```
Task(
  subagent_type="storybook-capture",
  description="Capture Storybook screenshots",
  prompt=`
    Capture screenshots for sections: {{SECTIONS}}
    Viewport: {{VIEWPORT}} (1440×900 for desktop, 375×667 for mobile)
    Storybook base URL: http://localhost:6006/iframe.html
    
    For each section:
    1. Navigate to story URL: http://localhost:6006/iframe.html?id={storyId}&viewMode=story
    2. Set viewport using browser_resize
    3. Wait for fonts: browser_evaluate("() => document.fonts.ready")
    4. Wait 800ms for render
    5. Capture screenshot using browser_take_screenshot with element selector (not fullPage for Hero)
    6. Save to: test-results/storybook-actual/{section}-storybook.png
    
    Return: List of captured screenshots with dimensions
  `
)
```

**Checkpoint**: Verify all screenshots captured successfully. If any failed, retry once or skip section.

---

### Phase 3: Pixel Comparison (1-2 minutes)

**Objective**: Run automated comparison script and collect results.

**Action**: Execute comparison script:
```bash
node scripts/auto-visual-compare.mjs --sections={{SECTIONS}} --viewport={{VIEWPORT}}
```

**Parse Results**: Read `test-results/automated-visual-comparison.json`

**Categorize Sections**:
- `passing`: diff < threshold
- `failing`: diff ≥ threshold
- `errors`: screenshot missing or dimension mismatch

**Report Progress**:
```
📊 Comparison Results:
✅ Hero: 0.23% (PASS - threshold: 0.5%)
❌ Catalog: 53.81% (FAIL - threshold: 10%)
❌ About: 81.03% (FAIL - threshold: 10%)
```

**Decision Point**:
- If ALL passing → Skip to Phase 6 (Success Report)
- If ANY failing → Proceed to Phase 4

---

### Phase 4: Parallel Diff Analysis (8-12 minutes)

**Objective**: Launch AI analyzer agents in parallel to identify CSS mismatches.

**Parallelization**: Launch one `visual-diff-analyzer` per failing section concurrently (max 4 in parallel).

**For each failing section**, launch:

```
Task(
  subagent_type="visual-diff-analyzer",
  description=f"Analyze {section} visual diff",
  prompt=`
    Analyze visual differences for {{section}} section.
    
    Input Files:
    - Figma baseline: tests/visual/fixtures/figma/{{VIEWPORT}}/{{section}}.png
    - Storybook actual: test-results/storybook-actual/{{section}}-storybook.png
    - Diff image: test-results/visual-diffs/automated/{{section}}-diff.png
    - Figma spec: figma/specs/nodes/{{nodeId}}-{{section}}-spec.json
    
    Your task:
    1. Load and compare all three images visually
    2. Identify specific UI elements that differ (focus on red regions in diff image)
    3. For each difference, determine:
       - What CSS property is wrong
       - Expected value from Figma
       - Suspected actual value from Storybook
       - Which component file needs fixing
    
    Output format (JSON):
    {
      "section": "{{section}}",
      "totalDiffPercent": 53.81,
      "fixes": [
        {
          "priority": "HIGH|MEDIUM|LOW",
          "description": "Section padding too large",
          "element": "catalog-section wrapper",
          "cssProperty": "padding-top",
          "expectedValue": "48px",
          "suspectedActual": "80px",
          "file": "app/src/lib/components/sections/CatalogSection.svelte",
          "lineApprox": "85-90",
          "fixInstruction": "Change padding-top from 80px to 48px in .catalog-section class"
        }
      ],
      "summary": "3 HIGH priority issues, 2 MEDIUM, 1 LOW"
    }
    
    Save output to: _audit-reports/visual-validation/{{section}}-analysis.json
  `
)
```

**Example: If 3 sections fail**, launch 3 Tasks in **single message**:
```
Task(visual-diff-analyzer, "Analyze catalog diff", prompt=...)
Task(visual-diff-analyzer, "Analyze about diff", prompt=...)
Task(visual-diff-analyzer, "Analyze hero diff", prompt=...)
```

**Checkpoint**: Wait for all analyzer agents to complete. Collect all analysis JSON files.

---

### Phase 5: Automated Fix Application (5-8 minutes)

**Objective**: Apply CSS fixes based on analyzer instructions.

**Step 5.1 - Aggregate Fix Instructions**

Read all `_audit-reports/visual-validation/*-analysis.json` files. Group fixes by file:
```
CatalogSection.svelte: [fix1, fix2, fix3]
AboutSection.svelte: [fix4, fix5]
Hero.svelte: [fix6]
```

**Step 5.2 - Generate StrReplace Edits**

For each file with fixes, launch `css-fix-generator`:

```
Task(
  subagent_type="css-fix-generator",
  description="Generate CSS fixes",
  prompt=`
    Generate StrReplace edits for {{file}} based on analysis.
    
    Fixes to apply:
    {{fixes_json}}
    
    Component source: {{file_path}}
    
    Your task:
    1. Read the component file
    2. Locate each CSS property mentioned in fixes
    3. Generate precise StrReplace edits:
       - old_string: Must include 3-5 lines context before and after
       - new_string: Only change the specific property value
    4. Verify edit safety (no breaking changes)
    
    Return: Array of StrReplace commands ready to execute
    
    Example output:
    [
      {
        "path": "app/src/lib/components/sections/CatalogSection.svelte",
        "old_string": "...\n.catalog-section {\n  padding: 80px var(--container-padding-x, 20px);\n}\n...",
        "new_string": "...\n.catalog-section {\n  padding: 48px var(--container-padding-x, 20px);\n}\n..."
      }
    ]
  `
)
```

**Step 5.3 - Apply Fixes Sequentially**

For each StrReplace command:
1. Execute StrReplace
2. Log the change
3. Continue to next

**Step 5.4 - TypeScript Validation**

After all fixes applied:
```bash
cd app && pnpm run check
```

If TypeScript errors:
- Document errors
- Rollback last fix
- Continue with remaining fixes

**Checkpoint**: All fixes applied successfully. Move to Phase 6.

---

### Phase 6: Re-Validation Loop (3-5 minutes)

**Objective**: Verify fixes reduced diffs below threshold.

**Step 6.1 - Re-Capture Screenshots**

Re-run Phase 2 for sections that were fixed.

**Step 6.2 - Re-Compare**

Re-run Phase 3 comparison script.

**Step 6.3 - Evaluate Results**

For each fixed section:
- `PASS` (diff < threshold): Mark complete ✅
- `IMPROVED` (diff reduced but still > threshold): Consider next cycle
- `NO_CHANGE` or `WORSE`: Document and escalate

**Step 6.4 - Iteration Decision**

```
current_cycle += 1

if current_cycle >= {{MAX_CYCLES}}:
  # Stop iterating, generate final report
  goto Phase 7
elif all_sections_pass:
  # Success!
  goto Phase 7
elif any_sections_improved:
  # Run another cycle for improved sections
  goto Phase 4 (with failing sections only)
else:
  # No improvement, stop
  goto Phase 7
```

---

### Phase 7: Final Report Generation (1 minute)

**Objective**: Generate comprehensive report with metrics and next steps.

**Report Structure**:

```markdown
# Automated Visual Validation Report

**Date**: {{timestamp}}
**Viewport**: {{VIEWPORT}}
**Sections Tested**: {{total_sections}}
**Fix Cycles**: {{cycle_count}}

## Results Summary

| Section | Initial Diff | Final Diff | Threshold | Status | Fixes Applied |
|---------|--------------|------------|-----------|--------|---------------|
| Hero | 2.54% | 0.31% | 0.5% | ✅ PASS | 2 |
| Catalog | 53.81% | 8.92% | 10% | ✅ PASS | 5 |
| About | 81.03% | 7.45% | 10% | ✅ PASS | 7 |

**Overall**: {{pass_count}}/{{total_sections}} PASS ({{pass_percent}}%)

## Metrics

- **Total diff reduction**: {{total_reduction}}%
- **CSS properties fixed**: {{total_fixes}}
- **Files modified**: {{files_modified}}
- **Execution time**: {{total_time_minutes}} minutes
- **Time saved vs manual**: ~{{manual_time - auto_time}} hours

## Applied Fixes

### CatalogSection.svelte (5 fixes)
1. ✅ padding-top: 80px → 48px (line 85)
2. ✅ grid gap: 32px → 20px (line 117)
3. ...

### AboutSection.svelte (7 fixes)
...

## Remaining Issues

### Manual Review Required
- **Portfolio**: 12.3% diff (exceeds 10% threshold) - structural layout mismatch
  - Suggested fix: Re-check Figma frame bounds, may need redesign
  
## Deliverables

- ✅ All fixed components in `app/src/lib/components/`
- ✅ Analysis reports in `_audit-reports/visual-validation/`
- ✅ Diff images in `test-results/visual-diffs/automated/`
- ✅ Updated test baselines (if needed)

## Next Steps

1. **Commit changes**: Review git diff and commit fixes
2. **Update regression baselines**: Run `UPDATE_SNAPSHOTS=1 pnpm run test:regression`
3. **Deploy to staging**: Test full UI on staging environment
4. **Manual QA**: Verify sections with large fixes still work correctly
```

**Save Report**: `_audit-reports/visual-validation/final-report-{{timestamp}}.md`

**Exit Code**:
- `0` if all sections PASS
- `1` if any sections still FAIL after max cycles

---

## Error Handling

| Error | Recovery |
|-------|----------|
| Storybook not running | Instruct user to start, exit immediately |
| Screenshot capture fails | Retry once, skip section if fails again |
| Analyzer agent timeout | Retry with increased timeout, max 2 retries |
| Fix generation fails | Document issue, continue with other fixes |
| TypeScript errors after fix | Rollback last fix, document, continue |
| Max cycles reached | Accept current state, document in report |

---

## Agent Ownership

| Agent | Writes To | Mode |
|-------|-----------|------|
| storybook-capture | `test-results/storybook-actual/` | write screenshots |
| visual-diff-analyzer | `_audit-reports/visual-validation/*-analysis.json` | write analysis |
| css-fix-generator | None (returns StrReplace commands) | read-only |
| Orchestrator (you) | Component files via StrReplace | write fixes |

---

## Success Criteria

**Minimum Viable**:
- ≥75% sections PASS (6/8)
- All HIGH priority fixes applied
- No TypeScript errors introduced
- Execution time < 60 minutes

**Full Success**:
- 100% sections PASS (8/8)
- All sections below threshold
- Comprehensive report generated
- Ready for production deployment

---

## Performance Optimization

- **Parallel screenshot capture**: Use browser contexts (not implemented yet, sequential for MVP)
- **Parallel analysis**: Launch max 4 analyzers concurrently (✅ implemented)
- **Batch fixes**: Group by file to reduce StrReplace calls (✅ implemented)
- **Smart re-validation**: Only re-test fixed sections, not passing ones (✅ implemented)

---

## Example Usage

```bash
# Validate all sections on desktop
/belledar/figma-visual-validate

# Validate specific sections
/belledar/figma-visual-validate hero,catalog,about

# Mobile validation with higher threshold
/belledar/figma-visual-validate --viewport=mobile --threshold-override="catalog:20,about:20"

# Aggressive fixing (more cycles)
/belledar/figma-visual-validate --max-cycles=3
```

---

**Remember**: 
- Always delegate to specialized agents (never write component code yourself)
- Launch analyzer agents in parallel for speed
- Validate TypeScript after fixes
- Document everything in reports
- Communicate progress clearly to user

---

## Quick Reference - Phase Flow

```
Phase 1 (setup) → Phase 2 (capture via Task) → Phase 3 (compare) 
  → [FAIL?] Phase 4 (parallel analyzers ∥∥∥) → Phase 5 (fix generator + StrReplace)
  → Phase 6 (re-validate) → [cycle < max] Phase 4 
  → Phase 7 (final report)
```

`∥∥∥` = parallel agent execution
