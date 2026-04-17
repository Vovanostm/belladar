<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ProductImage from '$lib/components/ProductImage.svelte';
	import ProductInfo from '$lib/components/ProductInfo.svelte';
	import ProductTabs from '$lib/components/ProductTabs.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';

	let { data }: { data: PageData } = $props();

	const defaultSpecs = {
		Ширина: '—',
		Глубина: '—',
		Высота: '—',
		Материал: '—'
	};
</script>

<svelte:head>
	<title>{data.product.name} - Belledar</title>
	<meta name="description" content={data.product.description || data.product.name} />
</svelte:head>

<Header theme="light" />

<main data-testid="product-detail-page" class="min-h-screen bg-white pt-[132px] lg:pt-[140px]">
	<div class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
		<div class="text-slate-800/50 text-sm lg:text-base mb-8">{data.breadcrumb}</div>

		<div class="flex flex-col lg:flex-row gap-8 lg:gap-12 mb-12" data-testid="product-hero">
			<div class="w-full lg:w-[690px] lg:shrink-0">
				<ProductImage
					images={data.product.images || [data.product.image]}
					productName={data.product.name}
				/>
			</div>

			<div class="w-full flex flex-col gap-8">
				<ProductInfo product={data.product} />

				<ProductTabs
					description={data.product.description}
					specs={data.product.specs || defaultSpecs}
					colors={data.product.colors}
					brand={data.product.brand}
					article={data.product.article}
					tags={data.product.tags}
				/>
			</div>
		</div>

		<div class="mt-16 lg:mt-24">
			<h2
				class="text-slate-800 text-[clamp(32px,6vw,48px)] font-normal font-['Zen_Antique'] leading-tight mb-8 lg:mb-12"
			>
				Похожие товары
			</h2>
			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
				{#each data.relatedProducts as product (product.id)}
					<ProductCard {product} />
				{/each}
			</div>
		</div>
	</div>
</main>

<Footer />
