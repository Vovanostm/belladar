# Hero Section Pixel-Perfect Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix Hero section to match Figma design with 100% fidelity using exact absolute coordinates.

**Architecture:** Update existing `Hero.svelte` component with exact Figma pixel values. Verify with Playwright MCP by comparing computed styles against Figma specs. Visual regression test to ensure < 2% diff.

**Tech Stack:** Svelte 5, Tailwind CSS, Playwright, Playwright MCP

---

## Task 1: Update Hero Component Positions

**Files:**
- Modify: `app/src/lib/components/Hero.svelte`

**Step 1: Update promo banner positioning**

Replace lines 48-62 with exact Figma coordinates:

```svelte
{#if promoVisible}
	<div
		class="absolute left-[137px] top-[514px] h-11 px-5 overflow-hidden rounded-[50px] inline-flex justify-center items-center gap-5 z-10"
		style="outline: 1px rgba(255, 255, 255, 0.20) solid; outline-offset: -1px;"
	>
		<span class="text-white text-[12px] font-[Inter] font-normal leading-none tracking-[-0.24px] text-right">{promoText}</span>
		<button
			type="button"
			onclick={dismissPromo}
			class="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer hover:opacity-80 transition-opacity shrink-0"
			aria-label="Закрыть"
		>
			<Close class="w-6 h-6 text-white" />
		</button>
	</div>
{/if}
```

**Step 2: Update subtitle positioning and typography**

Replace lines 65-70 with exact Figma values:

```svelte
<div class="absolute left-[137px] top-[580px] w-[635px] z-10">
	<p class="text-white text-[40px] font-[Inter] font-normal leading-none tracking-[-1.2px] text-right">
		{subtitle}
	</p>
</div>
```

**Step 3: Update CTA container positioning**

Replace lines 72-78 with exact gap value:

```svelte
<div
	class="absolute left-[138px] top-[642px] inline-flex justify-start items-center gap-[34px] z-10"
>
	<LinkWithArrow text="Перейти в каталог" href="/catalog" />
	<LinkWithArrow text="Заказать дизайн" href="/design-order" />
</div>
```

**Step 4: Verify TypeScript**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 5: Commit changes**

```bash
git add app/src/lib/components/Hero.svelte
git commit -m "fix(hero): apply exact Figma positioning and spacing

- Banner: left-[137px] top-[514px]
- Subtitle: left-[137px] top-[580px], w-[635px], tracking-[-1.2px]
- CTAs: left-[138px] top-[642px], gap-[34px]
- Banner text: tracking-[-0.24px]"
```

---

## Task 2: Verify LinkWithArrow Component Typography

**Files:**
- Read: `app/src/lib/components/LinkWithArrow.svelte`
- Modify if needed: `app/src/lib/components/LinkWithArrow.svelte`

**Step 1: Check current typography**

Read the component and verify font settings match Figma:
- Font: Onest Regular 400
- Size: 16.643px
- Line height: 1.1
- Tracking: -0.4993px

**Step 2: Update if different**

If typography doesn't match, update the component:

```svelte
<a 
	href={href}
	class="inline-flex items-center gap-[10px] text-white text-[16.643px] font-[Onest] font-normal leading-[1.1] tracking-[-0.4993px] hover:opacity-80 transition-opacity"
>
	<span>{text}</span>
	<ArrowIcon class="w-[13.315px] h-[13.315px]" />
</a>
```

**Step 3: Verify TypeScript**

Run: `cd app && pnpm run check`
Expected: No errors

**Step 4: Commit if changes made**

```bash
git add app/src/lib/components/LinkWithArrow.svelte
git commit -m "fix(link-with-arrow): apply exact Figma typography

- Font size: 16.643px
- Line height: 1.1
- Tracking: -0.4993px
- Gap: 10px between text and icon"
```

---

## Task 3: Start Dev Server and Verify with Playwright MCP

**Files:**
- None (verification only)

**Step 1: Start dev server**

Run: `cd app && pnpm run dev`
Expected: Server running at http://localhost:5674

Keep terminal open.

**Step 2: Open new terminal and list Playwright MCP tools**

Check available Playwright MCP tools:

