# Hero Section - Pixel-Perfect Figma Implementation

**Date**: 2026-03-15
**Status**: Approved
**Approach**: Absolute positioning for desktop (1440px)

## Objective

Fix Hero section to match Figma design with 100% fidelity using exact absolute coordinates and spacing values.

## Current State

**Component**: `app/src/lib/components/Hero.svelte`
- ✅ Fonts loaded (Inter, Onest via Fontsource)
- ✅ Background image with overlay
- ✅ Promo banner with dismiss
- ✅ Subtitle text
- ✅ Two CTA buttons with icons
- ⚠️ Positions approximate, not exact

## Design System

### Exact Coordinates (from Figma 1:921)

| Element | X | Y | Width | Height | Notes |
|---------|---|---|-------|--------|-------|
| Container | 0 | 0 | 1440 | 805 | Full hero |
| Banner | 137 | 514 | 497 | 44 | Promo with close |
| Subtitle | 137 | 580 | 635 | 40 | Right-aligned |
| CTA Container | 138 | 642 | 347.629 | 18 | Two buttons |

### Typography

**Subtitle** (Node 1:923):
- Font: Inter Regular 400
- Size: 40px
- Line height: 1 (none)
- Tracking: -1.2px
- Align: right
- Color: white

**CTA Buttons** (Nodes 1:926, 1:931):
- Font: Onest Regular 400
- Size: 16.643px
- Line height: 1.1
- Tracking: -0.4993px
- Color: white

**Banner** (Node 1:936):
- Font: Inter Regular 400
- Size: 12px
- Line height: 1 (none)
- Tracking: -0.24px
- Align: right
- Color: white

### Spacing

- Banner → Subtitle: 22px vertical gap
- Subtitle → CTA: 22px vertical gap
- CTA button internal: 10px between text and icon
- Between CTA buttons: 34px horizontal gap

## Implementation Plan

### Phase 1: Update Hero Component CSS

Replace approximate positioning with exact Figma values:

1. **Banner positioning**:
   - `left-[137px] top-[514px]`
   - Height: `h-11` (44px)
   - Padding: `px-5` (20px horizontal)
   - Border radius: `rounded-[50px]`

2. **Subtitle positioning**:
   - `left-[137px] top-[580px]`
   - Width: `w-[635px]`
   - Typography: `text-[40px] font-[Inter] leading-none tracking-[-1.2px]`
   - Text align: `text-right`

3. **CTA container**:
   - `left-[138px] top-[642px]`
   - Gap: `gap-[34px]`

4. **CTA button styling**:
   - Typography: `text-[16.643px] font-[Onest] leading-[1.1] tracking-[-0.4993px]`
   - Internal gap: `gap-[10px]`

### Phase 2: Verification with Playwright MCP

Use Playwright MCP to verify implementation:

1. Start dev server (port 5674)
2. Navigate to homepage
3. Get Hero section element
4. Extract computed styles:
   - Position (left, top)
   - Dimensions (width, height)
   - Typography (font-size, font-family, letter-spacing)
5. Compare with Figma specs
6. Generate diff report

### Phase 3: Visual Regression Testing

1. Capture implementation screenshot at 1440px viewport
2. Compare with Figma baseline using pixelmatch
3. Verify diff < 2% threshold
4. Document any remaining discrepancies

## Success Criteria

- [ ] All positions match Figma exactly (±1px tolerance)
- [ ] Typography renders correctly (fonts, sizes, spacing)
- [ ] Spacing between elements: 22px (banner→subtitle→CTA)
- [ ] Button gap: 34px
- [ ] Visual diff with Figma < 2%
- [ ] Playwright MCP verification passes
- [ ] No TypeScript errors

## Technical Details

**Component structure**:
- Wrapped in `CanvasSection` (height: 805px)
- Absolute positioning for all content elements
- Background image with linear-gradient overlay
- Reactive state for banner dismissal

**Testing**:
- Visual regression: `pnpm run test:figma-validation`
- Component tests: `pnpm run test:components`
- TypeScript: `pnpm run check`

## Constraints

- Desktop-only (1440px) - responsive variants deferred
- Maintain SSR compatibility
- Keep existing props interface
- Preserve accessibility (ARIA labels, semantic HTML)

## Risks

**Low**: Fonts already loaded, structure exists, only CSS adjustments needed.

**Mitigation**: Use Playwright MCP for automated verification before manual review.
