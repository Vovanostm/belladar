# Registration Banner — Figma Node 1:935

**Figma URL**: https://www.figma.com/design/DJBC63r2JueF1NbN1TxFzK/Untitled?node-id=1-935  
**Node ID**: 1:935  
**Name**: header (registration banner)  
**Parent**: Hero Section  
**Status**: Spec complete — ready for implementation

---

## Node Hierarchy (get_metadata)

```
frame id="1:935" name="header" x="137" y="514" width="497" height="44"
├── text id="1:936" name="Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!" x="21" y="16" width="411" height="12"
└── frame id="1:937" name="Icons / Cancel" x="452" y="10" width="24" height="24"
```

---

## Position (Exact Pixel Coordinates)

| Element | X | Y | Width | Height | Notes |
|---------|---|---|-------|--------|-------|
| **Banner container** (1:935) | 137px | 514px | 497px | 44px | Absolute within hero/canvas |
| **Banner text** (1:936) | 21px | 16px | 411px | 12px | Relative to container (padding) |
| **Cancel icon** (1:937) | 452px | 10px | 24px | 24px | Relative to container (right-aligned) |

**Source**: Figma API `get_metadata` — positions relative to parent for children.

---

## Dimensions

| Element | Width | Height | Unit |
|---------|-------|--------|------|
| **Banner container** | 497 | 44 | px |
| **Banner text** | 411 | 12 | px |
| **Cancel icon** | 24 | 24 | px |

---

## Border Style

| Property | Value | CSS Equivalent |
|----------|-------|----------------|
| **Color** | rgba(255, 255, 255, 0.2) | `border-color: rgba(255, 255, 255, 0.2)` |
| **Width** | 1px | `border-width: 1px` or `border` |
| **Style** | solid | `border-style: solid` |
| **Radius** | 50px (pill) | `border-radius: 50px` or `rounded-[50px]` |
| **Opacity** | 100% | Border color includes opacity in rgba |

**Source**: `get_design_context` — `border border-[rgba(255,255,255,0.2)] border-solid rounded-[50px]`

---

## Background

| Property | Value | Notes |
|----------|-------|-------|
| **Background** | Transparent | No fill — banner is transparent with border only |

---

## Padding and Gap

| Property | Value | CSS | Notes |
|----------|-------|-----|-------|
| **Padding horizontal** | 21px | `padding-left: 21px; padding-right: 21px` | `px-[21px]` |
| **Padding vertical** | 1px | `padding-top: 1px; padding-bottom: 1px` | `py-px` |
| **Gap (between text and icon)** | 20px | `gap: 20px` | `gap-[20px]` |

**Source**: `get_design_context` — `px-[21px] py-px gap-[20px]`

---

## Typography (Banner Text — Node 1:936)

| Property | Value | CSS Equivalent |
|----------|-------|----------------|
| **Font family** | Inter Regular | `font-family: 'Inter', system-ui, sans-serif` |
| **Font size** | 12px | `font-size: 12px` or `text-sm` |
| **Font weight** | 400 (Regular) | `font-weight: 400` or `font-normal` |
| **Letter spacing** | -0.24px | `letter-spacing: -0.24px` or `tracking-[-0.24px]` |
| **Line height** | 1 (none) | `line-height: 1` or `leading-none` |
| **Font style** | Normal | `font-style: normal` or `not-italic` |
| **Whitespace** | nowrap | `white-space: nowrap` |
| **Text align** | Right | `text-align: right` |
| **Color** | White | `color: #ffffff` or `text-white` |

**Text content**: «Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!»

**Source**: `get_design_context` — `font-['Inter:Regular',sans-serif] font-normal leading-none not-italic text-[12px] text-white tracking-[-0.24px] whitespace-nowrap text-right`

---

## Cancel Icon Specifications (Node 1:937)

| Property | Value | Notes |
|----------|-------|-------|
| **Dimensions** | 24×24px | `w-6 h-6` or `size-[24px]` |
| **Position** | x=452, y=10 | Relative to banner container (right side) |
| **Fill** | White (var(--fill-0, white)) | Inherits from context; use `currentColor` for Svelte |
| **ViewBox** | 0 0 24 24 | Standard 24px icon |
| **Path** | X-shaped close icon | See SVG below |

### SVG Path (from downloaded asset)

```svg
<path d="M12 10.59L15.59 7L17 8.41L13.41 12L17 15.59L15.59 17L12 13.41L8.41 17L7 15.59L10.59 12L7 8.41L8.41 7L12 10.59Z" fill="currentColor"/>
```

---

## Asset URLs

| Asset | Node ID | Figma MCP URL | Local Path |
|-------|---------|---------------|------------|
| **Cancel icon** (imgIconsCancel) | 1:937 | `https://www.figma.com/api/mcp/asset/971d4017-efbb-4dd3-bfe3-92c78a10ded8` | `/images/icons/icon-cancel.svg` |

**Note**: Figma asset URLs are valid for 7 days. Local copy saved at `app/static/images/icons/icon-cancel.svg`.

---

## Interactive Behavior (Close Button)

| State | Behavior |
|-------|----------|
| **Default** | Icon visible, white fill |
| **Hover** | Optional: opacity 0.8 or cursor pointer |
| **Click** | Dismisses/hides the registration banner |
| **Keyboard** | Button should be focusable; Enter/Space activates |
| **Accessibility** | `aria-label="Закрыть баннер"` or `aria-label="Close banner"` |

