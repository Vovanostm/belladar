<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Portfolio from './Portfolio.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/Portfolio',
		component: Portfolio,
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
