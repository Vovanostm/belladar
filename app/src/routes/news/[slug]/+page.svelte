<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import NewsHero from '$lib/components/NewsHero.svelte';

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
		<h1>{data.post.title}</h1>
		<p>{data.post.publishedAt}</p>
		<div>{data.post.content}</div>
	</main>
</div>
