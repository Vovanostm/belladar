<script lang="ts">
	import type { Product } from '$lib/types/product';
	import QuantitySelector from './QuantitySelector.svelte';
	import ShoppingCart from './icons/ShoppingCart.svelte';
	import FavoriteBorder from './icons/FavoriteBorder.svelte';

	interface Props {
		product: Product;
	}
	let { product }: Props = $props();
	let quantity = $state(1);

	function formatPrice(price: number): string {
		return `${price.toLocaleString('ru-RU')} ₽`;
	}
</script>

<div class="flex flex-col gap-6 w-full">
	<div class="text-zinc-900/50 text-sm lg:text-base">{product.brand || 'Belledar'}</div>

	<h1
		class="text-zinc-900 text-[clamp(32px,6vw,48px)] font-normal font-['Zen_Antique'] leading-tight"
	>
		{product.name}
	</h1>

	<div class="flex items-center gap-4">
		<span class="text-zinc-900 text-base lg:text-lg">{formatPrice(product.price)}</span>
		{#if product.quantity && product.quantity > 0}
			<span class="text-orange-500 text-base">(В наличии)</span>
		{/if}
	</div>

	<div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 lg:gap-5">
		<QuantitySelector bind:value={quantity} />
		<button
			class="px-6 lg:px-8 py-4 bg-slate-800 text-white rounded-lg flex items-center justify-center gap-2 text-sm lg:text-base"
		>
			<ShoppingCart class="w-4 h-4" />
			В корзину
		</button>
		<button class="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center shrink-0">
			<FavoriteBorder class="w-4 h-4 text-white" />
		</button>
	</div>
</div>
