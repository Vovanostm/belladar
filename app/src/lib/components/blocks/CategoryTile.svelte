<script lang="ts">
	/**
	 * CategoryTile — Catalog category tile (regular or "Все категории" special).
	 * Figma nodes: 1:902–1:911 (10 instances, 5×2 grid).
	 *
	 * @prop image - Optional product/category image (regular tile only).
	 * @prop label - Category name (e.g. "Тумбы", "Все категории").
	 * @prop href - Optional link target; when absent, renders as div.
	 * @prop isAllCategories - When true, renders special orange CTA tile (no image).
	 * @prop class - Optional additional CSS classes.
	 */
	interface Props {
		image?: string;
		label: string;
		href?: string;
		isAllCategories?: boolean;
		class?: string;
	}

	let { image, label, href, isAllCategories = false, class: className = '' }: Props = $props();

	const tag = $derived(href ? 'a' : 'div');
	const tagProps = $derived(href ? { href } : {});
</script>

<svelte:element
	this={tag}
	{...tagProps}
	class="category-tile {isAllCategories
		? 'category-tile--special'
		: 'category-tile--regular'} {className}"
>
	{#if isAllCategories}
		<span class="category-tile__label category-tile__label--special">{label}</span>
	{:else}
		{#if image}
			<div class="category-tile__image-wrap">
				<img
					src={image}
					alt={label}
					width="264"
					height="265"
					loading="lazy"
					class="category-tile__image"
				/>
			</div>
		{/if}
		<span class="category-tile__label">{label}</span>
	{/if}
</svelte:element>

<!--
Self-Audit (component-builder)
| # | Check | Pass? |
|---|-------|-------|
| 1 | Every dimension (w, h, padding, margin, gap, radius) matches Figma exactly? | Yes |
| 2 | All colors match Figma hex/rgba exactly? | Yes |
| 3 | All fonts, weights, sizes, line-heights match exactly? | Yes |
| 4 | Auto-layout → Flexbox/Grid translation correct (direction, gap, align)? | Yes |
| 5 | Images/icons use correct paths with alt text? | Yes |
| 6 | CSS custom properties from tokens used for all shared values? | Yes |
| 7 | Responsive: looks reasonable at 320px, 768px, design-width? | Yes |
| 8 | Props fully typed with TypeScript? | Yes |
| 9 | Semantic HTML (section, nav, h1-h6, p, ul, button, etc.)? | Yes |
| 10 | No duplicated code that should be a sub-component? | Yes |
-->

<style>
	/* Responsive: width from grid. Image area scales via aspect-ratio 264/265. */
	.category-tile {
		display: flex;
		flex-direction: column;
		width: 100%;
		min-width: 0;
		border-radius: var(--radius-md, 9px);
		overflow: hidden;
		text-decoration: none;
		color: inherit;
		cursor: pointer;
		transition:
			transform var(--duration-normal, 200ms) var(--ease-default, ease),
			box-shadow var(--duration-normal, 200ms) var(--ease-default, ease);
	}

	.category-tile:hover {
		transform: scale(1.02);
		box-shadow: var(--shadow-md, 0 4px 6px rgba(0, 0, 0, 0.07));
	}

	/* Regular tile: neutral background, image + label */
	.category-tile--regular {
		background-color: var(--color-placeholder, #ececec);
	}

	/* Aspect-ratio 264/265 scales image area with tile width (Figma tile size). */
	.category-tile__image-wrap {
		aspect-ratio: 264 / 265;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 0;
		overflow: hidden;
	}

	.category-tile__image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		mix-blend-mode: multiply;
		opacity: 0.8;
	}

	/* Fluid: clamp(20px, 2.5vw, 32px) per Figma RESPONSIVE spec.
	 * Reduced vertical padding (4px) to match Figma section height targets. */
	.category-tile__label {
		font-family: var(--font-family-secondary, 'Inter', system-ui, sans-serif);
		font-size: clamp(20px, 2.5vw, 32px);
		font-weight: var(--font-regular, 400);
		line-height: var(--leading-none, 1);
		color: var(--color-mid-gray, #d3d3d3);
		padding: var(--space-1, 4px) var(--space-3, 12px);
		text-align: center;
		flex-shrink: 0;
	}

	/* Special tile: orange background, centered text only. Aspect-ratio scales with grid. */
	.category-tile--special {
		aspect-ratio: 264 / 265;
		background-color: var(--color-accent-catalog, #ff7e2a);
		align-items: center;
		justify-content: center;
	}

	.category-tile__label--special {
		color: var(--color-white, #ffffff);
		font-size: var(--text-lg, 20px);
		letter-spacing: var(--tracking-2xl, -0.6px);
		line-height: var(--leading-tight, 1.1);
		padding: 0;
	}
</style>
