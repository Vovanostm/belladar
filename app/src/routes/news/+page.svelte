<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SectionHero from '$lib/components/SectionHero.svelte';
	import BlogCard from '$lib/components/molecules/BlogCard.svelte';
	import Pagination from '$lib/components/molecules/Pagination.svelte';
	import Contacts from '$lib/components/Contacts.svelte';

	let { data }: { data: PageData } = $props();

	function formatDate(dateStr: string): string {
		const [year, month, day] = dateStr.split('-');
		return `${day}.${month}.${year}`;
	}
</script>

<svelte:head>
	<title>Новости — Белледар</title>
	<meta name="description" content="Блог студии мебели, декора и дизайна Белледар" />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header />

	<main class="min-h-screen" data-testid="news-page" data-layer="news-page">
		<SectionHero
			title="Новости"
			subtitle="блог"
			size="large"
			backgroundImage="/images/hero-background.jpg"
		/>

		<div class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 lg:px-[30px] py-10 lg:py-20">
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-layer="blog-grid">
				{#each data.posts as post (post.id)}
					<a href="/news/{post.slug}" class="block group">
						<BlogCard
							imageUrl={post.heroImage}
							imageAlt={post.title}
							date={formatDate(post.publishedAt)}
							title={post.title}
						/>
					</a>
				{/each}
			</div>

			{#if data.posts.length === 0}
				<p
					class="text-center text-[#1c1c1c]/70 text-base lg:text-lg max-w-xl mx-auto py-8"
					data-testid="news-empty-state"
					data-layer="news-empty"
				>
					{#if data.loadError}
						Не удалось загрузить новости. Попробуйте позже.
					{:else}
						Пока нет публикаций.
					{/if}
				</p>
			{/if}

			{#if data.totalPages > 1}
				<div class="flex justify-center mt-10">
					<Pagination baseUrl="/news" currentPage={data.page} totalPages={data.totalPages} />
				</div>
			{/if}
		</div>

		<Contacts />
	</main>

	<Footer />
</div>
