<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import NewsHero from '$lib/components/NewsHero.svelte';
	import NewsContent from '$lib/components/NewsContent.svelte';
	import BackButton from '$lib/components/BackButton.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.post.title} — Белледар</title>
	<meta name="description" content={data.post.excerpt} />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header />
	
	<main class="mt-[132px]">
		<NewsHero imageUrl={data.post.heroImage} imageAlt={data.post.title} />
		<NewsContent title={data.post.title} date={data.post.publishedAt} content={data.post.content} />
		<BackButton />

		<section
			class="relative"
			style="margin-left: 20px; margin-top: 176px; margin-bottom: 175px;"
			data-layer="popular-products"
			data-testid="popular-products"
		>
			<h2
				class="mb-[86px]"
				style="font-size: 48px; font-family: 'Zen Antique'; font-weight: 400; color: #1c1c1c; line-height: 50px;"
				data-layer="section-title"
			>
				Популярные товары
			</h2>

			<div class="flex gap-5" data-layer="products-grid">
				{#each data.popularProducts as product}
					<div class="w-[335px]">
						<ProductCard {product} />
					</div>
				{/each}
			</div>
		</section>
	</main>

	<Footer />
</div>
