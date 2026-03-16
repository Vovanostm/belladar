<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Catalog from './Catalog.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/Catalog',
		component: Catalog,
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
