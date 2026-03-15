# Catalog Section Refactor Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task with parallel subagents.

**Goal:** Refactor Catalog section to match Figma specs (node 35:1617) with 95%+ visual fidelity while maintaining responsive grid behavior.

**Architecture:** Update existing `Catalog.svelte` component with correct category data, Figma-derived spacing proportions, and typography adjustments. Use Playwright MCP for visual validation and sequential-thinking MCP for discrepancy analysis.

**Tech Stack:** Svelte 5, TypeScript, Tailwind CSS, Playwright, Playwright MCP, Sequential-Thinking MCP

**Orchestration Strategy:** Parallel subagents for independent tasks (implementation + baseline preparation), sequential validation with MCP tools.

---

## Task 1: Update Category Data

**Files:**
- Modify: `app/src/lib/components/Catalog.svelte:17-28`

**Step 1: Replace defaultCategories array**

Update the category data to match Figma's exact 9 categories:

```typescript
const defaultCategories: CategoryTile[] = [
	{ name: 'Тумбы', slug: 'tumby', imageSrc: '/images/catalog/product-1.png' },
	{ name: 'Столы', slug: 'stoly', imageSrc: '/images/catalog/product-3.png' },
	{ name: 'Диваны', slug: 'divany', imageSrc: '/images/catalog/product-5.png' },
	{ name: 'Шкафы', slug: 'shkafy', imageSrc: '/images/catalog/product-1.png' },
	{ name: 'Стулья', slug: 'stulya', imageSrc: '/images/catalog/product-9.png' },
	{ name: 'Кресла', slug: 'kresla', imageSrc: '/images/catalog/product-9.png' },
	{ name: 'Кровати', slug: 'krovati', imageSrc: '/images/catalog/product-9.png' },
	{ name: 'Для ванной', slug: 'dlya-vannoy', imageSrc: '/images/catalog/product-3.png' },
	{ name: 'Прочее', slug: 'prochee', imageSrc: '/images/catalog/product-5.png' }
];
```

**Step 2: Remove obsolete comment**

Delete line 17 (old HTML Frame 1184 comment, no longer accurate).

**Step 3: Verify TypeScript**

Run: `cd app && pnpm run check`
Expected: No errors in Catalog.svelte

**Step 4: Commit**

```bash
git add app/src/lib/components/Catalog.svelte
git commit -m "feat(catalog): update category data to match Figma specs

Replace duplicate categories with correct 9 categories from Figma node 35:1617.
Categories: Тумбы, Столы, Диваны, Шкафы, Стулья, Кресла, Кровати, Для ванной, Прочее"
```

---

## Task 2: Update Layout Spacing

**Files:**
- Modify: `app/src/lib/components/Catalog.svelte:34,38,48,51`

**Step 1: Update container max-width**

Line 34: Change section opening tag

```svelte
<section
	class="w-full max-w-[1451px] mx-auto pl-[30px] pr-[30px] py-[var(--section-padding-y-fluid)]"
	data-testid="catalog"
>
```

**Step 2: Update header margin**

Line 38: Change `mb-8` to `mb-[62px]`

```svelte
<div class="flex justify-between items-start mb-[62px]">
```

**Step 3: Update divider margin**

Line 48: Change `mb-8` to `mb-[62px]`

```svelte
<div class="w-full h-px bg-divider mb-[62px]"></div>
```

**Step 4: Update grid gaps**

Line 51: Change `gap-5` to `gap-x-5 gap-y-[100px]`

```svelte
<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-[100px]">
```

**Step 5: Verify in browser**

Run: `cd app && pnpm run dev`
Open: http://localhost:5674
Expected: Catalog section has larger vertical spacing, more compact header

**Step 6: Commit**

```bash
git add app/src/lib/components/Catalog.svelte
git commit -m "fix(catalog): adjust spacing to match Figma proportions

- Container max-width: 1451px (matches Figma frame)
- Header margin: 62px (matches Figma divider position)
- Grid gaps: 20px horizontal, 100px vertical (proportional to Figma 284/363)"
```

---

## Task 3: Update Typography

**Files:**
- Modify: `app/src/lib/components/Catalog.svelte:62`

**Step 1: Update category label font size and color**

Line 62: Change `text-base` to `text-[32px]` and add explicit color

```svelte
<span class="text-[#d3d3d3] text-[32px] font-secondary">{category.name}</span>
```

**Step 2: Visual verification**

Run: Dev server should still be running
Refresh: http://localhost:5674
Expected: Category labels much larger (32px vs 16px), gray color

**Step 3: Verify TypeScript**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 4: Commit**

