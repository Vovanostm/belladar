# Hero Subtitle — Figma Node 1:923

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-923  
**Node ID**: 1:923  
**Name**: "Студия мебели, декора и дизайна"  
**Parent**: Hero Section (Frame 1044, node 1:921)  
**Status**: ✅ Implemented in `Hero.svelte`

---

## Position (Exact Pixel Coordinates)

| Property | Value | Notes |
|----------|-------|-------|
| **X** | 137px | From left edge of hero container |
| **Y** | 580px | From top edge of hero container |
| **Width** | 635px | Fixed text block width |
| **Height** | 40px | Single-line height |

**Source**: Figma API `get_metadata` — `<text id="1:923" x="137" y="580" width="635" height="40" />`

---

## Dimensions

| Dimension | Value | Unit |
|-----------|-------|------|
| Width | 635 | px |
| Height | 40 | px |

---

## Typography

| Property | Value | CSS Equivalent |
|----------|-------|----------------|
| **Font family** | Inter Regular | `font-family: 'Inter', system-ui, sans-serif` |
| **Font size** | 40px | `font-size: 40px` |
| **Font weight** | 400 (Regular) | `font-weight: 400` or `font-normal` |
| **Letter spacing** | -1.2px | `letter-spacing: -1.2px` |
| **Line height** | 1 (none) | `line-height: 1` or `leading-none` |
| **Font style** | Normal | `font-style: normal` or `not-italic` |
| **Whitespace** | nowrap | `white-space: nowrap` |

**Source**: Figma `get_design_context` — `font-['Inter:Regular',sans-serif] font-normal leading-none not-italic text-[40px] tracking-[-1.2px] whitespace-nowrap`

---

## Color and Opacity

| Property | Value | Hex/RGBA |
|----------|-------|----------|
| **Text color** | White | `#ffffff` |
| **Opacity** | 100% | 1 |

**Usage**: Hero background has dark overlay; white text ensures contrast.

---

## Text Alignment

| Property | Value | CSS |
|----------|-------|-----|
| **Text align** | Right | `text-align: right` |
| **Text direction** | LTR | Default |

**Positioning**: Text is right-aligned within its 635px container. The container starts at X=137px, so text ends at X=772px (137 + 635).

---

## CSS Transform Analysis

**Alternative Figma auto-layout approach** (from hero-section-1-921-detailed.md):

```css
transform: translateX(-100%);
left: calc(50% + 52px);
```

**How it works**:
1. Hero center at 1440px viewport = 720px
2. `left: calc(50% + 52px)` = 720 + 52 = 772px (right edge of text)
3. `translateX(-100%)` shifts element left by its full width (635px)
4. Result: text starts at 772 - 635 = 137px ✅ (matches Figma X)

**Simplified positioning** (recommended for implementation):
- Use absolute positioning: `left: 137px; top: 580px)`
- No transform needed — direct positioning matches Figma coordinates exactly

---

## Special Positioning

| Property | Value | Notes |
|----------|-------|-------|
| **Position** | Absolute | Within hero container |
| **Z-index** | Above background | Below header overlay |
| **Transforms** | None required | Direct left/top positioning |
| **Responsive** | Desktop 1440px | Mobile breakpoint may need fluid values |

---

## Svelte Implementation

### Current (Hero.svelte lines 43–46)

```svelte
<!-- Subtitle - Figma: (137, 580), 635×40px, right-aligned -->
<p
	class="absolute left-[137px] top-[580px] w-[635px] h-10 font-secondary font-normal leading-none text-white text-right whitespace-nowrap"
	style="font-size: 40px; letter-spacing: -1.2px;"
>
	Студия мебели, декора и дизайна
</p>
```

### With Design Tokens (Optional)

```svelte
<p
	class="absolute left-[137px] top-[580px] w-[635px] h-10 font-secondary font-normal leading-none text-[color:var(--color-text-on-dark)] text-right whitespace-nowrap"
	style="font-size: 40px; letter-spacing: -1.2px;"
>
	Студия мебели, декора и дизайна
</p>
```

### Alternative: Transform-Based Positioning

```svelte
<p
	class="absolute top-[580px] w-[635px] h-10 font-secondary font-normal leading-none text-white text-right whitespace-nowrap"
	style="font-size: 40px; letter-spacing: -1.2px; left: calc(50% + 52px); transform: translateX(-100%);"
>
	Студия мебели, декора и дизайна
</p>
```

---

## Design Tokens Reference

| Token | Value | Usage |
|-------|-------|-------|
| `--font-family-secondary` | 'Inter', system-ui, sans-serif | `font-secondary` |
| `--color-text-on-dark` | #ffffff | White text on dark overlay |
| `--color-white` | #ffffff | Same as above |

---

## Validation Checklist

- [x] Position: 137px, 580px
- [x] Dimensions: 635×40px
- [x] Font: Inter Regular, 40px
- [x] Tracking: -1.2px
- [x] Color: White (#ffffff)
- [x] Alignment: Right
- [x] Line height: 1
- [x] Whitespace: nowrap

---

## Key Findings

1. **Positioning**: Exact pixel coordinates (137, 580) with fixed dimensions 635×40px. No transform or calc needed for implementation.
2. **Typography**: Inter Regular, 40px, tracking -1.2px — requires inline style for non-standard values (40px not in Tailwind scale, -1.2px custom tracking).
3. **Right alignment**: Text aligns right within its container; container position defines the left edge.
4. **Responsive**: Current implementation uses fixed 137px/580px. Consider fluid tokens for mobile (e.g. `clamp(20px, 8.1vw + 5px, 137px)` for left) if needed.
