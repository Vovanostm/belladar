<script lang="ts">
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Contacts from '$lib/components/Contacts.svelte';
	import BlogCard from '$lib/components/molecules/BlogCard.svelte';
	import Search from '$lib/components/icons/Search.svelte';

	let { data }: { data: PageData } = $props();
	let searchInput = $state('');

	function handleSearchSubmit(e: SubmitEvent) {
		e.preventDefault();
		const q = searchInput.trim();
		goto(q ? `/brands?q=${encodeURIComponent(q)}` : '/brands', { replaceState: true });
	}

	const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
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
		class="absolute left-[623px] top-[176px] text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]"
	>
		Бренды
	</h1>

	<div class="absolute left-[135px] top-[242px] inline-flex items-center gap-5">
		<form onsubmit={handleSearchSubmit} class="flex items-center">
			<div class="px-6 py-4 bg-neutral-100 flex items-center gap-4 min-w-[320px]">
				<Search class="w-[14px] h-4 text-zinc-500 shrink-0" />
				<input
					type="search"
					bind:value={searchInput}
					placeholder="Поиск по бренду"
					class="bg-transparent border-none outline-none text-zinc-500 text-base font-['Inter'] w-full"
				/>
			</div>
		</form>

		<div class="flex gap-2">
			{#each alphabet as letter (letter)}
				<a
					href="/brands?letter={letter}"
					class="text-xs text-slate-800/50 hover:text-orange-500 transition-colors"
				>
					{letter}
				</a>
			{/each}
			<a href="/brands?letter=%23" class="text-xs text-slate-800/50 hover:text-orange-500">#</a>
			<a href="/brands?letter=RU" class="text-xs text-slate-800/50 hover:text-orange-500">RU</a>
		</div>
	</div>

	<div class="absolute left-[20px] top-[335px] w-[1400px]">
		{#each Object.entries(data.groupedBrands) as [letter, brands] (letter)}
			<div class="mb-12">
				<h3 class="text-orange-500 text-2xl font-semibold mb-4">{letter}</h3>

				<div class="grid grid-cols-4 gap-x-8 gap-y-4">
					{#each brands as brand (brand.id)}
						<a
							href="/brand/{brand.slug}"
							class="text-slate-800 text-base hover:text-orange-500 transition-colors"
						>
							{brand.name}
						</a>
					{/each}
				</div>
			</div>
		{/each}
	</div>

	<div class="absolute left-[20px] top-[1696px] w-[1400px]">
		<div class="mb-8">
			<h2 class="text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]">Блог</h2>
			<p class="text-neutral-300 text-3xl font-normal font-['Inter'] leading-8 mt-2">
				актуальные новости
			</p>
		</div>

		<div class="grid grid-cols-3 gap-5">
			{#each data.blogPosts as post (post.id)}
				<a href="/news/{post.slug}" class="block group">
					<BlogCard
						imageUrl={post.heroImage}
						imageAlt={post.title}
						date={post.publishedAt}
						title={post.title}
					/>
				</a>
			{/each}
		</div>
	</div>

	<div class="absolute left-0 top-[2400px] w-full">
		<Contacts />
	</div>
</main>

<Footer />
