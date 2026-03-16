<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import NewsHero from './NewsHero.svelte';

	const { Story } = defineMeta({
		title: 'Pages/News/NewsHero',
		component: NewsHero,
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen',
			viewport: {
				defaultViewport: 'desktop1'
			}
		}
	});
</script>

<Story
	name="Default"
	args={{
		imageUrl: '/images/blog-rectangle-15.jpg',
		imageAlt: 'Тренды интерьерного дизайна 2025'
	}}
/>

<Story
	name="AlternativeImage"
	args={{
		imageUrl: '/images/blog-rectangle-16.jpg',
		imageAlt: 'Как выбрать идеальную мебель'
	}}
/>
