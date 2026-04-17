<script lang="ts">
	import BlogCard from '$lib/components/molecules/BlogCard.svelte';
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';

	// Blog articles data based on Figma node 1:946
	const articles = [
		{
			image: '/images/blog-rectangle-15.jpg',
			date: '01.01.2025',
			title: 'Тренды интерьерного дизайна 2025',
			href: '/news/trends-2025'
		},
		{
			image: '/images/blog-rectangle-16.jpg',
			date: '15.12.2024',
			title: 'Как выбрать идеальную мебель для гостиной',
			href: '/news/choosing-furniture'
		},
		{
			image: '/images/blog-rectangle-17.jpg',
			date: '10.12.2024',
			title: 'Декор в стиле минимализм: простота и элегантность',
			href: '/news/minimalist-decor'
		}
	];
</script>

<section
	class="w-full max-w-[var(--max-width-screen)] mx-auto px-5 py-[var(--section-padding-y-fluid)]"
	data-layer="Frame 1110"
	data-node-id="1:946"
	data-testid="blog"
>
	<!-- Section header: label + title row -->
	<div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8 mb-8">
		<!-- Label "актуальные новости" with Arrow (left-aligned) -->
		<div class="flex items-center gap-2.5" data-node-id="1:962">
			<p
				class="font-secondary font-normal text-mid-gray leading-none"
				style="font-size: var(--text-h2-fluid);"
				data-node-id="1:963"
			>
				актуальные новости
			</p>
			<div class="size-6 shrink-0" data-node-id="1:964">
				<ArrowUpRightDiagonal class="w-full h-full text-mid-gray" />
			</div>
		</div>

		<!-- Section Title "Блог" (right-aligned on desktop) -->
		<h2
			class="font-display text-primary-dark leading-none not-italic text-right md:text-right"
			style="font-size: var(--text-h1-fluid);"
			data-node-id="1:967"
		>
			Блог
		</h2>
	</div>

	<!-- Divider -->
	<div class="w-full border-t border-divider mb-8" data-node-id="1:968"></div>

	<!-- Blog Cards Container - Responsive grid -->
	<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" data-node-id="1:946-cards">
		{#each articles as article (article.href)}
			<a href={article.href} class="block group">
				<BlogCard
					imageUrl={article.image}
					imageAlt={article.title}
					date={article.date}
					title={article.title}
				/>
			</a>
		{/each}
	</div>
</section>
