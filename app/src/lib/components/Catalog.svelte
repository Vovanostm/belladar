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
		categories?: CategoryTile[];
	}

	const defaultCategories: CategoryTile[] = [
		{ name: 'Тумбы', slug: 'tumby', imageSrc: '/images/catalog/product-1.png' },
		{ name: 'Столы', slug: 'stoly', imageSrc: '/images/catalog/product-3.png' },
		{ name: 'Диваны', slug: 'divany', imageSrc: '/images/catalog/product-5.png' },
		{ name: 'Шкафы', slug: 'shkafy', imageSrc: '/images/catalog/product-1.png' },
		{ name: 'Стулья', slug: 'stulya', imageSrc: '/images/catalog/product-9.png' },
		{ name: 'Кресла', slug: 'kresla', imageSrc: '/images/catalog/product-9.png' },
		{ name: 'Кровати', slug: 'krovati', imageSrc: '/images/catalog/product-9.png' },
		{ name: 'Для ванной', slug: 'dlya-vannoy', imageSrc: '/images/catalog/product-3.png' },
		{ name: 'Прочее', slug: 'prochee', imageSrc: '/images/catalog/product-5.png' }
	];

	let { title = 'Каталог', subtitle = 'категории', categories = defaultCategories }: Props = $props();
</script>

<section
	class="w-full max-w-[1451px] mx-auto pl-[30px] pr-[30px] py-[var(--section-padding-y-fluid)]"
	data-testid="catalog"
>
	<!-- Header: Каталог (left) + категории (right) -->
	<div class="flex justify-between items-start mb-[62px]">
		<h2 class="text-[80px] font-display text-primary-dark leading-[80px]">
			{title}
		</h2>
		<p class="text-mid-gray text-[32px] font-secondary font-normal leading-8">
			{subtitle}
		</p>
	</div>

	<!-- Divider -->
	<div class="w-full h-px bg-divider mb-[62px]"></div>

	<!-- Category grid: 5 per row (desktop), last tile is orange CTA -->
	<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-[100px]">
		{#each categories as category}
			<a href="/catalog/{category.slug}" class="flex flex-col gap-4 group">
				<div class="aspect-square bg-gray-200 rounded overflow-hidden">
					<img
						src={category.imageSrc}
						alt={category.name}
						class="w-full h-full object-cover group-hover:scale-105 transition-transform"
						loading="lazy"
					/>
				</div>
				<span class="text-[#d3d3d3] text-[32px] font-secondary">{category.name}</span>
			</a>
		{/each}
		
		<!-- Orange CTA tile (10th position) -->
		<a
			href="/catalog"
			class="aspect-square bg-accent rounded flex flex-col items-center justify-center gap-2 hover:bg-accent/90 transition-colors"
		>
			<span class="text-white text-xl font-secondary">Каталог</span>
			<ArrowUpRight class="w-6 h-6 text-white" />
		</a>
	</div>
</section>
