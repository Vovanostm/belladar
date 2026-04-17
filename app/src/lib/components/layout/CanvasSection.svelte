<script lang="ts">
	import type { Snippet } from 'svelte';

	/**
	 * Hybrid layout wrapper: responsive container + fixed 1440px canvas.
	 * Preserves absolute positioning from Figma export while adding mobile responsiveness.
	 */
	interface Props {
		/** Canvas height in pixels (e.g. 805 for Hero) or 'auto'. */
		height?: number | string;
		/** Background color class (optional). */
		bgColor?: string;
		/** Additional CSS classes for responsive height (e.g. "h-[var(--hero-height-mobile)] lg:h-[var(--hero-height)]"). */
		class?: string;
		/** Content to render inside the canvas. */
		children: Snippet;
	}

	let {
		height = 'auto',
		bgColor = 'transparent',
		class: className = '',
		children
	}: Props = $props();

	const heightStyle = $derived(typeof height === 'number' ? `height: ${height}px` : '');
</script>

<!-- Responsive outer container -->
<div class="w-full {bgColor}">
	<!-- Centered container with max-width -->
	<div class="max-w-[var(--max-width-screen)] mx-auto">
		<!-- Fixed canvas with absolute positioning context -->
		<div class="relative w-full {className}" style={heightStyle}>
			{@render children()}
		</div>
	</div>
</div>
