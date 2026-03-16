<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import CategoryTile from './CategoryTile.svelte';
	import type { Category } from '$lib/server/bitrix24/types';

	const { Story } = defineMeta({
		title: 'Molecules/CategoryTile',
		component: CategoryTile,
		tags: ['visual-test'],
		argTypes: {
			category: { control: 'object' },
			active: { control: 'boolean' }
		}
	});

	const sampleCategory: Category = {
		id: '1',
		name: 'Sample Category',
		parentId: null,
		slug: 'sample-category',
		active: true
	};
</script>

<Story
	name="Default"
	args={{
		category: sampleCategory,
		active: false
	}}
/>

<Story
	name="Active"
	args={{
		category: sampleCategory,
		active: true
	}}
/>
