<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import QuantitySelector from './QuantitySelector.svelte';

	const { Story } = defineMeta({
		component: QuantitySelector,
		title: 'Components/QuantitySelector',
		tags: ['visual-test']
	});
</script>

<Story name="Default" args={{ value: 1 }} />

<Story name="WithCustomRange" args={{ value: 5, min: 1, max: 10 }} />
