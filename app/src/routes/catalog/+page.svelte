<script lang="ts">
	import { resolve } from '$app/paths';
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
		return category ? `Каталог / ${category.name}` : 'Каталог';
	};
</script>

<Header />

<main class="min-h-screen bg-white" data-testid="catalog-page">
	<h1 class="text-4xl font-bold mb-8">Каталог</h1>

	<!-- Breadcrumb (will be positioned in Task 8) -->
	<nav class="mb-4">
		<a href={resolve('/')} class="text-sm text-neutral-400 hover:text-slate-800">Главная</a>
		<span class="text-sm text-neutral-400 mx-2">/</span>
		<span class="text-sm text-slate-800">{getCategoryBreadcrumb()}</span>
	</nav>

	<!-- Category carousel (will be positioned in Task 8) -->
	<div class="flex gap-2.5 overflow-x-auto mb-8">
		{#each data.categories as category (category.id)}
			<CategoryTile {category} active={data.activeFilters.category === category.id} />
		{/each}
	</div>

	<!-- Filter dropdowns -->
	<CatalogFilters
		activeFilters={data.activeFilters}
		brands={data.brands}
		colors={data.colors}
		tagsList={data.tagsList}
	/>

	<!-- Product grid (will be positioned in Task 8) -->
	<div class="grid grid-cols-3 gap-x-[70px] gap-y-10 mt-8">
		{#each data.products as product (product.id)}
			<ProductCard {product} />
		{/each}
	</div>
</main>

<Footer />
