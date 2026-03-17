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

<main class="min-h-screen bg-white" data-testid="catalog-page">
	<div class="w-full max-w-[1451px] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
		<!-- Title & Breadcrumb -->
		<div class="mb-8 text-center lg:text-left">
			<h1
				class="text-slate-800 text-[clamp(40px,10vw,80px)] font-normal font-['Zen_Antique'] leading-tight mb-4"
			>
				Каталог
			</h1>
			<div class="text-slate-800/50 text-sm lg:text-base font-normal font-['Inter']">
				{getCategoryBreadcrumb()}
			</div>
		</div>

		<!-- Category Carousel (horizontal scroll mobile, grid desktop) -->
		<div class="mb-8 overflow-x-auto lg:overflow-visible scrollbar-hide">
			<div class="flex lg:grid lg:grid-cols-5 gap-5 pb-4 lg:pb-0">
				{#each data.categories as category (category.id)}
					<div class="shrink-0 lg:shrink w-full lg:w-auto min-w-[150px] lg:min-w-0">
						<CategoryTile {category} active={category.id === data.activeFilters.category} />
					</div>
				{/each}
			</div>
		</div>

		<!-- Filters Bar -->
		<div class="mb-8">
			<CatalogFilters
				activeFilters={data.activeFilters}
				brands={data.brands}
				colors={data.colors}
				tagsList={data.tagsList}
			/>
		</div>

		<!-- Product Grid -->
		<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5" data-testid="product-grid">
			{#each data.products as product (product.id)}
				<ProductCard {product} />
			{/each}
		</div>

		<!-- Load More / Pagination -->
		{#if data.products.length >= 8}
			<div class="flex justify-center mt-12">
				<button
					class="px-8 py-4 bg-orange-500 text-white text-base font-normal hover:bg-orange-600 transition-colors"
				>
					Показать ещё
				</button>
			</div>
		{/if}
	</div>
</main>

<Footer />
