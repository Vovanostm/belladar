<script lang="ts">
	import CanvasSection from '$lib/components/layout/CanvasSection.svelte';
	import LinkWithArrow from '$lib/components/LinkWithArrow.svelte';
	import Close from '$lib/components/icons/Close.svelte';

	interface Props {
		/** Background image path (SSR-safe: use /images/... from static) */
		backgroundImage?: string;
		/** Subtitle text */
		subtitle?: string;
		/** Promo banner text */
		promoText?: string;
	}

	let {
		backgroundImage = '/images/hero-background.jpg',
		subtitle = 'Студия мебели, декора и дизайна',
		promoText = 'Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!'
	}: Props = $props();

	let promoVisible = $state(true);

	function dismissPromo() {
		promoVisible = false;
	}
</script>

<CanvasSection height={805} bgColor="bg-black">
	{#snippet children()}
		<section data-testid="hero" class="relative w-full h-full overflow-hidden">
			<!-- Background image with overlay (HTML: linear-gradient 0deg rgba(0,0,0,0.20)) -->
			<div class="absolute inset-0">
				<img
					src={backgroundImage}
					alt=""
					class="absolute inset-0 min-w-full min-h-full w-full h-full object-cover"
					loading="eager"
					fetchpriority="high"
				/>
				<div
					class="absolute inset-0"
					style="background: linear-gradient(0deg, rgba(0, 0, 0, 0.20) 0%, rgba(0, 0, 0, 0.20) 100%);"
					aria-hidden="true"
				></div>
			</div>

			<!-- Promo banner (HTML: .header left 137px, top 514px, h 44px, padding 20px, gap 20px, rounded 50px, outline 1px rgba(255,255,255,0.2), f0_span: 12px Inter line-height 12px) -->
			{#if promoVisible}
				<div
					class="absolute left-[137px] top-[514px] h-11 px-5 overflow-hidden rounded-[50px] inline-flex justify-center items-center gap-5 z-10"
					style="outline: 1px rgba(255, 255, 255, 0.20) solid; outline-offset: -1px;"
				>
					<span class="text-white text-[12px] font-[Inter] font-normal leading-none tracking-[-0.24px] text-right">{promoText}</span>
					<button
						type="button"
						onclick={dismissPromo}
						class="w-6 h-6 flex items-center justify-center bg-transparent border-none cursor-pointer hover:opacity-80 transition-opacity shrink-0"
						aria-label="Закрыть"
					>
						<Close class="w-6 h-6 text-white" />
					</button>
				</div>
			{/if}

			<!-- Subtitle (HTML: .text--_21 left 137px top 580px, .fspan_39: 40px Inter line-height 40px) -->
			<div class="absolute left-[137px] top-[580px] w-[635px] z-10">
				<p class="text-white text-[40px] font-[Inter] font-normal leading-none tracking-[-1.2px] text-right">
					{subtitle}
				</p>
			</div>

			<!-- CTAs (HTML: .frame-1079 left 138px top 642px gap 34px, .fspan_40/41: 16.64px Onest line-height 18.31px) -->
			<div
				class="absolute left-[138px] top-[642px] inline-flex justify-start items-center gap-[34px] z-10"
			>
				<LinkWithArrow text="Перейти в каталог" href="/catalog" />
				<LinkWithArrow text="Заказать дизайн" href="/design-order" />
			</div>
		</section>
	{/snippet}
</CanvasSection>
