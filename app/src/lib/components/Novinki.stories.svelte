<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Novinki from './Novinki.svelte';

	const { Story } = defineMeta({
		title: 'Organisms/Novinki',
		component: Novinki,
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
