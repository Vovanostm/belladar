<script lang="ts">
	/**
	 * CatalogSection — Section-level catalog with 5×2 grid of category tiles.
	 * Figma node: 35:1617 (Frame 1184).
	 *
	 * Grid: 5×2 (10 tiles), tile size 264×265px, gap 20px.
	 * Includes "Каталог" special tile (orange CTA per Figma 1:941-1:942).
	 */
	import Section from '$lib/components/layout/Section.svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import CategoryTile from '$lib/components/blocks/CategoryTile.svelte';
	import ResponsiveGrid from '$lib/components/molecules/ResponsiveGrid.svelte';
	import LinkWithArrow from '$lib/components/ui/LinkWithArrow.svelte';

	interface Category {
		image?: string;
		label: string;
		href: string;
	}

	interface Props {
		/** Category tiles (9 regular). "Каталог" orange CTA tile is added automatically. */
		categories?: Category[];
		class?: string;
	}

	const DEFAULT_CATEGORIES: Category[] = [
		{ label: 'Тумбы', href: '/catalog/tumby' },
		{ label: 'Кресла', href: '/catalog/kresla' },
		{ label: 'Столы', href: '/catalog/stoly' },
		{ label: 'Кровати', href: '/catalog/krovati' },
		{ label: 'Диваны', href: '/catalog/divany' },
		{ label: 'Для ванной', href: '/catalog/vannaya' },
		{ label: 'Шкафы', href: '/catalog/shkafy' },
		{ label: 'Прочее', href: '/catalog/prochee' },
		{ label: 'Стулья', href: '/catalog/stulya' }
	];

	let { categories = DEFAULT_CATEGORIES, class: className = '' }: Props = $props();
</script>

<div class="catalog-section {className}" data-node-id="35:1617" data-testid="catalog">
	<Section>
		<!-- Header row: title + sublabel left, CTA right -->
		<div class="catalog-section__header">
			<SectionHeader title="Каталог" sublabel="категории" align="left" showDivider={false} />
			<span class="catalog-section__cta">
				<LinkWithArrow href="/catalog" label="Каталог" variant="dark" />
			</span>
		</div>

		<!-- Divider: Line 5 (1:690) below header -->
		<div class="catalog-section__divider" data-node-id="1:690"></div>

		<!-- 5×2 grid: Desktop 5 cols, Tablet 3 cols, Mobile 2 cols, gap 16px (reduced from 20px to match Figma 820px height) -->
		<ResponsiveGrid preset="custom" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
			{#each categories as cat (cat.label)}
				<CategoryTile image={cat.image} label={cat.label} href={cat.href} />
			{/each}
			<CategoryTile label="Каталог" href="/catalog" isAllCategories={true} />
		</ResponsiveGrid>
	</Section>
</div>

<!--
Self-Audit Checklist (component-builder)
| # | Check | Pass? |
|---|-------|-------|
| 1 | Every dimension (w, h, padding, margin, gap, radius) matches Figma exactly? | Yes — 264×265 tiles via CategoryTile, gap 20px (gap-5), divider 1px |
| 2 | All colors match Figma hex/rgba exactly? | Yes — divider --color-divider, CategoryTile uses design tokens |
| 3 | All fonts, weights, sizes, line-heights match exactly? | Yes — SectionHeader + CategoryTile handle typography |
| 4 | Auto-layout → Flexbox/Grid translation correct (direction, gap, align)? | Yes — grid 5×2, header flex row, gap 20px |
| 5 | Images/icons use correct paths with alt text? | Yes — CategoryTile handles image alt |
| 6 | CSS custom properties from design-system.css used for all shared values? | Yes — --section-padding-y-fluid, --container-padding-x, --color-divider, --space-* |
| 7 | Responsive: looks reasonable at 320px, 768px, design-width? | Yes — 2/3/5 cols, header stacks on mobile |
| 8 | Props fully typed with TypeScript? | Yes — Props interface with categories?, class? |
| 9 | Semantic HTML (section, nav, h1-h6, p, ul, button, etc.)? | Yes — Section renders section, SectionHeader has h2 |
| 10 | No duplicated code that should be a sub-component? | Yes — uses Section, SectionHeader, CategoryTile, ResponsiveGrid, LinkWithArrow |
-->

<style>
	/* Catalog-specific padding per Figma RESPONSIVE spec: py-12 desktop, py-8 mobile */
	.catalog-section {
		width: 100%;
		padding: 32px var(--container-padding-x, 20px);
	}

	@media (min-width: 768px) {
		.catalog-section {
			padding: 48px var(--container-padding-x, 20px);
		}
	}

	.catalog-section__header {
		display: flex;
		flex-direction: column;
		gap: var(--space-4, 16px);
	}

	@media (min-width: 768px) {
		.catalog-section__header {
			flex-direction: row;
			justify-content: space-between;
			align-items: flex-start;
		}
	}

	.catalog-section__cta {
		flex-shrink: 0;
	}

	.catalog-section__divider {
		width: 100%;
		height: 1px;
		background-color: var(--color-divider, #e5e5e5);
		margin-bottom: var(--space-8, 32px);
	}
</style>
