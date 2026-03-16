<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import type { Product } from '$lib/types/product';
	import { PRODUCT_IMAGE_PLACEHOLDER_SVG } from '$lib/utils/placeholders';
	import ProductCard from './ProductCard.svelte';

	const defaultProduct: Product = {
		id: '101',
		name: 'Кресло фабрика Vittorio Grifoni',
		price: 40_000,
		image: PRODUCT_IMAGE_PLACEHOLDER_SVG,
		categoryId: '11',
		active: true,
		slug: 'kreslo-fabrika-vittorio-grifoni',
		brand: 'Vittorio Grifoni'
	};

	const productWithArticle: Product = {
		...defaultProduct,
		id: '2061',
		name: 'Подсвечник Vittorio Grifoni',
		price: 20_000,
		image: PRODUCT_IMAGE_PLACEHOLDER_SVG,
		slug: 'podsvechnik-vittorio-grifoni',
		article: 'арт.2061'
	};

	const { Story } = defineMeta({
		title: 'Molecules/ProductCard',
		component: ProductCard,
		tags: ['visual-test'],
		argTypes: {
			product: { control: 'object' }
		}
	});
</script>

<Story name="Default" args={{ product: defaultProduct }} />
<Story name="WithArticle" args={{ product: productWithArticle }} />

<Story name="Responsive2ColGrid">
	<div class="p-5">
		<h2 class="mb-4 text-lg font-bold">2-Column Grid (Mobile 375px)</h2>
		<div class="grid grid-cols-2 gap-5 max-w-[375px]">
			<ProductCard product={defaultProduct} />
			<ProductCard product={defaultProduct} />
		</div>
	</div>
</Story>

<Story name="Responsive4ColGrid">
	<div class="p-5">
		<h2 class="mb-4 text-lg font-bold">4-Column Grid (Desktop 1400px)</h2>
		<div class="grid grid-cols-4 gap-5 max-w-[1400px]">
			<ProductCard product={defaultProduct} />
			<ProductCard product={defaultProduct} />
			<ProductCard product={defaultProduct} />
			<ProductCard product={defaultProduct} />
		</div>
	</div>
</Story>

<Story name="LongNameTest">
	<div class="p-5 max-w-[335px]">
		<h2 class="mb-4 text-lg font-bold">Long Name (line-clamp-2)</h2>
		<ProductCard
			product={{
				...defaultProduct,
				name: 'Кресло Belledar Classic с очень длинным названием для проверки переноса строк и усечения текста'
			}}
		/>
	</div>
</Story>
