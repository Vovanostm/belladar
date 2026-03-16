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
		promoText = 'Закажи консультацию на сайте и получи 10% на первую покупку.'
	}: Props = $props();

	let promoVisible = $state(true);

	function dismissPromo() {
		promoVisible = false;
	}
</script>

<CanvasSection class="h-[var(--hero-height-mobile)] lg:h-[var(--hero-height)]">
	<section data-testid="hero" class="relative w-full h-full overflow-hidden">
		<!-- Background image with overlay -->
		<div class="absolute inset-0">
			<img
				src={backgroundImage}
				alt=""
				class="absolute inset-0 min-w-full min-h-full w-full h-full object-cover"
				loading="eager"
				fetchpriority="high"
			/>
			<div class="absolute inset-0 bg-black/20" aria-hidden="true"></div>
		</div>

		<!-- Content: Mobile centered, Desktop right-aligned -->
		<div
			class="
      absolute
      inset-x-5 bottom-20
      lg:inset-x-0 lg:right-20 lg:left-auto lg:bottom-[200px]
      flex flex-col
      items-center lg:items-end
      gap-4 lg:gap-8
      z-10
      max-w-[335px] lg:max-w-[635px]
      mx-auto lg:mx-0
    "
		>
			<!-- Promo banner -->
			{#if promoVisible}
				<div
					class="
          w-full lg:w-auto
          h-11 px-5
          rounded-[50px]
          inline-flex items-center justify-between lg:justify-center
          gap-3 lg:gap-5
          border border-white/20
        "
				>
					<span
						class="
            text-white
            text-xs lg:text-sm
            font-[Inter]
            leading-none
            tracking-tight
            text-center lg:text-right
            flex-1 lg:flex-none
          "
					>
						{promoText}
					</span>
					<button
						type="button"
						onclick={dismissPromo}
						class="
              w-6 h-6
              flex items-center justify-center
              bg-transparent border-none cursor-pointer
              hover:opacity-80 transition-opacity
              shrink-0
            "
						aria-label="Закрыть"
					>
						<Close class="w-6 h-6 text-white" />
					</button>
				</div>
			{/if}

			<!-- Subtitle: Fluid typography -->
			<p
				class="
        text-white
        text-center lg:text-right
        text-[clamp(20px,5vw,40px)] lg:text-[40px]
        font-[Inter]
        font-normal
        leading-tight
        tracking-[-1.2px]
        w-full
      "
			>
				{subtitle}
			</p>

			<!-- CTAs: Stack mobile, Row desktop -->
			<div
				class="
        flex flex-col lg:flex-row
        items-stretch lg:items-center
        gap-3 lg:gap-[34px]
        w-full lg:w-auto
      "
			>
				<LinkWithArrow
					text="Перейти в каталог"
					href="/catalog"
					class="justify-center lg:justify-start"
				/>
				<LinkWithArrow
					text="Заказать дизайн"
					href="/design-order"
					class="justify-center lg:justify-start"
				/>
			</div>
		</div>
	</section>
</CanvasSection>