Run: Look for tools in `/Users/vovanostm/.cursor/projects/Users-vovanostm-learn-sub-dev-belledar/mcps/user-playwright/tools/`

**Step 3: Navigate to homepage with Playwright MCP**

Use Playwright MCP to navigate and inspect:

Expected output: Page loaded successfully

**Step 4: Get Hero section computed styles**

Use Playwright MCP to get element at `[data-testid="hero"]` and inspect computed styles:
- Banner position
- Subtitle position
- CTA position
- Typography values

**Step 5: Compare with Figma specs**

Create comparison table:

| Property | Figma Spec | Computed | Match |
|----------|-----------|----------|-------|
| Banner left | 137px | ? | ? |
| Banner top | 514px | ? | ? |
| Subtitle left | 137px | ? | ? |
| Subtitle top | 580px | ? | ? |
| Subtitle tracking | -1.2px | ? | ? |
| CTA left | 138px | ? | ? |
| CTA top | 642px | ? | ? |

---

## Task 4: Visual Regression Test

**Files:**
- Run: `app/tests/figma-validation/sections/hero.spec.ts`

**Step 1: Capture fresh implementation screenshot**

Run: `cd app && UPDATE_SNAPSHOTS=1 pnpm run test:figma-validation -- hero.spec.ts`
Expected: New baseline captured

**Step 2: Run visual comparison**

Run: `cd app && pnpm run test:figma-validation -- hero.spec.ts`
Expected: Test passes or diff < 2%

**Step 3: If diff > 2%, analyze diff image**

Check: `app/tests/visual/diffs/figma-validation/desktop/hero-diff.png`

Identify mismatched regions:
- Position offsets?
- Font rendering differences?
- Image compression artifacts?

**Step 4: Document results**

Create verification report at `docs/hero-verification-2026-03-15.md`:

```markdown
# Hero Section Verification Report

**Date:** 2026-03-15
**Viewport:** 1440x900 desktop

## Playwright MCP Verification
[Paste computed styles comparison table]

## Visual Regression Results
- Diff percentage: X.XX%
- Status: PASS/FAIL
- Issues found: [list]

## Screenshots
- Implementation: [path]
- Figma baseline: [path]
- Diff: [path]

## Conclusion
[Summary of findings]
```

**Step 5: Commit verification report**

```bash
git add docs/hero-verification-2026-03-15.md
git commit -m "docs: add Hero section verification report"
```

---

## Task 5: Fix Any Remaining Issues

**Files:**
- Modify if needed: `app/src/lib/components/Hero.svelte`
- Modify if needed: `app/src/lib/components/LinkWithArrow.svelte`

**Step 1: Analyze verification report**

Read `docs/hero-verification-2026-03-15.md` and identify issues.

**Step 2: Apply fixes**

For each issue found:
- Update component with corrected values
- Run `pnpm run check`
- Commit fix

**Step 3: Re-run verification**

Repeat Task 3 and Task 4 until diff < 2% and all positions match.

**Step 4: Final commit**

```bash
git commit -m "fix(hero): final adjustments for pixel-perfect match

All positions verified with Playwright MCP.
Visual diff: X.XX% (< 2% threshold)."
```

---

## Success Criteria

- [ ] TypeScript check passes
- [ ] Dev server runs without errors
- [ ] Playwright MCP verification: all positions match Figma (±1px)
- [ ] Visual regression diff < 2%
- [ ] All typography values match Figma specs
- [ ] Verification report documented

## Testing Commands

```bash
# Type check
cd app && pnpm run check

# Dev server
cd app && pnpm run dev

# Visual regression
cd app && pnpm run test:figma-validation -- hero.spec.ts

# Update baselines
cd app && UPDATE_SNAPSHOTS=1 pnpm run test:figma-validation -- hero.spec.ts
```

## References

- Design doc: `docs/plans/2026-03-15-hero-section-design.md`
- Figma spec: `figma/specs/hero-1-921-EXACT-DEEP-SPEC.md`
- Component: `app/src/lib/components/Hero.svelte`
- Playwright MCP: `/Users/vovanostm/.cursor/projects/Users-vovanostm-learn-sub-dev-belledar/mcps/user-playwright/`
