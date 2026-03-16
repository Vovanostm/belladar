<script lang="ts">
	interface Props {
		imageUrl: string;
		imageAlt: string;
	}

	let { imageUrl, imageAlt }: Props = $props();
</script>

<section
	class="w-[1440px] h-[400px] relative overflow-hidden"
	data-layer="hero-image"
	data-testid="news-hero"
>
	<img
		src={imageUrl}
		alt={imageAlt}
		class="w-full h-full object-cover"
		loading="eager"
	/>
</section>
