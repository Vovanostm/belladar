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

<Header theme="light" />

<main data-testid="brand-detail-page" class="min-h-screen">
	<div class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
		<div class="text-slate-800/50 text-sm lg:text-base mb-8">
			<a href="/brands" class="hover:text-slate-800">Бренды</a> / {data.brand.name}
		</div>

		<div class="mb-16">
			{#if data.brand.logo}
				<img
					src={data.brand.logo}
					alt={data.brand.name}
					class="w-[150px] lg:w-[200px] h-auto object-contain mb-6"
				/>
			{/if}
			<h1 class="text-orange-500 text-lg lg:text-xl font-normal font-['Zen_Antique'] leading-tight">
				{data.brand.name}
			</h1>
			<div class="w-24 h-0.5 bg-orange-500 mt-4"></div>

			{#if data.brand.description}
				<p
					class="text-slate-800 text-base lg:text-lg font-normal font-['Onest'] leading-relaxed mt-6 max-w-full lg:max-w-[600px]"
				>
					{data.brand.description}
				</p>
			{/if}
			{#if data.brand.foundedYear || data.brand.country}
				<div class="flex flex-wrap gap-4 lg:gap-6 mt-6 text-slate-800/60 text-sm">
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

		<div>
			<h2
				class="text-slate-800 text-xl lg:text-2xl font-normal font-['Zen_Antique'] leading-tight mb-8"
			>
				Товары бренда ({data.products.length})
			</h2>
			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
				{#each data.products as product (product.id)}
					<ProductCard {product} />
				{/each}
			</div>
		</div>
	</div>
</main>

<Footer />
