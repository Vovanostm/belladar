<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ProductInfo from './ProductInfo.svelte';

	const { Story } = defineMeta({
		component: ProductInfo,
		title: 'Components/ProductInfo',
		tags: ['visual-test']
	});
</script>

<Story
	name="Default"
	args={{
		product: {
			id: '101',
			name: 'Современный деревянный стул "Скандинавия"',
			price: 15000,
			image: '/images/products/chair-01.jpg',
			categoryId: '11',
			active: true,
			slug: 'sovremennyj-derevyannyj-stul-skandinaviya',
			brand: 'IKEA',
			quantity: 5,
			article: 'арт.101'
		}
	}}
/>

<Story
	name="OutOfStock"
	args={{
		product: {
			id: '102',
			name: 'Металлический барный стул',
			price: 12000,
			image: '/images/products/chair-02.jpg',
			categoryId: '11',
			active: true,
			slug: 'metallicheskij-barnyj-stul',
			brand: 'Vittorio Grifoni',
			quantity: 0,
			article: 'арт.102'
		}
	}}
/>
