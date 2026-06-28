<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import CategoryTilesGrid from '$lib/components/CategoryTilesGrid.svelte';
	import CatalogFilters from '$lib/components/CatalogFilters.svelte';

	let { data }: { data: PageData } = $props();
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
		<div class="mb-6 lg:mb-10">
			<div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4 lg:gap-8">
				<div class="text-center lg:text-left">
					<h1
						class="text-[var(--color-primary-dark)] text-[length:var(--text-4xl)] font-normal font-[family-name:var(--font-family-display)] leading-[var(--leading-tight)] mb-3 lg:mb-4"
					>
						Каталог
					</h1>
					<div
						class="text-[var(--color-mid-gray)] text-[length:var(--text-sm)] lg:text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] leading-[var(--leading-relaxed)] tracking-[var(--tracking-xs)]"
					>
						Каталог / Мебель / Этажерки
					</div>
				</div>
				<!-- Categories label top right (Figma y:34) -->
				<span
					class="hidden lg:inline-block text-[length:var(--text-xl)] font-normal font-[family-name:var(--font-family-secondary)] text-[var(--color-mid-gray)] tracking-[-0.5px]"
				>
					категории
				</span>
			</div>
		</div>

		<!-- Divider -->
		<div class="border-t border-[var(--color-divider)] mb-8 lg:mb-10"></div>

		<!-- Category Tiles Grid (5x2 visual grid) -->
		<div class="mb-6 lg:mb-8">
			<CategoryTilesGrid
				categories={data.categories}
				activeCategoryId={data.activeFilters.category}
			/>
		</div>

		<!-- Middle "категории" label (Figma y:326) -->
		<span
			class="hidden lg:inline-block text-[32px] font-normal font-[family-name:var(--font-family-secondary)] text-[var(--color-mid-gray)] tracking-[-1.28px]"
		>
			категории
		</span>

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
