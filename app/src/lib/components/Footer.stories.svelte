<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Footer from './Footer.svelte';

	const demoCategoryLinks = [
		{ name: 'Новинки', href: '/catalog/new' },
		{ name: 'Декор', href: '/catalog/decor' },
		{ name: 'Мебель', href: '/catalog/furniture' }
	];

	const { Story } = defineMeta({
		component: Footer,
		title: 'Organisms/Footer',
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen'
		}
	});
</script>

<Story name="Default">
	<Footer categoryLinks={demoCategoryLinks} />
</Story>
