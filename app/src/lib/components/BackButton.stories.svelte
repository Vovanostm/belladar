<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import BackButton from './BackButton.svelte';

	const { Story } = defineMeta({
		title: 'Pages/News/BackButton',
		component: BackButton,
		tags: ['visual-test'],
		parameters: {
			layout: 'padded',
			viewport: {
				defaultViewport: 'desktop1'
			}
		}
	});
</script>

<Story name="Default" />

<Story
	name="CustomText"
	args={{
		text: 'Вернуться к списку статей',
		href: '/news'
	}}
/>