```bash
git add app/src/lib/components/Catalog.svelte
git commit -m "fix(catalog): update category label typography

Font size: 32px (was 16px) to match Figma
Color: #d3d3d3 (mid-gray) explicit value"
```

---

## Task 4: Prepare Figma Baseline (Parallel)

**Files:**
- Create: `app/tests/visual/fixtures/figma/desktop/catalog.png`

**Step 1: Use Figma MCP to get screenshot**

This task can run in parallel with Tasks 1-3 via subagent.

```javascript
// Figma MCP get_screenshot for node 35:1617
// File: DJBC63r2JueF1NbN1TxFzK
// Node: 35:1617
// Scale: 1 (no resize)
```

**Step 2: Save to baseline directory**

Copy screenshot to: `app/tests/visual/fixtures/figma/desktop/catalog.png`

**Important:** Do NOT resize, crop, or extend the image. Use original Figma export.

**Step 3: Verify baseline exists**

Run: `ls -lh app/tests/visual/fixtures/figma/desktop/catalog.png`
Expected: File exists, size ~100-500KB

**Note:** No commit needed yet (will commit with visual test results).

---

## Task 5: Visual Validation with Playwright MCP

**Files:**
- Modify: `app/tests/visual/catalog.spec.ts` (if doesn't exist, create)
- Create: `app/tests/visual/results/catalog-*.png` (test outputs)

**Step 1: Create visual test spec**

Create `app/tests/visual/catalog.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';
import { compareImages } from './utils/image-compare';

test.describe('Catalog Section Visual Validation', () => {
	test('matches Figma baseline at 1440px', async ({ page }) => {
		await page.goto('http://localhost:6006/?path=/story/organisms-catalog--default');
		await page.waitForLoadState('networkidle');

		const catalogSection = page.locator('[data-testid="catalog"]');
		await expect(catalogSection).toBeVisible();

		const screenshot = await catalogSection.screenshot();
		
		const comparison = await compareImages(
			screenshot,
			'app/tests/visual/fixtures/figma/desktop/catalog.png',
			{ threshold: 0.02 }
		);

		expect(comparison.diffPercent).toBeLessThan(2.0);
	});
});
```

**Step 2: Run Storybook**

Run: `cd app && pnpm run storybook`
Expected: Storybook starts at http://localhost:6006

**Step 3: Run visual test**

Run: `cd app && pnpm exec playwright test catalog.spec.ts`
Expected: Test runs, generates screenshot and diff

**Step 4: Check diff percentage**

Read test output for `diffPercent` value.

**If < 2%:** ✅ PASS → Go to Step 7
**If ≥ 2%:** ⚠️ FAIL → Continue to Task 6

**Step 5: Save test results**

Test generates:
- `app/tests/visual/results/catalog-actual.png`
- `app/tests/visual/results/catalog-diff.png`
- `app/tests/visual/results/catalog-baseline.png`

**Step 6: Commit passing test**

If test passes:

```bash
git add app/tests/visual/catalog.spec.ts
git add app/tests/visual/fixtures/figma/desktop/catalog.png
git commit -m "test(catalog): add visual regression test

Validates Catalog section against Figma baseline (node 35:1617).
Threshold: 2% max difference.
Status: PASS (diff < 2%)"
```

**Step 7: Document results**

Create summary in commit message or separate doc if needed.

---

## Task 6: Deep Analysis with Sequential-Thinking MCP (Conditional)

**Trigger:** Only run if Task 5 visual test fails (diff ≥ 2%)

**Files:**
- Read: `app/tests/visual/results/catalog-diff.png`
- Create: `_audit-reports/catalog-visual-analysis-2026-03-15.md`

**Step 1: Invoke Sequential-Thinking MCP**

Use `user-sequential-thinking` MCP server to analyze discrepancy:

Prompt for MCP:
```
Analyze Catalog section visual test failure (diff ≥ 2%).

Context:
- Figma spec: node 35:1617, 1451×818px
- Implementation: app/src/lib/components/Catalog.svelte
- Diff image: app/tests/visual/results/catalog-diff.png

Compare:
1. Figma dimensions (1451×818) vs actual screenshot dimensions
2. Grid gaps (should be 20px × 100px)
3. Typography (32px category labels, 80px title)
4. Colors (#d3d3d3 labels, #191e39 title)

Identify root cause and propose fix.
```

**Step 2: Use Playwright MCP for browser inspection**

Use `user-playwright` MCP to inspect computed styles:

```javascript
// Navigate to Storybook
await page.goto('http://localhost:6006/?path=/story/organisms-catalog--default');

// Get computed styles
const catalogSection = page.locator('[data-testid="catalog"]');
const height = await catalogSection.evaluate(el => el.offsetHeight);
const gridGap = await page.locator('.grid').evaluate(el => 
	window.getComputedStyle(el).gap
);
const labelFontSize = await page.locator('span.text-\\[32px\\]').first().evaluate(el =>
	window.getComputedStyle(el).fontSize
);

console.log({ height, gridGap, labelFontSize });
```

**Step 3: Compare with Figma specs**

Create comparison table:

| Metric | Figma | Implementation | Diff |
|--------|-------|----------------|------|
| Section height | 818px | ${height}px | ${diff}px |
| Grid gap | 20×100px | ${gridGap} | ... |
| Label font | 32px | ${labelFontSize} | ... |

**Step 4: Identify root cause**

Sequential-thinking MCP will provide step-by-step reasoning. Common issues:
- Font not loading (Zen Antique missing)
- Grid gap calculation wrong
- Image aspect ratios distorting tiles
- Padding/margin accumulation

**Step 5: Document findings**

Save analysis to `_audit-reports/catalog-visual-analysis-2026-03-15.md`

**Step 6: Implement fix**

Based on MCP analysis, update Catalog.svelte with targeted fix.

**Step 7: Re-run Task 5**

Return to Task 5 Step 3 to re-validate.

**Step 8: Commit fix**

```bash
git add app/src/lib/components/Catalog.svelte
git add _audit-reports/catalog-visual-analysis-2026-03-15.md
git commit -m "fix(catalog): resolve visual discrepancy

Root cause: [from MCP analysis]
Fix: [specific change]

Verified with Playwright MCP + sequential-thinking MCP.
Visual diff now < 2%."
```

---

## Task 7: Final Verification

**Files:**
- Read: All modified files

**Step 1: Run full test suite**

Run: `cd app && pnpm run test:visual`
Expected: All tests pass, including catalog

**Step 2: Verify TypeScript**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 3: Check linter**

Run: `cd app && pnpm run lint`
Expected: No warnings

**Step 4: Manual browser check**

Open: http://localhost:5674
Navigate to Catalog section
Verify:
- 9 categories displayed correctly
- Orange CTA tile at position 10
- Typography is large and readable
- Spacing looks balanced
- Responsive on mobile (resize browser)

**Step 5: Create final summary**

Document changes in PR description or session summary:
- Categories updated (9 correct items)
- Spacing adjusted (62px margins, 100px gaps)
- Typography fixed (32px labels)
- Visual validation: < 2% diff from Figma

**Step 6: Commit summary**

If any final cleanup needed:

```bash
git add .
git commit -m "chore(catalog): final cleanup and documentation"
```

---

## Orchestration Notes

### Parallel Execution
- **Task 4** (Figma baseline) can run in parallel with **Tasks 1-3** (code changes)
- Launch 2 subagents: one for implementation, one for baseline preparation
- Sync point: Task 5 requires both to complete

### MCP Usage
- **Figma MCP**: Task 4 (get_screenshot for baseline)
- **Playwright MCP**: Task 6 (browser inspection, computed styles)
- **Sequential-Thinking MCP**: Task 6 (deep discrepancy analysis)

### Validation Strategy
1. **Type-check** after each code change (Tasks 1-3)
2. **Visual regression** once implementation complete (Task 5)
3. **Deep analysis** only if visual test fails (Task 6)
4. **Full suite** before completion (Task 7)

### Time Estimates
- Tasks 1-3: ~5-10 min (parallel implementation)
- Task 4: ~2-3 min (parallel baseline prep)
- Task 5: ~3-5 min (visual validation)
- Task 6: ~10-15 min (conditional, only if failure)
- Task 7: ~5 min (final verification)

**Total:** 15-25 min (without Task 6), 25-40 min (with Task 6)

---

## Success Criteria

- ✅ All 9 categories present with correct names
- ✅ Category labels: 32px font, #d3d3d3 color
- ✅ Grid gaps: 20px horizontal, 100px vertical (visual match)
- ✅ Section height: ~818px at 1440px viewport
- ✅ Visual regression test: < 2% diff
- ✅ TypeScript check passes
- ✅ Responsive behavior maintained

---

## References

- Design doc: `docs/plans/2026-03-15-catalog-section-design.md`
- Figma spec: `figma/specs/catalog-35-1617-EXACT.md`
- Component: `app/src/lib/components/Catalog.svelte`
- Story: `app/src/lib/components/Catalog.stories.svelte`

---

**Plan Status:** Ready for execution via superpowers:subagent-driven-development
