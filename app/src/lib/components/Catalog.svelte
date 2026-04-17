<script lang="ts">
	import ArrowUpRight from '$lib/components/icons/ArrowUpRight.svelte';

	/** Category tile item. */
	interface CategoryTile {
		name: string;
		slug: string;
		imageSrc: string;
	}

	interface Props {
		title?: string;
		subtitle?: string;
		categories: CategoryTile[];
	}

	let { title = 'Каталог', subtitle = 'категории', categories }: Props = $props();
</script>

<section
	class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px] py-5"
	data-testid="catalog"
>
	<!-- Header: Каталог (left) + категории (right) -->
	<div class="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-2 mb-8">
		<h2 class="text-[clamp(40px,10vw,80px)] font-display text-primary-dark leading-tight">
			{title}
		</h2>
		<p class="text-mid-gray text-base lg:text-[32px] font-secondary font-normal leading-tight">
			{subtitle}
		</p>
	</div>

	<!-- Divider -->
	<div class="w-full h-px bg-divider mb-8"></div>

	<!-- Category grid: 5 per row (desktop), last tile is orange CTA -->
	<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-5">
		{#each categories as category (category.slug)}
			<a href="/catalog/{category.slug}" class="flex flex-col gap-2 group">
				<div class="aspect-square bg-[#ececec] rounded overflow-hidden">
					<img
						src={category.imageSrc}
						alt={category.name}
						class="w-full h-full object-cover group-hover:scale-105 transition-transform"
						loading="lazy"
					/>
				</div>
				<span class="text-[#d3d3d3] text-base lg:text-[32px] font-secondary">{category.name}</span>
			</a>
		{/each}

		<!-- Orange CTA tile (10th position) - Figma #ff7e2a -->
		<a
			href="/catalog"
			class="aspect-square bg-[#ff7e2a] rounded flex flex-col items-center justify-center gap-2 hover:bg-[#ff7e2a]/90 transition-colors"
		>
			<span class="text-white text-xl font-secondary">Каталог</span>
			<ArrowUpRight class="w-6 h-6 text-white" />
		</a>
	</div>
</section>
