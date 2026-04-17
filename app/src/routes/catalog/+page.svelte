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

<Header theme="light" />

<main class="min-h-screen bg-white" data-testid="catalog-page">
	<div
		class="w-full max-w-[var(--max-width-screen)] mx-auto px-[var(--container-padding-x)] lg:px-[30px] py-[var(--section-padding-y-fluid)]"
	>
		<!-- Title & Breadcrumb -->
		<div class="mb-10 lg:mb-16 text-center lg:text-left">
			<h1
				class="text-[var(--color-primary-dark)] text-[length:var(--text-h1-fluid)] font-normal font-[family-name:var(--font-family-display)] leading-[var(--leading-tight)] mb-3 lg:mb-4"
			>
				Каталог
			</h1>
			<div
				class="text-[var(--color-mid-gray)] text-[length:var(--text-sm)] lg:text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] leading-[var(--leading-relaxed)] tracking-[var(--tracking-xs)]"
			>
				{getCategoryBreadcrumb()}
			</div>
		</div>

		<!-- Divider -->
		<div class="border-t border-[var(--color-divider)] mb-8 lg:mb-10"></div>

		<!-- Category Carousel (horizontal scroll mobile, grid desktop) -->
		<div
			class="mb-6 lg:mb-8 overflow-x-auto lg:overflow-visible scrollbar-hide -mx-[var(--container-padding-x)] px-[var(--container-padding-x)] lg:mx-0 lg:px-0"
		>
			<div
				class="flex lg:grid lg:grid-cols-5 gap-[var(--space-filter-gap)] lg:gap-5 pb-2 lg:pb-0 snap-x snap-mandatory lg:snap-none"
			>
				{#each data.categories as category (category.id)}
					<div
						class="shrink-0 lg:shrink w-[min(264px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-auto min-w-0 snap-start"
					>
						<CategoryTile {category} active={category.id === data.activeFilters.category} />
					</div>
				{/each}
			</div>
		</div>

		<!-- Categories Label (after tiles, before filters per Figma y:326) -->
		<div class="mb-4 lg:mb-6 mt-2">
			<span
				class="text-[length:var(--text-lg)] lg:text-[length:var(--text-xl)] font-normal font-[family-name:var(--font-family-secondary)] text-[var(--color-mid-gray)] tracking-tight lg:tracking-[-0.5px]"
			>
				категории
			</span>
		</div>

		<!-- Filters Bar -->
		<div class="mb-6 lg:mb-8">
			<CatalogFilters
				activeFilters={data.activeFilters}
				brands={data.brands}
				colors={data.colors}
				tagsList={data.tagsList}
				categories={data.categories}
			/>
		</div>

		<!-- Product Grid -->
		<div class="grid grid-cols-2 lg:grid-cols-4 gap-5" data-testid="product-grid">
			{#each data.products as product (product.id)}
				<ProductCard {product} />
			{/each}
		</div>

		<!-- Load More / Pagination -->
		{#if data.products.length >= 8}
			<div class="flex justify-center mt-10 lg:mt-12">
				<button
					type="button"
					class="px-8 py-4 rounded-[var(--radius-md)] bg-[var(--color-accent-catalog)] text-[var(--color-text-on-dark)] text-[length:var(--text-md)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-base)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-default)] hover:bg-[var(--color-accent-hover)] active:opacity-90"
				>
					Показать ещё
				</button>
			</div>
		{/if}
	</div>
</main>

<Footer />
