<script lang="ts">
	/**
	 * NewArrivalsSection — 3-column product grid (large ProductCards).
	 * Figma node: 1:717 (Frame 1099).
	 * Content passed via props from page.
	 */
	import Section from '$lib/components/layout/Section.svelte';
	import Container from '$lib/components/layout/Container.svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import LinkWithArrow from '$lib/components/ui/LinkWithArrow.svelte';
	import ProductCard from '$lib/components/blocks/ProductCard.svelte';
	import ResponsiveGrid from '$lib/components/molecules/ResponsiveGrid.svelte';

	export interface ProductItem {
		image: string;
		price: string;
		name: string;
		category?: string;
		meta?: string;
		href?: string;
	}

	interface Props {
		/** Section title. Default: "Новинки". */
		title?: string;
		/** Link label (e.g. "Мебель VITTORIO GRIFONI"). */
		linkLabel?: string;
		/** Link href. */
		linkHref?: string;
		/** Product cards (3 large variant). */
		products: ProductItem[];
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		title = 'Новинки',
		linkLabel = 'Мебель VITTORIO GRIFONI',
		linkHref = '/brands/vittorio-grifoni',
		products,
		class: className = ''
	}: Props = $props();
</script>

<Section class="new-arrivals-section {className}" data-testid="novinki">
	<Container>
		<div class="new-arrivals-section__header">
			{#if linkLabel}
				<LinkWithArrow href={linkHref} label={linkLabel} variant="brand" />
			{/if}
			<SectionHeader {title} showDivider={false} layout="row" align="right" />
		</div>
		<div class="new-arrivals-section__divider"></div>
		<ResponsiveGrid preset="decor-novinky" class="new-arrivals-section__grid">
			{#each products as product (product.name)}
				<a href={product.href ?? '#'} class="block">
					<ProductCard
						image={product.image}
						price={product.price}
						name={product.name}
						category={product.category}
						meta={product.meta}
						variant="large"
					/>
				</a>
			{/each}
		</ResponsiveGrid>
	</Container>
</Section>

<style>
	.new-arrivals-section {
		padding-top: var(--section-padding-y-fluid);
		padding-bottom: var(--section-padding-y-fluid);
	}

	.new-arrivals-section__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	@media (min-width: 768px) {
		.new-arrivals-section__header {
			flex-direction: row;
			justify-content: space-between;
			align-items: flex-start;
		}
	}

	.new-arrivals-section__divider {
		width: 100%;
		height: 1px;
		background-color: var(--color-divider);
		margin-top: var(--space-6);
		margin-bottom: var(--space-8);
	}

	.new-arrivals-section__grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--space-5);
	}

	@media (min-width: 1024px) {
		.new-arrivals-section__grid {
			grid-template-columns: repeat(3, 1fr);
		}
	}
</style>
