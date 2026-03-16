<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Badge from './Badge.svelte';

	const { Story } = defineMeta({
		title: 'Atoms/Badge',
		component: Badge,
		tags: ['visual-test'],
		argTypes: {
			label: { control: 'text' }
		}
	});
</script>

<Story name="Default" args={{ label: 'Кресла' }} />
<Story name="LongText" args={{ label: 'Мебель для ванной' }} />
