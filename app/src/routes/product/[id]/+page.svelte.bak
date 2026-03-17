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
		'Ширина': '—',
		'Глубина': '—',
		'Высота': '—',
		'Материал': '—'
	};
</script>

<svelte:head>
	<title>{data.product.name} - Belledar</title>
	<meta name="description" content={data.product.description || data.product.name} />
</svelte:head>

<Header />

<main data-testid="product-detail-page" class="w-[1440px] mx-auto relative min-h-[2700px]">
	<div class="absolute left-[20px] top-[158px] text-slate-800/50 text-base">
		{data.breadcrumb}
	</div>

	<div class="absolute left-[20px] top-[200px]">
		<ProductImage images={data.product.images || [data.product.image]} productName={data.product.name} />
	</div>

	<div class="absolute left-[730px] top-[200px]">
		<ProductInfo product={data.product} />
	</div>

	<div class="absolute left-[730px] top-[425px]">
		<ProductTabs
			description={data.product.description}
			specs={data.product.specs || defaultSpecs}
			colors={data.product.colors}
			brand={data.product.brand}
			article={data.product.article}
			tags={data.product.tags}
		/>
	</div>

	{#if data.product.description}
		<div class="absolute left-[20px] top-[1369px] w-[1400px]">
			<p class="text-slate-800 text-base leading-6">
				{data.product.description}
			</p>
		</div>
	{/if}

	<div class="sticky top-0 bg-white z-10 border-b mt-[1272px]">
		<div class="w-[1440px] mx-auto px-[20px] py-4 flex gap-12">
			<button class="text-orange-500 underline">Описание</button>
			<button class="text-slate-800">Характеристики</button>
			<button class="text-slate-800">Отзывы</button>
		</div>
	</div>

	<div class="absolute left-[20px] top-[1664px]">
		<h2 class="text-slate-800 text-5xl font-normal font-['Zen_Antique'] mb-[86px]">
			Похожие товары
		</h2>
		<div class="flex gap-5">
			{#each data.relatedProducts as product (product.id)}
				<ProductCard {product} />
			{/each}
		</div>
	</div>
</main>

<Footer />
