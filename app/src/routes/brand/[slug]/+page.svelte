<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.brand.name} - Belledar</title>
	<meta name="description" content={data.brand.description} />
</svelte:head>

<Header />

<main data-testid="brand-detail-page" class="w-[1440px] mx-auto relative min-h-screen">
	<div class="absolute left-[20px] top-[158px] text-slate-800/50 text-base">
		<a href="/brands" class="hover:text-slate-800">Бренды</a> / {data.brand.name}
	</div>

	<div class="absolute left-[20px] top-[200px]">
		{#if data.brand.logo}
			<img src={data.brand.logo} alt={data.brand.name} class="w-[200px] h-[120px] object-contain" />
		{/if}
		<h1 class="text-orange-500 text-xl font-normal font-['Zen_Antique'] leading-[24px] mt-6">
			{data.brand.name}
		</h1>
		<div class="w-24 h-0.5 bg-orange-500 mt-4"></div>

		{#if data.brand.description}
			<p class="text-slate-800 text-base font-normal font-['Onest'] leading-6 mt-4 max-w-[600px]">
				{data.brand.description}
			</p>
		{/if}
		{#if data.brand.foundedYear || data.brand.country}
			<div class="flex gap-6 mt-4 text-slate-800/60 text-sm">
				{#if data.brand.foundedYear}
					<div>
						<span class="font-semibold">Основан:</span>
						{data.brand.foundedYear}
					</div>
				{/if}
				{#if data.brand.country}
					<div>
						<span class="font-semibold">Страна:</span>
						{data.brand.country}
					</div>
				{/if}
			</div>
		{/if}
	</div>

	<div class="absolute left-[20px] top-[400px]">
		<h2 class="text-slate-800 text-2xl font-normal font-['Zen_Antique'] mb-6">
			Товары бренда ({data.products.length})
		</h2>
		<div class="grid grid-cols-4 gap-5 w-[1400px]">
			{#each data.products as product (product.id)}
				<ProductCard {product} />
			{/each}
		</div>
	</div>
</main>

<Footer />
