<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { Product } from '$lib/types/product';
	import ProductCard from './ProductCard.svelte';

	const defaultProduct: Product = {
		id: '101',
		name: 'Кресло фабрика Vittorio Grifoni',
		price: 40_000,
		image: '/images/product-chair-vittorio.jpg',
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
		image: '/images/product-candle-deer.jpg',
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
