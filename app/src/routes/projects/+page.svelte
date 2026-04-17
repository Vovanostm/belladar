<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Portfolio from '$lib/components/Portfolio.svelte';
</script>

<svelte:head>
	<title>Проекты — Belledar</title>
	<meta name="description" content="Портфолио студии Belledar — интерьеры, мебель и комплектация" />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header theme="light" />
	<main class="pt-[132px] lg:pt-[140px]">
		<Portfolio />
	</main>
	<Footer />
</div>
