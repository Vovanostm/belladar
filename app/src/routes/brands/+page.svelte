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

<Header theme="light" />

<main class="min-h-screen bg-white pt-[132px] lg:pt-[140px]" data-testid="brands-page">
	<div class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
		<h1
			class="text-slate-800 text-[clamp(40px,10vw,80px)] font-normal font-['Zen_Antique'] lg:font-['Onest'] lg:font-semibold leading-tight text-center mb-8"
		>
			Бренды
		</h1>

		<div class="flex flex-col lg:flex-row items-stretch lg:items-center gap-5 mb-12">
			<form onsubmit={handleSearchSubmit} class="flex items-center w-full lg:w-auto">
				<div class="px-6 py-4 bg-neutral-100 flex items-center gap-4 w-full lg:min-w-[320px]">
					<Search class="w-[14px] h-4 text-zinc-500 shrink-0" />
					<input
						type="search"
						bind:value={searchInput}
						placeholder="Поиск по бренду"
						class="bg-transparent border-none outline-none text-zinc-500 text-base font-['Inter'] w-full"
					/>
				</div>
			</form>

			<div class="flex flex-wrap gap-2">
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

		<div class="mb-20">
			{#each Object.entries(data.groupedBrands) as [letter, brands] (letter)}
				<div class="mb-12">
					<h3 class="text-orange-500 text-xl lg:text-2xl font-semibold mb-4">{letter}</h3>

					<div class="grid grid-cols-1 lg:grid-cols-4 gap-x-8 gap-y-4">
						{#each brands as brand (brand.id)}
							<a
								href="/brand/{brand.slug}"
								class="text-slate-800 text-sm lg:text-base hover:text-orange-500 transition-colors"
							>
								{brand.name}
							</a>
						{/each}
					</div>
				</div>
			{/each}
		</div>

		<div class="mb-20">
			<div class="mb-8">
				<h2
					class="text-slate-800 text-[clamp(40px,10vw,80px)] font-normal font-['Zen_Antique'] lg:font-['Onest'] lg:font-semibold leading-tight"
				>
					Блог
				</h2>
				<p
					class="text-neutral-300 text-base lg:text-[32px] font-normal font-['Inter'] leading-tight mt-2"
				>
					актуальные новости
				</p>
			</div>

			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
	</div>

	<Contacts />
</main>

<Footer />
