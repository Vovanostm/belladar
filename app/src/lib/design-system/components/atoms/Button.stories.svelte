<script module>
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Button from './Button.svelte';
	import { fn } from 'storybook/test';

	const { Story } = defineMeta({
		title: 'Design System/Atoms/Button',
		component: Button,
		tags: ['autodocs'],
		argTypes: {
			size: {
				control: { type: 'select' },
				options: ['small', 'medium', 'large']
			}
		},
		args: {
			onclick: fn()
		}
	});
</script>

<Story name="Primary" args={{ primary: true, label: 'Button' }} />
<Story name="Secondary" args={{ primary: false, label: 'Button' }} />
<Story name="Large" args={{ primary: true, size: 'large', label: 'Button' }} />
<Story name="Small" args={{ primary: false, size: 'small', label: 'Button' }} />
