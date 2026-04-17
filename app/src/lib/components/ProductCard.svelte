<script lang="ts">
	import { base } from '$app/paths';
	import type { Product } from '$lib/types/product';
	import { PRODUCT_IMAGE_PLACEHOLDER_SVG } from '$lib/utils/placeholders';

	interface Props {
		product?: Product;
	}

	let { product }: Props = $props();

	const formatPrice = (price: number): string => {
		return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
	};
</script>

{#if product}
	<a
		href="{base}/product/{product.id}"
		class="w-full min-w-0 flex flex-col gap-2.5 group"
		data-testid="product-card"
	>
		<div
			class="w-full aspect-square bg-[var(--color-image-bg)] rounded-[var(--radius-md)] overflow-hidden"
		>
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
				class="text-[var(--color-primary)] text-[length:var(--text-product-price-fluid)] font-semibold font-[family-name:var(--font-family-secondary)] leading-[var(--leading-tight)] tracking-[var(--tracking-xs)]"
				data-testid="product-price"
			>
				{formatPrice(product.price)}
			</div>
			<div
				class="text-[var(--color-primary)] text-[length:var(--text-product-name-fluid)] font-normal font-[family-name:var(--font-family-secondary)] leading-[var(--leading-relaxed)] tracking-[var(--tracking-xs)] line-clamp-2"
			>
				{product.name}
			</div>
			<div class="inline-flex flex-wrap gap-2.5 gap-y-1">
				{#if product.brand}
					<span
						class="text-[var(--color-primary)] text-[length:var(--text-category-label-fluid)] font-normal font-[family-name:var(--font-family-secondary)] leading-[var(--leading-none)] tracking-[var(--tracking-2xs-label)]"
					>
						{product.brand}
					</span>
				{/if}
				{#if product.article}
					<span
						class="text-[var(--color-placeholder-text)] text-[length:var(--text-category-label-fluid)] font-normal font-[family-name:var(--font-family-secondary)] leading-[var(--leading-none)] tracking-[var(--tracking-2xs-label)]"
					>
						{product.article}
					</span>
				{/if}
			</div>
		</div>
	</a>
{/if}
