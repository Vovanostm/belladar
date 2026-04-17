<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Catalog from './Catalog.svelte';

	const demoCategories = [
		{ name: 'Вазы', slug: 'vazy', imageSrc: '/images/catalog/product-1.png' },
		{ name: 'Диваны', slug: 'divany', imageSrc: '/images/catalog/product-5.png' },
		{ name: 'Кровати', slug: 'krovati', imageSrc: '/images/catalog/product-9.png' },
		{ name: 'Люстры', slug: 'lyustry', imageSrc: '/images/catalog/product-1.png' },
		{ name: 'Подушки', slug: 'podushki', imageSrc: '/images/catalog/product-3.png' },
		{ name: 'Пледы', slug: 'pledy', imageSrc: '/images/catalog/product-5.png' },
		{ name: 'Столы', slug: 'stoly', imageSrc: '/images/catalog/product-3.png' },
		{ name: 'Стулья', slug: 'stulya', imageSrc: '/images/catalog/product-9.png' },
		{ name: 'Торшеры', slug: 'torshery', imageSrc: '/images/catalog/product-1.png' }
	];

	const { Story } = defineMeta({
		title: 'Organisms/Catalog',
		component: Catalog,
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen',
			viewport: {
				defaultViewport: 'desktop1'
			}
		}
	});
</script>

<Story name="Default">
	<Catalog categories={demoCategories} />
</Story>
