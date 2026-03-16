<script lang="ts">
	import type { Product } from '$lib/types/product';
	import { PRODUCT_IMAGE_PLACEHOLDER_SVG } from '$lib/utils/placeholders';

	interface Props {
		product: Product;
	}

	let { product }: Props = $props();

	const formatPrice = (price: number): string => {
		return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
	};
</script>

<a
	href="/product/{product.id}"
	class="w-full min-w-0 flex flex-col gap-2.5 group"
	data-testid="product-card"
>
	<div class="w-full aspect-square bg-zinc-100 rounded overflow-hidden">
		<img
			src={product.image}
			alt={product.name}
			class="w-full h-full object-cover group-hover:scale-105 transition-transform"
			loading="lazy"
			onerror={(e) => {
				const img = e.currentTarget as HTMLImageElement;
				if (!img.dataset.fallbackUsed) {
					img.dataset.fallbackUsed = '1';
					img.src = PRODUCT_IMAGE_PLACEHOLDER_SVG;
				}
			}}
		/>
	</div>
	<div class="flex flex-col gap-4">
		<div
			class="text-slate-800 text-[clamp(12px,3vw,24px)] font-semibold font-['Inter'] leading-4"
			data-testid="product-price"
		>
			{formatPrice(product.price)}
		</div>
		<div
			class="text-slate-800 text-[clamp(14px,2vw,16px)] font-normal font-['Inter'] leading-4 line-clamp-2"
		>
			{product.name}
		</div>
		<div class="inline-flex gap-2.5">
			{#if product.brand}
				<span class="text-slate-800 text-[10px] lg:text-xs font-normal font-['Inter'] leading-3">
					{product.brand}
				</span>
			{/if}
			{#if product.article}
				<span class="text-neutral-400 text-[10px] lg:text-xs font-normal font-['Inter'] leading-3">
					{product.article}
				</span>
			{/if}
		</div>
	</div>
</a>
