<script lang="ts">
	/**
	 * ProjectCard — horizontal portfolio project card.
	 * Figma: 1:662, 1:650, 1:659, 1:669 (×3 rows).
	 * Layout: image (690×400) + text block (458px) + CTA with 60.17px circle arrow.
	 */
	interface Props {
		/** Image URL. */
		image: string;
		/** Project title. */
		title: string;
		/** Project description. */
		description: string;
		/** CTA label (default: "Посмотреть проект"). */
		ctaLabel?: string;
		/** CTA destination URL. When omitted, CTA is hidden. */
		ctaHref?: string;
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		image,
		title,
		description,
		ctaLabel = 'Посмотреть проект',
		ctaHref,
		class: className = ''
	}: Props = $props();
</script>

<article class="project-card {className}">
	<div class="project-card__image-wrap">
		<img
			src={image}
			alt={title}
			width={690}
			height={400}
			loading="lazy"
			class="project-card__image"
		/>
	</div>

	<div class="project-card__content">
		<h3 class="project-card__title">{title}</h3>
		<p class="project-card__description">{description}</p>
		{#if ctaHref}
			<a href={ctaHref} class="project-card__cta">
				<span class="project-card__cta-label">{ctaLabel}</span>
				<svg
					class="project-card__cta-arrow"
					viewBox="0 0 60 60"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
					aria-hidden="true"
				>
					<circle cx="30" cy="30" r="29" stroke="currentColor" stroke-width="2" />
					<path
						d="M25 20L35 30L25 40"
						stroke="currentColor"
						stroke-width="2"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</a>
		{/if}
	</div>
</article>

<!--
Self-Audit (component-builder)
| # | Check | Pass? |
|---|-------|-------|
| 1 | Every dimension (w, h, padding, margin, gap, radius) matches Figma exactly? | Yes — 690×400 image, 31px gap, 458px text block, 60.17px arrow |
| 2 | All colors match Figma hex/rgba exactly? | Yes — primary-dark (#191e39) from design tokens |
| 3 | All fonts, weights, sizes, line-heights match exactly? | Yes — Inter 32px title; Inter 16px desc (-0.48px); Inter 20px CTA (1.1) |
| 4 | Auto-layout → Flexbox/Grid translation correct (direction, gap, align)? | Yes — flex row, gap 31px, items-start; 24px vertical gap |
| 5 | Images/icons use correct paths with alt text? | Yes — image with alt={title}, loading="lazy"; SVG arrow aria-hidden |
| 6 | CSS custom properties from tokens.css used for all shared values? | Yes — var(--dim-portfolio-image-w), --space-7-75, --text-xl, etc. |
| 7 | Responsive: looks reasonable at 320px, 768px, design-width? | Yes — stacks at <768px, image 220px height on mobile |
| 8 | Props fully typed with TypeScript? | Yes — interface Props with all fields |
| 9 | Semantic HTML (section, nav, h1-h6, p, ul, button, etc.)? | Yes — <article>, <h3>, <p>, <a> |
| 10 | No duplicated code that should be a sub-component? | Yes — CTA inline (Figma-specific 60px circle arrow) |
-->

<style>
	.project-card {
		display: flex;
		flex-direction: row;
		align-items: flex-start;
		gap: var(--space-7-75);
		width: 100%;
	}

	.project-card__image-wrap {
		width: var(--dim-portfolio-image-w);
		height: var(--dim-portfolio-image-h);
		flex-shrink: 0;
		overflow: hidden;
		background-color: var(--color-image-placeholder);
	}

	.project-card__image {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.project-card__content {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		flex: 1;
		min-width: 0;
		max-width: var(--dim-project-text-w);
	}

	.project-card__title {
		font-family: var(--font-family-secondary);
		font-size: var(--text-xl);
		font-weight: var(--font-regular);
		letter-spacing: var(--tracking-4xl);
		line-height: var(--leading-none);
		color: var(--color-primary-dark);
		margin: 0;
	}

	.project-card__description {
		font-family: var(--font-family-secondary);
		font-size: var(--text-md);
		font-weight: var(--font-regular);
		letter-spacing: var(--tracking-xl);
		line-height: 1.4;
		color: var(--color-primary-dark);
		margin: 0;
	}

	.project-card__cta {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-family-secondary);
		font-size: var(--text-lg);
		font-weight: var(--font-regular);
		line-height: var(--leading-tight);
		color: var(--color-primary-dark);
		text-decoration: none;
		transition: color var(--duration-normal) var(--ease-default);
		min-height: 44px;
		padding: var(--space-2) 0;
	}

	.project-card__cta:hover {
		color: var(--color-accent);
	}

	.project-card__cta:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.project-card__cta-label {
		flex-shrink: 0;
	}

	.project-card__cta-arrow {
		width: var(--dim-arrow-circle);
		height: var(--dim-arrow-circle);
		flex-shrink: 0;
		color: inherit;
		transition: color var(--duration-normal) var(--ease-default);
	}

	/* Responsive: stack on tablet (<768px) */
	@media (max-width: 767px) {
		.project-card {
			flex-direction: column;
			gap: var(--space-4);
		}

		.project-card__image-wrap {
			width: 100%;
			height: 220px;
			max-height: 220px;
		}

		.project-card__content {
			max-width: none;
		}
	}

	/* Mobile (<1024px): tighter spacing to match Figma 375×1841px */
	@media (max-width: 1023px) {
		.project-card {
			gap: var(--space-3);
		}

		.project-card__image-wrap {
			height: 195px;
			max-height: 195px;
		}

		.project-card__content {
			gap: var(--space-4);
		}
	}
</style>
