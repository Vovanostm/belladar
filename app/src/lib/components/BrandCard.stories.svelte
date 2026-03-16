<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import BrandCard from './BrandCard.svelte';

	const { Story } = defineMeta({
		title: 'Molecules/BrandCard',
		component: BrandCard,
		tags: ['visual-test'],
		argTypes: {
			slug: { control: 'text' },
			name: { control: 'text' },
			logo: { control: 'text' },
			productCount: { control: 'number' }
		}
	});
</script>

<Story name="Default" args={{ slug: 'belledar', name: 'Belledar', productCount: 12 }} />
<Story
	name="WithLogo"
	args={{
		slug: 'belledar',
		name: 'Belledar',
		logo: '/images/brands/belledar-logo.svg',
		productCount: 12
	}}
/>
<Story name="SingleProduct" args={{ slug: 'generic', name: 'Generic', productCount: 1 }} />
<Story
	name="NoProducts"
	args={{ slug: 'royal-furniture', name: 'Royal Furniture', productCount: 0 }}
/>
