<script lang="ts">
	import type { Product } from '$lib/server/bitrix24/types';

	interface Props {
		product: Product;
	}

	let { product }: Props = $props();

	const formatPrice = (price: number): string => {
		return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
	};
</script>

<a href="/catalog/{product.id}" class="w-[335px] inline-flex flex-col gap-2.5 group">
	<div class="size-[335px] bg-zinc-100 rounded overflow-hidden">
		<img
			src={product.image}
			alt={product.name}
			class="w-full h-full object-cover group-hover:scale-105 transition-transform"
			loading="lazy"
			onerror={(e) => {
				(e.currentTarget as HTMLImageElement).src = '/images/placeholder.jpg';
			}}
		/>
	</div>
	<div class="flex flex-col gap-4">
		<div class="text-slate-800 text-base font-semibold font-['Inter'] leading-4">
			{formatPrice(product.price)}
		</div>
		<div class="text-slate-800 text-base font-normal font-['Inter'] leading-4">
			{product.name}
		</div>
		<div class="inline-flex gap-2.5">
			{#if product.brand}
				<span class="text-slate-800 text-xs font-normal font-['Inter'] leading-3">
					{product.brand}
				</span>
			{/if}
			{#if product.article}
				<span class="text-neutral-400 text-xs font-normal font-['Inter'] leading-3">
					{product.article}
				</span>
			{/if}
		</div>
	</div>
</a>
