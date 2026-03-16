<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Preset name for common grid layouts. Use 'custom' with class prop for one-off layouts. */
	export type ResponsiveGridPreset =
		| 'products'
		| 'products-3'
		| 'decor-novinky'
		| 'content'
		| 'custom';

	interface Props {
		children?: Snippet;
		/** Preset configuration. Use 'custom' with class prop for custom layouts. */
		preset?: ResponsiveGridPreset;
		/** Full Tailwind class string when preset is 'custom'. */
		class?: string;
	}

	let { children, preset = 'custom', class: className = '' }: Props = $props();

	/** Full class strings for each preset. Tailwind JIT requires complete class names in source. */
	const PRESET_CLASSES: Record<Exclude<ResponsiveGridPreset, 'custom'>, string> = {
		products: 'grid grid-cols-2 lg:grid-cols-4 gap-5',
		'products-3': 'grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5',
		'decor-novinky': 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-[var(--decor-novinky-gap)]',
		content: 'grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-20'
	};

	const gridClass = $derived(
		preset === 'custom' ? className : `${PRESET_CLASSES[preset]} ${className}`.trim()
	);
</script>

<div class={gridClass} data-testid="responsive-grid">
	{#if children}
		{@render children()}
	{/if}
</div>
