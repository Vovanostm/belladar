<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import CategoryTile from '$lib/components/CategoryTile.svelte';
	import CatalogFilters from '$lib/components/CatalogFilters.svelte';

	let { data }: { data: PageData } = $props();

	const getCategoryBreadcrumb = (): string => {
		if (!data.activeFilters.category) return 'Каталог';
		const category = data.categories.find((c) => c.id === data.activeFilters.category);
		if (!category) return 'Каталог';

		const parent = category.parentId
			? data.categories.find((c) => c.id === category.parentId)
			: null;

		if (parent) {
			return `Каталог / ${parent.name} / ${category.name}`;
		}
		return `Каталог / ${category.name}`;
	};
</script>

<svelte:head>
	<title>Каталог - Belledar</title>
	<meta name="description" content="Каталог товаров Belledar - мебель, декор, освещение" />
</svelte:head>

<Header />

<main
	class="w-[1440px] h-[1941px] mx-auto relative bg-white overflow-hidden"
	data-testid="catalog-page"
>
	<!-- Title (centered at 624px) -->
	<h1
		class="absolute left-[624px] top-[176px] text-slate-800 text-5xl font-normal font-['Zen_Antique'] leading-[50px]"
	>
		Каталог
	</h1>

	<!-- Breadcrumb -->
	<div
		class="absolute left-[20px] top-[238px] text-slate-800/50 text-base font-normal font-['Inter'] leading-4"
	>
		{getCategoryBreadcrumb()}
	</div>

	<!-- Category Carousel (scrollable) -->
	<div class="absolute left-0 top-[281px] w-full overflow-x-auto scrollbar-hide">
		<div class="inline-flex gap-5 px-[20px]">
			{#each data.categories as category (category.id)}
				<CategoryTile {category} active={category.id === data.activeFilters.category} />
			{/each}
		</div>
	</div>

	<!-- Filters Bar -->
	<div class="absolute left-[20px] top-[419px]">
		<CatalogFilters
			activeFilters={data.activeFilters}
			brands={data.brands}
			colors={data.colors}
			tagsList={data.tagsList}
		/>
	</div>

	<!-- Product Grid Row 1 -->
	<div class="absolute left-[20px] top-[501px] inline-flex gap-5">
		{#each data.products.slice(0, 4) as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>

	<!-- Product Grid Row 2 -->
	<div class="absolute left-[20px] top-[970px] inline-flex gap-5">
		{#each data.products.slice(4, 8) as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>
</main>

<Footer />
