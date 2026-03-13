<script lang="ts">
	/**
	 * PortfolioSection — 3 project rows (image + text + CTA).
	 * Figma node: 1:647 (Frame 1072).
	 * Content passed via props from page.
	 */
	import Section from '$lib/components/layout/Section.svelte';
	import Container from '$lib/components/layout/Container.svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import ProjectCard from '$lib/components/blocks/ProjectCard.svelte';

	export interface ProjectItem {
		image: string;
		title: string;
		description: string;
		ctaLabel?: string;
		ctaHref?: string;
	}

	interface Props {
		/** Section title. Default: "Наши проекты". */
		title?: string;
		/** Sublabel. Default: "портфолио". */
		sublabel?: string;
		/** Project cards. */
		projects: ProjectItem[];
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		title = 'Наши проекты',
		sublabel = 'портфолио',
		projects,
		class: className = ''
	}: Props = $props();
</script>

<Section class="portfolio-section {className}" data-testid="portfolio">
	<Container>
		<div class="portfolio-section__header">
			<SectionHeader {title} {sublabel} layout="row-reverse" />
		</div>
		<div class="portfolio-section__list">
			{#each projects as project (project.title)}
				<div class="portfolio-section__item">
					<ProjectCard
						image={project.image}
						title={project.title}
						description={project.description}
						ctaLabel={project.ctaLabel ?? 'Посмотреть проект'}
						ctaHref={project.ctaHref ??
							`/projects/${project.title.toLowerCase().replace(/\s+/g, '-')}`}
					/>
				</div>
			{/each}
		</div>
	</Container>
</Section>

<style>
	.portfolio-section {
		padding-top: var(--section-padding-y-fluid);
		padding-bottom: var(--section-padding-y-fluid);
	}

	.portfolio-section__list {
		display: flex;
		flex-direction: column;
		gap: 0;
	}

	.portfolio-section__item {
		border-bottom: 1px solid var(--color-divider);
		padding: var(--space-6) 0;
	}

	.portfolio-section__item:first-child {
		padding-top: 0;
	}

	.portfolio-section__item:last-child {
		border-bottom: none;
	}

	/* Mobile (<1024px): reduce height to match Figma 375×1841px */
	@media (max-width: 1023px) {
		.portfolio-section {
			padding-top: 20px;
			padding-bottom: 20px;
		}

		.portfolio-section__header :global(.section-header__divider) {
			margin-bottom: 16px;
		}

		.portfolio-section__item {
			padding: var(--space-4) 0;
		}

		.portfolio-section__item:first-child {
			padding-top: 0;
		}
	}

	@media (min-width: 1024px) {
		.portfolio-section__item {
			padding: var(--space-6) 0;
		}
	}
</style>
