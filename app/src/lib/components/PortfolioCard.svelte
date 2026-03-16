<script lang="ts">
	import LinkWithArrow from '$lib/components/LinkWithArrow.svelte';

	interface Props {
		title: string;
		description: string;
		imageSrc: string;
		link?: string;
	}

	let { title, description, imageSrc, link }: Props = $props();
</script>

<article
	class="inline-flex flex-col justify-start items-start gap-6 w-full max-w-[458px]"
	data-testid="portfolio-card"
>
	<img
		src={imageSrc}
		alt={title}
		class="w-full h-auto aspect-[690/400] object-cover bg-[var(--color-image-placeholder)]"
		loading="lazy"
		fetchpriority="low"
	/>
	<div class="flex flex-col justify-start items-start gap-6 self-stretch">
		<h3 class="text-primary-dark text-xl font-secondary font-normal leading-8">
			{title}
		</h3>
		<p
			class="text-primary-dark text-base font-secondary font-normal leading-[22.40px] self-stretch"
		>
			{description}
		</p>
		{#if link}
			<LinkWithArrow
				text="Посмотреть проект"
				href={link}
				class="!text-primary-dark hover:!text-accent"
			/>
		{/if}
	</div>
</article>
