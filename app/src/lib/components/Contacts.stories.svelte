<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Contacts from './Contacts.svelte';

	const { Story } = defineMeta({
		component: Contacts,
		title: 'Organisms/Contacts',
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen'
		}
	});
</script>

<Story name="Default">
	<Contacts />
</Story>
