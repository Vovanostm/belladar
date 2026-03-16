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

	<main
		class="relative w-[1440px] min-h-screen mx-auto overflow-hidden mt-[132px]"
		data-testid="news-page"
		data-layer="news-page"
	>
		<SectionHero
			title="Новости"
			subtitle="блог"
			size="large"
			backgroundImage="/images/hero-background.jpg"
		/>

		<div
			class="absolute left-[20px] top-[516px] right-[20px] grid grid-cols-3 gap-5"
			data-layer="blog-grid"
		>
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

		{#if data.totalPages > 1}
			<div
				class="absolute left-[20px] right-[20px] flex justify-center"
				style="top: {516 + Math.ceil(data.posts.length / 3) * 320 + 40}px"
			>
				<Pagination baseUrl="/news" currentPage={data.page} totalPages={data.totalPages} />
			</div>
		{/if}

		<div
			class="absolute left-0 right-0 w-full"
			style="top: {516 +
				Math.ceil(data.posts.length / 3) * 320 +
				(data.totalPages > 1 ? 120 : 80)}px"
		>
			<Contacts />
		</div>

		<div
			class="absolute left-0 right-0 w-full"
			style="top: {516 +
				Math.ceil(data.posts.length / 3) * 320 +
				(data.totalPages > 1 ? 120 : 80) +
				600}px"
		>
			<Footer />
		</div>
	</main>
</div>
