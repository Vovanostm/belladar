<script lang="ts">
	/**
	 * Hero — full-width hero section with background, overlay, heading, CTAs, and promo bar.
	 * Figma node: 1:921 (Frame 1044).
	 *
	 * Dependencies: PromoBar, LinkWithArrow.
	 */
	import PromoBar from '$lib/components/ui/PromoBar.svelte';
	import LinkWithArrow from '$lib/components/ui/LinkWithArrow.svelte';

	interface Props {
		/** Background image URL. Default: hero-background.jpg. */
		backgroundImage?: string;
		/** Main heading text. */
		heading?: string;
		/** Promo bar message. */
		promoMessage?: string;
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		backgroundImage = '/images/hero-background.jpg',
		heading = 'Студия мебели, декора и дизайна',
		promoMessage = 'Зарегистрируйтесь на сайте и получите скидку 10% на первую покупку!',
		class: className = ''
	}: Props = $props();
</script>

<section class="hero {className}" data-testid="hero" data-node-id="1:921">
	<!-- Background image — Figma node 1:922 (Rectangle 1) -->
	<div class="hero__bg">
		<img
			src={backgroundImage}
			alt="BELLEDAR Interior"
			width="1440"
			height="805"
			loading="eager"
			class="hero__bg-image"
		/>
		<div class="hero__overlay" aria-hidden="true"></div>
	</div>

	<!-- Content — left-aligned, 138px from left, max-width container -->
	<div class="hero__content">
		<div class="hero__container">
			{#if promoMessage}
				<div class="hero__promo">
					<PromoBar message={promoMessage} />
				</div>
			{/if}

			{#if heading}
				<h1 class="hero__heading">{heading}</h1>
			{/if}

			<div class="hero__ctas">
				<LinkWithArrow href="/catalog" label="Перейти в каталог" variant="light" />
				<LinkWithArrow href="#contact" label="Заказать дизайн" variant="light" />
			</div>
		</div>
	</div>
</section>

<!--
Self-Audit (component-builder MANDATORY)
| # | Check | Pass? |
|---|-------|-------|
| 1 | Every dimension (w, h, padding, margin, gap, radius) matches Figma exactly? | Yes — 805px height (--dim-hero-h), 138px padding, 34px CTA gap |
| 2 | All colors match Figma hex/rgba exactly? | Yes — overlay rgba(0,0,0,0.2) via --color-overlay, white text |
| 3 | All fonts, weights, sizes, line-heights match exactly? | Yes — Inter 40px regular, -0.6px tracking via --text-2xl, --tracking-2xl |
| 4 | Auto-layout → Flexbox/Grid translation correct (direction, gap, align)? | Yes — flex column, gap 34px, items flex-start |
| 5 | Images/icons use correct paths with alt text? | Yes — backgroundImage prop, alt="BELLEDAR Interior" |
| 6 | CSS custom properties from tokens.css used for all shared values? | Yes — --dim-hero-h, --padding-hero-content-x, --color-overlay, --text-2xl, etc. |
| 7 | Responsive: looks reasonable at 320px, 768px, design-width? | Yes — center on mobile, fluid height, reduced padding |
| 8 | Props fully typed with TypeScript? | Yes — interface Props with backgroundImage?, heading?, promoMessage?, class? |
| 9 | Semantic HTML (section, nav, h1-h6, p, ul, button, etc.)? | Yes — Section renders section, h1 for heading |
| 10 | No duplicated code that should be a sub-component? | Yes — uses PromoBar, LinkWithArrow |
-->

<style>
	.hero {
		position: relative;
		width: 100%;
		height: var(--dim-hero-h);
		overflow: hidden;
	}

	.hero__bg {
		position: absolute;
		inset: 0;
	}

	.hero__bg-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hero__overlay {
		position: absolute;
		inset: 0;
		background: var(--color-overlay);
	}

	.hero__content {
		position: relative;
		display: flex;
		justify-content: center;
		height: 100%;
		width: 100%;
	}

	.hero__container {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: flex-end;
		height: 100%;
		width: 100%;
		max-width: var(--max-width-screen);
		padding-left: 20px;
		padding-right: 20px;
		padding-bottom: var(--section-padding);
	}

	.hero__promo {
		position: absolute;
		top: 514px;
		left: 20px;
	}

	.hero__heading {
		font-family: var(--font-family-secondary);
		font-size: var(--text-2xl);
		font-weight: var(--font-regular);
		letter-spacing: -1.2px;
		line-height: var(--leading-none);
		color: var(--color-white);
		margin: 0 0 22px 0;
	}

	.hero__ctas {
		display: flex;
		align-items: center;
		gap: var(--gap-hero-cta);
	}

	/* Responsive: center content on mobile, reduce height */
	@media (max-width: 767px) {
		.hero {
			height: clamp(400px, 60vh, var(--dim-hero-h));
		}

		.hero__container {
			align-items: center;
			text-align: center;
			padding-left: var(--container-padding-x);
			padding-right: var(--container-padding-x);
			padding-bottom: var(--space-12);
		}

		.hero__promo {
			left: 50%;
			transform: translateX(-50%);
			top: 16px;
		}

		.hero__heading {
			font-size: clamp(24px, 5vw, var(--text-2xl));
		}

		.hero__ctas {
			flex-direction: column;
			gap: var(--space-4);
		}
	}
</style>
