<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { Product } from '$lib/types/product';
	import Page from './+page.svelte';

	const { Story } = defineMeta({
		title: 'Pages/News/FullPage',
		component: Page,
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen',
			viewport: {
				defaultViewport: 'desktop1'
			}
		}
	});

	const mockData = {
		categories: [],
		footerCategoryLinks: [{ name: 'Каталог', href: '/catalog' }],
		decorCatalogHref: '/catalog',
		post: {
			id: '1',
			slug: 'trends-2025',
			title: 'Название статьи, может быть длинным, но умещаться в эти колонки, видно на макете',
			excerpt: 'Узнаём, что вам нравится, как вы живёте и о чём мечтаете.',
			content: `Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.

Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.

Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.`,
			heroImage: '/images/blog-rectangle-15.jpg',
			publishedAt: '2025-01-01',
			author: 'Белледар',
			tags: ['дизайн', 'интерьер', 'тренды'],
			active: true
		},
		popularProducts: [
			{
				id: '1',
				name: 'Диван Chester',
				price: 125000,
				image: '/images/catalog/product-1.png',
				categoryId: '1',
				active: true,
				slug: 'divan-chester',
				brand: 'Belledar'
			},
			{
				id: '2',
				name: 'Кресло Barcelona',
				price: 85000,
				image: '/images/catalog/product-2.png',
				categoryId: '1',
				active: true,
				slug: 'kreslo-barcelona',
				brand: 'Belledar'
			},
			{
				id: '3',
				name: 'Стол Oak',
				price: 65000,
				image: '/images/catalog/product-3.png',
				categoryId: '1',
				active: true,
				slug: 'stol-oak',
				brand: 'Belledar'
			},
			{
				id: '4',
				name: 'Лампа Modern',
				price: 45000,
				image: '/images/catalog/product-4.png',
				categoryId: '1',
				active: true,
				slug: 'lampa-modern',
				brand: 'Belledar'
			}
		] satisfies Product[]
	};
</script>

<Story name="Default" args={{ data: mockData }} />
