<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ProductImage from './ProductImage.svelte';

	const { Story } = defineMeta({
		component: ProductImage,
		title: 'Components/ProductImage',
		tags: ['visual-test']
	});
</script>

<Story
	name="Default"
	args={{
		images: [
			'/images/catalog/product-1.png',
			'/images/catalog/product-3.png',
			'/images/catalog/product-5.png'
		],
		productName: 'Современный деревянный стул "Скандинавия"'
	}}
/>

<Story
	name="SingleImage"
	args={{
		images: ['/images/catalog/product-1.png'],
		productName: 'Стул с одним изображением'
	}}
/>
