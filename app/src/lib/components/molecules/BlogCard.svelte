<script lang="ts">
	/**
	 * BlogCard — complex molecule for blog post preview.
	 * Figma: 1-947-spec.json.
	 */
	interface Props {
		imageUrl: string;
		imageAlt: string;
		date: string;
		title: string;
	}

	let { imageUrl, imageAlt, date, title }: Props = $props();
</script>

<article
	data-testid="blog-card"
	class="flex flex-col items-start font-[Inter] w-full"
	aria-label={title}
>
	<div
		class="w-full overflow-hidden bg-[var(--color-image-placeholder)] mb-4 rounded-lg"
		style="aspect-ratio: 453 / 234;"
	>
		<img
			src={imageUrl}
			alt={imageAlt}
			loading="lazy"
			class="w-full h-full object-cover block transition-transform duration-300 group-hover:scale-105"
		/>
	</div>

	<div class="flex flex-col items-start justify-end gap-1 w-full min-h-[37px]">
		<p class="font-normal text-xs text-[#8a8a8a] leading-tight m-0 p-0">{date}</p>
		<h3
			class="font-normal text-base text-[#191e39] leading-tight m-0 p-0 group-hover:text-orange-500 transition-colors"
		>
			{title}
		</h3>
	</div>
</article>
