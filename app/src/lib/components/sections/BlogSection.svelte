<script lang="ts">
	/**
	 * BlogSection — 3-column blog cards.
	 * Figma node: 1:946 (Frame 1110).
	 * Content passed via props from page.
	 */
	import Section from '$lib/components/layout/Section.svelte';
	import Container from '$lib/components/layout/Container.svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import LinkWithArrow from '$lib/components/ui/LinkWithArrow.svelte';
	import BlogCard from '$lib/components/blocks/BlogCard.svelte';
	import ResponsiveGrid from '$lib/components/molecules/ResponsiveGrid.svelte';

	export interface BlogArticle {
		image: string;
		date: string;
		title: string;
		href?: string;
	}

	interface Props {
		/** Section title. Default: "Блог". */
		title?: string;
		/** Link label (e.g. "актуальные новости"). */
		linkLabel?: string;
		/** Link href. */
		linkHref?: string;
		/** Blog articles (3 cards). */
		articles: BlogArticle[];
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		title = 'Блог',
		linkLabel = 'актуальные новости',
		linkHref = '/blog',
		articles,
		class: className = ''
	}: Props = $props();
</script>

<Section class="blog-section {className}" data-testid="blog">
	<Container>
		<div class="blog-section__header">
			{#if linkLabel}
				<LinkWithArrow href={linkHref} label={linkLabel} variant="brand" />
			{/if}
			<SectionHeader {title} showDivider={false} layout="row" align="right" />
		</div>
		<div class="blog-section__divider"></div>
		<ResponsiveGrid preset="blog" class="blog-section__grid">
			{#each articles as article (article.title)}
				<BlogCard
					image={article.image}
					date={article.date}
					title={article.title}
					href={article.href}
				/>
			{/each}
		</ResponsiveGrid>
	</Container>
</Section>

<style>
	.blog-section {
		padding-top: var(--section-padding-y-fluid);
		padding-bottom: var(--section-padding-y-fluid);
	}

	.blog-section__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	@media (min-width: 768px) {
		.blog-section__header {
			flex-direction: row;
			justify-content: space-between;
			align-items: flex-start;
		}
	}

	.blog-section__divider {
		width: 100%;
		height: 1px;
		background-color: var(--color-divider);
		margin-top: var(--space-6);
		margin-bottom: var(--space-8);
	}

	.blog-section__grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-8);
	}

	@media (min-width: 768px) {
		.blog-section__grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (min-width: 1024px) {
		.blog-section__grid {
			grid-template-columns: repeat(3, 1fr);
			gap: 31px;
		}
	}
</style>
