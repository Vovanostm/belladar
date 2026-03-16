<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Hero from './Hero.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/Hero',
		component: Hero,
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen',
			viewport: {
				defaultViewport: 'desktop1'
			}
		}
	});
</script>

<Story name="Default" />

<Story
	name="CustomCategories"
	args={{
		categories: ['Мебель', 'Освещение', 'Текстиль', 'Декор', 'Аксессуары']
	}}
/>
