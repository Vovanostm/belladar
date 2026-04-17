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

	<main>
		<NewsHero imageUrl={data.post.heroImage} imageAlt={data.post.title} />
		<NewsContent title={data.post.title} date={data.post.publishedAt} content={data.post.content} />

		<div class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px]">
			<BackButton />
		</div>

		<section
			class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px] py-20 lg:py-[175px]"
			data-layer="popular-products"
			data-testid="popular-products"
		>
			<h2
				class="text-[clamp(32px,6vw,48px)] font-display font-normal text-primary-dark leading-tight mb-12 lg:mb-[86px]"
				data-layer="section-title"
			>
				Популярные товары
			</h2>

			<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5" data-layer="products-grid">
				{#each data.popularProducts as product (product.id)}
					<ProductCard {product} />
				{/each}
			</div>
		</section>
	</main>

	<Footer />
</div>
