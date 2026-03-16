<script lang="ts">
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Contacts from '$lib/components/Contacts.svelte';
	import BrandCard from '$lib/components/BrandCard.svelte';
	import Search from '$lib/components/icons/Search.svelte';

	let { data }: { data: PageData } = $props();
	let searchInput = $state(data.searchQuery ?? '');

	function handleSearchSubmit(e: SubmitEvent) {
		e.preventDefault();
		const q = searchInput.trim();
		goto(q ? `/brands?q=${encodeURIComponent(q)}` : '/brands', { replaceState: true });
	}
</script>

<svelte:head>
	<title>Бренды - Belledar</title>
	<meta name="description" content="Каталог брендов Belledar - мебель, декор, освещение" />
</svelte:head>

<Header />

<main
	class="w-[1440px] min-h-screen mx-auto relative bg-white overflow-hidden"
	data-testid="brands-page"
>
	<h1
		class="absolute left-[623px] top-[176px] text-slate-800 text-5xl font-normal font-['Zen_Antique'] leading-[50px]"
	>
		Бренды
	</h1>

	<form
		onsubmit={handleSearchSubmit}
		class="absolute left-[135px] top-[242px] inline-flex justify-start items-center gap-5"
	>
		<div class="px-6 py-4 bg-neutral-100 flex justify-start items-center gap-4 min-w-[320px]">
			<Search class="w-[14px] h-4 text-zinc-500 shrink-0" />
			<input
				type="search"
				bind:value={searchInput}
				placeholder="Поиск по бренду"
				class="bg-transparent border-none outline-none text-zinc-500 text-base font-normal font-['Inter'] leading-4 w-full placeholder:text-zinc-500"
				aria-label="Поиск по бренду"
			/>
		</div>
	</form>

	<div class="absolute left-[20px] top-[335px] w-[1400px] grid grid-cols-3 gap-x-[34px] gap-y-10">
		{#each data.brands as brand (brand.id)}
			<BrandCard
				slug={brand.slug}
				name={brand.name}
				logo={brand.logo}
				productCount={brand.productCount}
			/>
		{/each}
	</div>

	<div class="pt-[900px]">
		<Contacts />
	</div>
</main>

<Footer />
