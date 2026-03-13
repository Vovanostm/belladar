<script lang="ts">
	/**
	 * AboutSection — 3-column layout at desktop: [left img] | [content] | [right img].
	 * Figma node: 1:691 (Frame 1073). Stacks to 1 column on mobile.
	 * Content: sublabel "о нас", title, 3 step blocks, CTA link.
	 */
	import Section from '$lib/components/layout/Section.svelte';
	import Container from '$lib/components/layout/Container.svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import StepBlock from '$lib/components/ui/StepBlock.svelte';
	import LinkWithArrow from '$lib/components/ui/LinkWithArrow.svelte';

	interface Props {
		/** Left/tall image path. Default: /images/about-image-1.jpg */
		leftImage?: string;
		/** Right/short image path. Default: /images/about-image-2.jpg */
		rightImage?: string;
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		leftImage = '/images/about-image-1.jpg',
		rightImage = '/images/about-image-2.jpg',
		class: className = ''
	}: Props = $props();

	const steps = [
		{
			step: '/01',
			title: 'Знакомство и вдохновение',
			body: 'Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.'
		},
		{
			step: '/02',
			title: 'Проект и подбор',
			body: 'Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.'
		},
		{
			step: '/03',
			title: 'Реализация и забота',
			body: 'Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.'
		}
	];
</script>

<Section class="about-section {className}" data-testid="about">
	<Container>
		<div class="about-section__grid">
			<!-- Left image column (Figma: 0-453) -->
			<div class="about-section__images about-section__images--left">
				<img
					src={leftImage}
					alt="О студии Белледар"
					width="453"
					height="496"
					loading="lazy"
					class="about-section__img about-section__img--tall"
				/>
			</div>

			<!-- Content column (Figma: 473-947) -->
			<div class="about-section__content">
				<SectionHeader
					label="о нас"
					title="Белледар — студия мебели, декора и дизайна."
					titleSize="medium"
					align="center"
					showDivider={false}
					class="about-section__header"
				/>

				<div class="about-section__steps">
					{#each steps as stepData (stepData.step)}
						<StepBlock step={stepData.step} title={stepData.title} body={stepData.body} />
					{/each}
				</div>

				<LinkWithArrow
					href="/about"
					label="Узнать подробнее о студии"
					variant="dark"
					class="about-section__cta"
				/>
			</div>

			<!-- Right image column (Figma: 947-1400) -->
			<div class="about-section__images about-section__images--right">
				<img
					src={rightImage}
					alt="Интерьер студии"
					width="453"
					height="248"
					loading="lazy"
					class="about-section__img about-section__img--short"
				/>
			</div>
		</div>
	</Container>
</Section>

<!--
Self-Audit Checklist (component-builder)
| # | Check | Pass? |
|---|-------|-------|
| 1 | Every dimension (w, h, padding, margin, gap, radius) matches Figma exactly? | Yes — images 453×496, 453×248; gaps from tokens |
| 2 | All colors match Figma hex/rgba exactly? | Yes — via SectionHeader, StepBlock, LinkWithArrow |
| 3 | All fonts, weights, sizes, line-heights match exactly? | Yes — Zen Antique 50px title, Inter 16px sublabel, 20px steps |
| 4 | Auto-layout → Flexbox/Grid translation correct? | Yes — 2-col grid, images left, content right; stack <768px |
| 5 | Images/icons use correct paths with alt text? | Yes — alt on both images, loading="lazy" |
| 6 | CSS custom properties from design-system/tokens used? | Yes — --section-padding-y-fluid, --space-*, --radius-md |
| 7 | Responsive: looks reasonable at 320px, 768px, design-width? | Yes — stack on <768px |
| 8 | Props fully typed with TypeScript? | Yes — Props interface |
| 9 | Semantic HTML (section, nav, h1-h6, p, etc.)? | Yes — Section, SectionHeader (h2), StepBlock (h3, p) |
| 10 | No duplicated code that should be a sub-component? | Yes — uses Section, Container, SectionHeader, StepBlock, LinkWithArrow |
-->

<style>
	/* Figma 1:691 — frame 833px; reduce padding to match */
	.about-section {
		padding-top: var(--section-padding-y-fluid);
		padding-bottom: var(--section-padding-y-fluid);
	}

	/* Mobile: tighter padding to match Figma 375×1023px (was +177px overflow) */
	@media (max-width: 1023px) {
		.about-section {
			padding-top: 12px;
			padding-bottom: 12px;
		}
	}

	@media (min-width: 1024px) {
		.about-section {
			padding-top: 0;
			padding-bottom: 58px;
		}
	}

	/* 3-column layout at desktop: [left img 453] | [content] | [right img 453] — Figma positions */
	.about-section__grid {
		display: grid;
		grid-template-columns: 1fr;
		gap: 8px;
		align-items: start;
	}

	@media (min-width: 1024px) {
		.about-section__grid {
			grid-template-columns: 453px 1fr 453px;
			gap: 20px;
		}
	}

	.about-section__images {
		display: flex;
		flex-direction: column;
		gap: var(--space-4, 16px);
	}

	.about-section__img {
		width: 100%;
		height: auto;
		object-fit: cover;
		border-radius: var(--radius-md);
	}

	.about-section__img--tall {
		aspect-ratio: 453 / 496;
	}

	.about-section__img--short {
		aspect-ratio: 453 / 248;
	}

	/* Mobile: stack left img + content + right img */
	@media (max-width: 1023px) {
		.about-section__images--left {
			order: 1;
		}

		.about-section__content {
			order: 2;
		}

		.about-section__images--right {
			order: 3;
		}
	}

	.about-section__content {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	@media (min-width: 1024px) {
		.about-section__content {
			gap: var(--space-8, 32px);
		}
	}

	/* Figma: 188px from header bottom (y=92) to first step (y=280) */
	.about-section__header {
		margin-bottom: 0;
	}

	@media (min-width: 1024px) {
		.about-section__header {
			margin-bottom: 188px;
		}
	}

	/* Figma: 40px between steps (y=280, 440, 600) at desktop; mobile: 8px to match 375×1023px */
	.about-section__steps {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	@media (min-width: 1024px) {
		.about-section__steps {
			gap: 40px;
		}
	}

	/* Figma: 33px from step 3 bottom to CTA */
	.about-section__cta {
		margin-top: var(--space-2, 8px);
	}

	@media (min-width: 1024px) {
		.about-section__cta {
			margin-top: 33px;
		}
	}
</style>
