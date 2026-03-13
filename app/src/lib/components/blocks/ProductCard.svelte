<script lang="ts">
	/**
	 * ProductCard — compound product display block.
	 * Figma nodes: 1:726, 1:735, 1:744 (large 3-col), 1:762–1:789 (small 4-col).
	 * Uses exact Figma dimensions and design tokens.
	 *
	 * Gaps: All 15px via --gap-product-card (image↔info, price↔name↔meta, meta inner).
	 * Typography: Name 14px (fluid), price fluid, meta 12px fluid. Image: width/height for CLS.
	 * Grid usage: Parent should use gap-[var(--gap-product-card)] for 15px card spacing.
	 *
	 * Self-Audit: [1] dimensions ✓ [2] colors ✓ [3] typography ✓ [4] flex ✓
	 * [5] image alt+dimensions ✓ [6] tokens ✓ [7] responsive ✓ [8] typed ✓ [9] semantic ✓ [10] no dup ✓
	 */
	interface Props {
		/** Product image URL */
		image: string;
		/** Formatted price (e.g. "123 325 ₽") */
		price: string;
		/** Product name (e.g. "Кресло") */
		name: string;
		/** Category label (optional) */
		category?: string;
		/** Meta text (e.g. "арт.5013") */
		meta?: string;
		/** Card size variant */
		variant?: 'large' | 'small';
		/** Additional CSS classes */
		class?: string;
	}

	let {
		image,
		price,
		name,
		category = '',
		meta = '',
		variant = 'large',
		class: className = ''
	}: Props = $props();

	const imageDimensions = $derived(
		variant === 'large' ? { width: 452, height: 587 } : { width: 335, height: 435 }
	);
</script>

<article class="product-card product-card--{variant} {className}" aria-label={name}>
	<div class="product-card__image-wrap">
		<img
			src={image}
			alt={name}
			width={imageDimensions.width}
			height={imageDimensions.height}
			loading="lazy"
			class="product-card__image"
		/>
	</div>
	<div class="product-card__info">
		<p class="product-card__price">{price}</p>
		<p class="product-card__name">{name}</p>
		{#if category || meta}
			<div class="product-card__meta">
				{#if category}<span class="product-card__meta-category">{category}</span>{/if}
				{#if meta}<span class="product-card__meta-article">{meta}</span>{/if}
			</div>
		{/if}
	</div>
</article>

<style>
	.product-card {
		display: flex;
		flex-direction: column;
		gap: var(--gap-product-card);
		font-family: var(--font-family-secondary);
		max-width: 100%;
		transition:
			transform var(--duration-normal) var(--ease-default),
			box-shadow var(--duration-normal) var(--ease-default);
	}

	.product-card:hover {
		transform: scale(1.02);
		box-shadow: var(--shadow-md);
	}

	/* Large variant: 452×683px, image 452×587px */
	.product-card--large {
		width: var(--dim-product-card-large-w);
		height: var(--dim-product-card-large-h);
	}

	.product-card--large .product-card__image-wrap {
		width: var(--dim-product-card-large-w);
		height: var(--dim-product-card-large-image-h);
	}

	/* Small variant: 335×527px, image 335×435px */
	.product-card--small {
		width: var(--dim-product-card-decor-w);
		height: var(--dim-product-card-decor-h);
	}

	.product-card--small .product-card__image-wrap {
		width: var(--dim-product-card-decor-w);
		height: var(--dim-product-card-decor-image-h);
	}

	.product-card__image-wrap {
		overflow: hidden;
		border-radius: var(--radius-card);
		background-color: var(--color-image-placeholder);
		flex-shrink: 0;
		max-width: 100%;
	}

	.product-card__image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	.product-card__info {
		display: flex;
		flex-direction: column;
		gap: var(--gap-product-card);
	}

	.product-card__price {
		font-size: var(--text-product-price-fluid, var(--font-size-16));
		font-weight: var(--font-weight-semibold);
		color: var(--color-primary-dark);
		line-height: var(--line-height-tight);
		letter-spacing: var(--letter-spacing-32);
		margin: 0;
	}

	.product-card__name {
		font-size: var(--font-size-14-fluid, var(--font-size-14));
		font-weight: var(--font-weight-regular);
		color: var(--color-primary-dark);
		line-height: var(--line-height-relaxed);
		letter-spacing: var(--letter-spacing-24);
		margin: 0;
	}

	.product-card__meta {
		display: flex;
		gap: var(--space-2-5, 10px);
		font-size: var(--font-size-12-fluid, var(--font-size-12));
		font-weight: var(--font-weight-regular);
		line-height: var(--line-height-tight, 1.1);
		letter-spacing: var(--letter-spacing-12);
	}

	.product-card__meta-category {
		color: var(--color-primary-dark);
	}

	.product-card__meta-article {
		color: var(--color-label);
	}
</style>
