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

<div class="flex flex-col gap-6">
	<div class="text-zinc-900/50 text-base">{product.brand || 'Belledar'}</div>

	<h1 class="text-zinc-900 text-5xl font-normal font-['Zen_Antique'] leading-[50px]">
		{product.name}
	</h1>

	<div class="flex items-center gap-4">
		<span class="text-zinc-900 text-base">{formatPrice(product.price)}</span>
		{#if product.quantity && product.quantity > 0}
			<span class="text-orange-500 text-base">(В наличии)</span>
		{/if}
	</div>

	<div class="flex items-center gap-5">
		<QuantitySelector bind:value={quantity} />
		<button class="px-8 py-4 bg-slate-800 text-white rounded-lg flex items-center gap-2">
			<ShoppingCart class="w-4 h-4" />
			В корзину
		</button>
		<button class="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
			<FavoriteBorder class="w-4 h-4 text-white" />
		</button>
	</div>
</div>
