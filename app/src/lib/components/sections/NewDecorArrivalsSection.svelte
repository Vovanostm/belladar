<script lang="ts">
	/**
	 * NewDecorArrivalsSection — 4-column product grid (small ProductCards).
	 * Figma node: 1:753 (Frame 1098).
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
		/** Section title. Default: "Новинки декора". */
		title?: string;
		/** Link label (e.g. "Декор"). */
		linkLabel?: string;
		/** Link href. */
		linkHref?: string;
		/** Product cards (4 small variant). */
		products: ProductItem[];
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		title = 'Новинки декора',
		linkLabel = 'Декор',
		linkHref = '/catalog/dekor',
		products,
		class: className = ''
	}: Props = $props();
</script>

<Section class="new-decor-section {className}" data-testid="new-decor" data-node-id="1:753">
	<Container>
		<div class="new-decor-section__header">
			<SectionHeader {title} showDivider={false} layout="row" align="left" />
			{#if linkLabel}
				<LinkWithArrow href={linkHref} label={linkLabel} variant="brand" />
			{/if}
		</div>
		<div class="new-decor-section__divider"></div>
		<ResponsiveGrid preset="custom" class="new-decor-section__grid">
			{#each products as product (product.name)}
				<a href={product.href ?? '#'} class="block">
					<ProductCard
						image={product.image}
						price={product.price}
						name={product.name}
						category={product.category}
						meta={product.meta}
						variant="small"
					/>
				</a>
			{/each}
		</ResponsiveGrid>
	</Container>
</Section>

<style>
	.new-decor-section {
		padding-top: var(--section-padding-y-fluid);
		padding-bottom: var(--section-padding-y-fluid);
	}

	.new-decor-section__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
	}

	@media (min-width: 768px) {
		.new-decor-section__header {
			flex-direction: row;
			justify-content: space-between;
			align-items: flex-start;
		}
	}

	.new-decor-section__divider {
		width: 100%;
		height: 1px;
		background-color: var(--color-divider);
		margin-top: var(--space-6);
		margin-bottom: var(--space-8);
	}

	.new-decor-section__grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--space-5);
	}

	@media (min-width: 1024px) {
		.new-decor-section__grid {
			grid-template-columns: repeat(4, 1fr);
		}
	}
</style>
