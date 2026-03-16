<script lang="ts">
	/**
	 * Hybrid layout wrapper: responsive container + fixed 1440px canvas.
	 * Preserves absolute positioning from Figma export while adding mobile responsiveness.
	 */
	interface Props {
		/** Canvas height in pixels (e.g. 805 for Hero). */
		height: number;
		/** Background color class (optional). */
		bgColor?: string;
		/** Content to render inside the canvas. */
		children: any;
	}

	let { height, bgColor = 'transparent', children }: Props = $props();
</script>

<!-- Responsive outer container -->
<div class="w-full {bgColor}">
	<!-- Centered container with max-width -->
	<div class="max-w-[1440px] mx-auto px-5 lg:px-0">
		<!-- Fixed canvas with absolute positioning context -->
		<div class="relative w-full" style="height: {height}px;">
			{@render children()}
		</div>
	</div>
</div>
