<script lang="ts">
	import { page } from '$app/stores';
	import ArrowUpRight from '$lib/components/icons/ArrowUpRight.svelte';

	const decorCatalogHref = $derived($page?.data?.decorCatalogHref ?? '/catalog');

	/** Figma Frame 1098 - Novinky dekora section. Images extracted from index.html. */
	const products = [
		{
			id: 1,
			slug: 'kreslo-vittorio-grifoni-1',
			image: '/images/decor/decor-1.png',
			category: 'Кресла',
			article: 'арт.2061',
			name: 'Кресло фабрика Vittorio Grifoni',
			price: '40 000 ₽'
		},
		{
			id: 2,
			slug: 'kreslo-vittorio-grifoni-2',
			image: '/images/decor/decor-2.png',
			category: 'Кресла',
			article: 'арт.2061',
			name: 'Кресло фабрика Vittorio Grifoni',
			price: '40 000 ₽'
		},
		{
			id: 3,
			slug: 'kreslo-vittorio-grifoni-3',
			image: '/images/decor/decor-3.png',
			category: 'Кресла',
			article: 'арт.2061',
			name: 'Кресло фабрика Vittorio Grifoni',
			price: '40 000 ₽'
		},
		{
			id: 4,
			slug: 'kreslo-vittorio-grifoni-4',
			image: '/images/decor/decor-4.png',
			category: 'Кресла',
			article: 'арт.2061',
			name: 'Кресло фабрика Vittorio Grifoni',
			price: '40 000 ₽'
		}
	];
</script>

<section
	class="py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)] w-full max-w-[var(--max-width-screen)] mx-auto"
	data-testid="decor"
>
	<!-- Header: Figma Frame 1098 - Декор link + Новинки декора title -->
	<div class="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-4">
		<a
			href={decorCatalogHref}
			class="flex items-end gap-5 text-mid-gray text-footer-title-fluid font-normal leading-none tracking-4xl hover:text-primary transition-colors"
		>
			<span>Декор</span>
			<ArrowUpRight class="w-6 h-6 shrink-0" />
		</a>
		<h2 class="font-display text-primary-dark text-h1-fluid font-normal leading-none tracking-6xl">
			Новинки декора
		</h2>
	</div>

	<!-- Divider -->
	<div class="w-full h-px bg-divider mb-8 sm:mb-9"></div>

	<!-- Product cards: Frame 1098 — 4 columns, 335×527 cards, 20px gap, image 435px -->
	<div class="grid grid-cols-2 lg:grid-cols-4 gap-5">
		{#each products as product (product.id)}
			<a href="/products/{product.slug}" class="group min-w-0 block">
				<div class="flex flex-col gap-[11px]">
					<div
						class="bg-placeholder h-[435px] w-full overflow-hidden group-hover:bg-image-placeholder transition-colors"
					>
						<img
							src={product.image}
							alt={product.name}
							class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
							loading="lazy"
						/>
					</div>
					<div class="flex flex-col gap-[11px]">
						<p class="text-primary-dark text-base font-semibold leading-[1.1] tracking-xl">
							{product.price}
						</p>
						<p class="text-primary-dark text-base font-normal leading-[1.1] tracking-xl">
							{product.name}
						</p>
						<div class="flex items-center gap-2.5 text-category-label-fluid leading-[1.1]">
							<span class="text-primary-dark">{product.category}</span>
							<span class="text-label">{product.article}</span>
						</div>
					</div>
				</div>
			</a>
		{/each}
	</div>
</section>
