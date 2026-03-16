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
			'/images/products/chair-01.jpg',
			'/images/products/chair-01-alt1.jpg',
			'/images/products/chair-01-alt2.jpg'
		],
		productName: 'Современный деревянный стул "Скандинавия"'
	}}
/>

<Story
	name="SingleImage"
	args={{
		images: ['/images/products/chair-01.jpg'],
		productName: 'Стул с одним изображением'
	}}
/>
