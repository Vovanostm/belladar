<script lang="ts">
	import ArrowUpRight from '$lib/components/icons/ArrowUpRight.svelte';

	/** Figma Frame 1099 (1:717) - Novinki section. Furniture from Мебель VITTORIO GRIFONI. Images extracted from index.html. */
	const products = [
		{
			id: 1,
			slug: 'kreslo-fabrika-vittorio-grifoni',
			image: '/images/novinki/product-1.png',
			category: 'Кресла',
			article: 'арт.2061',
			name: 'Кресло фабрика Vittorio Grifoni',
			price: '40 000 ₽'
		},
		{
			id: 2,
			slug: 'podsvechnik-vittorio-grifoni',
			image: '/images/novinki/product-2.png',
			category: 'Декор',
			article: 'арт.2031',
			name: 'Подсвечник Vittorio Grifoni',
			price: '20 000 ₽'
		},
		{
			id: 3,
			slug: 'diffuzor-vittorio-grifoni',
			image: '/images/novinki/product-3.png',
			category: 'Декор',
			article: 'арт.4123',
			name: 'Диффузор Vittorio Grifoni',
			price: '5 000 ₽'
		}
	];
</script>

<!-- Figma Frame 1099: 1400×812px, max-w 1400px, NO padding (positioned at page left:20px in Figma) -->
<section
	class="py-[var(--section-padding-y-fluid)] px-5 w-full max-w-[var(--max-width-screen)] mx-auto"
	data-testid="novinki"
>
	<!-- Header: Figma 1:718–720 — brand left, title right, gap 20px between cards row -->
	<div class="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-6">
		<a
			href="/brand/vittorio-grifoni"
			class="flex items-end gap-5 text-mid-gray text-base lg:text-[32px] font-secondary font-normal leading-tight hover:text-primary transition-colors"
		>
			<span>Мебель VITTORIO GRIFONI</span>
			<ArrowUpRight class="w-[26px] h-[26px] shrink-0" />
		</a>
		<h2
			class="font-display text-primary-dark text-[clamp(40px,10vw,80px)] font-normal leading-tight tracking-[-1.6px]"
		>
			Новинки
		</h2>
	</div>

	<!-- Divider: Figma Line 10 — 1px #D3D3D3 (mid-gray) -->
	<div class="w-full h-px bg-mid-gray mb-8"></div>

	<!-- Product cards: Figma 1:725 — 3 cols × 452px, gap 20px, card 452×683, image 452×587 -->
	<div class="grid grid-cols-2 lg:grid-cols-3 gap-5">
		{#each products as product (product.id)}
			<a href="/products/{product.slug}" class="group w-full min-w-0 block">
				<div class="flex flex-col gap-[15px]">
					<!-- Image: 452×587px per Figma -->
					<div
						class="bg-placeholder h-[334px] sm:h-[400px] lg:h-[587px] w-full overflow-hidden group-hover:bg-image-placeholder transition-colors"
					>
						<img
							src={product.image}
							alt={product.name}
							class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
							loading="lazy"
							fetchpriority="low"
						/>
					</div>
					<!-- Details: Figma Frame 1048 — price, title, category+article, gap 16px -->
					<div class="flex flex-col gap-4">
						<p class="text-primary-dark text-[16px] font-semibold leading-[17.6px]">
							{product.price}
						</p>
						<p class="text-primary-dark text-[16px] font-normal leading-[17.6px]">
							{product.name}
						</p>
						<div class="flex items-center gap-[10px] text-[12px] font-normal leading-[13.2px]">
							<span class="text-primary-dark">{product.category}</span>
							<span class="text-label">{product.article}</span>
						</div>
					</div>
				</div>
			</a>
		{/each}
	</div>
</section>
