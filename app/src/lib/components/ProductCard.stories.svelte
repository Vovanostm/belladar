<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { Product } from '$lib/types/product';
	import ProductCard from './ProductCard.svelte';

	const placeholderSvg =
		'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="335" height="335"%3E%3Crect fill="%23e4e4e7" width="335" height="335"/%3E%3C/svg%3E';

	const defaultProduct: Product = {
		id: '101',
		name: 'Кресло фабрика Vittorio Grifoni',
		price: 40_000,
		image: placeholderSvg,
		categoryId: '11',
		active: true,
		slug: 'kreslo-fabrika-vittorio-grifoni',
		brand: 'Vittorio Grifoni'
	};

	const productWithArticle: Product = {
		...defaultProduct,
		id: '2061',
		name: 'Подсвечник Vittorio Grifoni',
		price: 20_000,
		image: placeholderSvg,
		slug: 'podsvechnik-vittorio-grifoni',
		article: 'арт.2061'
	};

	const { Story } = defineMeta({
		title: 'Molecules/ProductCard',
		component: ProductCard,
		tags: ['visual-test'],
		argTypes: {
			product: { control: 'object' }
		}
	});
</script>

<Story name="Default" args={{ product: defaultProduct }} />
<Story name="WithArticle" args={{ product: productWithArticle }} />
