<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import NewsHero from '$lib/components/NewsHero.svelte';
	import NewsContent from '$lib/components/NewsContent.svelte';
	import BackButton from '$lib/components/BackButton.svelte';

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
		<BackButton />
	</main>
</div>
