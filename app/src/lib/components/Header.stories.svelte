<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Header from './Header.svelte';

	const { Story } = defineMeta({
		component: Header,
		title: 'Organisms/Header',
		tags: ['visual-test'],
		parameters: {
			layout: 'fullscreen'
		}
	});
</script>

<Story name="Default" />

<Story name="DarkTheme" args={{ theme: 'dark' }} />

<Story name="TransparentTheme" args={{ theme: 'transparent' }} />