**Implementation**: Use `$state` for visibility; `onclick` handler sets `visible = false` or emits `close` event to parent.

---

## Layout (Flexbox)

| Property | Value | CSS |
|----------|-------|-----|
| **Display** | flex | `flex` |
| **Align items** | center | `items-center` |
| **Justify** | center | `justify-center` |
| **Gap** | 20px | `gap-[20px]` |
| **Overflow** | clip | `overflow-clip` |
| **Content** | stretch | `content-stretch` |

---

## Svelte Implementation

### Option A: Inline SVG Icon Component

```svelte
<script lang="ts">
	interface Props {
		onClose?: () => void;
	}
	let { onClose }: Props = $props();

	let visible = $state(true);

	function handleClose() {
		visible = false;
		onClose?.();
	}
</script>

{#if visible}
	<div
		class="absolute left-[137px] top-[514px] w-[497px] h-11 flex items-center justify-center gap-5 overflow-clip rounded-[50px] border border-white/20 px-[21px] py-px"
		data-node-id="1:935"
		role="banner"
	>
		<p
			class="shrink-0 font-secondary text-sm font-normal leading-none text-white tracking-[-0.24px] whitespace-nowrap text-right"
			data-node-id="1:936"
		>
			Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!
		</p>
		<button
			type="button"
			class="shrink-0 size-6 flex items-center justify-center text-white hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-white/50 rounded"
			aria-label="Закрыть баннер"
			onclick={handleClose}
			data-node-id="1:937"
		>
			<svg class="size-full" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
				<path
					d="M12 10.59L15.59 7L17 8.41L13.41 12L17 15.59L15.59 17L12 13.41L8.41 17L7 15.59L10.59 12L7 8.41L8.41 7L12 10.59Z"
					fill="currentColor"
				/>
			</svg>
		</button>
	</div>
{/if}
```

### Option B: Reusable Cancel Icon + Image Asset

```svelte
<!-- CancelIcon.svelte - follows project icon pattern -->
<script lang="ts">
	let { class: className = '' } = $props();
</script>

<svg class={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
	<path
		d="M12 10.59L15.59 7L17 8.41L13.41 12L17 15.59L15.59 17L12 13.41L8.41 17L7 15.59L10.59 12L7 8.41L8.41 7L12 10.59Z"
		fill="currentColor"
	/>
</svg>
```

```svelte
<!-- RegistrationBanner.svelte -->
<script lang="ts">
	import CancelIcon from '$lib/components/icons/CancelIcon.svelte';

	interface Props {
		onClose?: () => void;
	}
	let { onClose }: Props = $props();

	let visible = $state(true);

	function handleClose() {
		visible = false;
		onClose?.();
	}
</script>

{#if visible}
	<div
		class="absolute left-[137px] top-[514px] w-[497px] h-11 flex items-center justify-center gap-5 overflow-clip rounded-[50px] border border-white/20 px-[21px] py-px"
		role="banner"
	>
		<p class="shrink-0 font-secondary text-sm font-normal leading-none text-white tracking-[-0.24px] whitespace-nowrap text-right">
			Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!
		</p>
		<button
			type="button"
			class="shrink-0 text-white hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-white/50 rounded"
			aria-label="Закрыть баннер"
			onclick={handleClose}
		>
			<CancelIcon class="size-6" />
		</button>
	</div>
{/if}
```

### Design Tokens Mapping

```css
--text-sm: 12px;                    /* Banner text */
--tracking-xs: -0.24px;             /* Banner text */
--font-family-secondary: 'Inter';   /* font-secondary */
--color-text-on-dark: #ffffff;      /* White text */
```

---

## Validation Checklist

- [x] Position: 137px, 514px (banner container)
- [x] Dimensions: 497×44px (banner), 411×12px (text), 24×24px (icon)
- [x] Border: 1px solid rgba(255,255,255,0.2), radius 50px
- [x] Background: Transparent
- [x] Padding: 21px horizontal, 1px vertical
- [x] Gap: 20px between text and icon
- [x] Typography: Inter Regular, 12px, tracking -0.24px, white
- [x] Icon: 24×24px, white fill, X close shape
- [x] Interactive: Close button dismisses banner
- [x] Accessibility: aria-label on close button
- [x] Asset: icon-cancel.svg saved to app/static/images/icons/

---

## Key Findings

1. **Pill-shaped banner**: `rounded-[50px]` creates full pill shape; border is semi-transparent white.
2. **Flex layout**: Text and icon centered with 20px gap; text can shrink, icon fixed 24×24.
3. **Icon as button**: Cancel icon should be wrapped in `<button>` for accessibility and keyboard support.
4. **State management**: Use `$state(true)` for visibility; parent can control via `onClose` callback.
5. **Responsive**: Fixed 497px width — consider fluid width for mobile (e.g. `w-full max-w-[497px]` with container padding).

---

**Specification Date**: 2026-03-12  
**Figma File**: DJBC63r2JueF1NbN1TxFzK  
**Cancel Icon Asset URL**: https://www.figma.com/api/mcp/asset/971d4017-efbb-4dd3-bfe3-92c78a10ded8  
**Local Icon Path**: `/images/icons/icon-cancel.svg` (app/static/images/icons/icon-cancel.svg)
