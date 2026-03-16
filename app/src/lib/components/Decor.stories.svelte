<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Decor from './Decor.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/Decor',
		component: Decor,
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
