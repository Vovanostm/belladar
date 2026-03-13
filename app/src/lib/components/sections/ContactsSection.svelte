<script lang="ts">
	/**
	 * ContactsSection — 2-column: contact info + map.
	 * Figma node: 1:798 (Frame 1109).
	 * Content passed via props from page.
	 */
	import Section from '$lib/components/layout/Section.svelte';
	import Container from '$lib/components/layout/Container.svelte';
	import SectionHeader from '$lib/components/ui/SectionHeader.svelte';
	import LinkWithArrow from '$lib/components/ui/LinkWithArrow.svelte';
	import Phone from '$lib/components/icons/Phone.svelte';
	import ResponsiveGrid from '$lib/components/molecules/ResponsiveGrid.svelte';

	export interface ContactInfo {
		/** Company name (e.g. "BELLEDAR"). */
		companyName: string;
		/** Address. */
		address: string;
		/** Hours (e.g. "С 11:00 до 20:00"). */
		hours: string;
		/** Phone numbers. */
		phones: { label: string; href: string }[];
	}

	interface Props {
		/** Section title. Default: "Контакты". */
		title?: string;
		/** Contact info block. */
		contactInfo: ContactInfo;
		/** CTA label (e.g. "Оставить заявку на дизайн"). */
		ctaLabel?: string;
		/** CTA href (e.g. "#contact"). */
		ctaHref?: string;
		/** Map image URL. */
		mapImage: string;
		/** Map alt text. */
		mapAlt?: string;
		/** Additional CSS classes. */
		class?: string;
	}

	let {
		title = 'Контакты',
		contactInfo,
		ctaLabel = 'Оставить заявку на дизайн',
		ctaHref = '#contact',
		mapImage,
		mapAlt = 'Расположение BELLEDAR на карте',
		class: className = ''
	}: Props = $props();
</script>

<Section class="contacts-section {className}" as="section" data-testid="contacts">
	<Container>
		<ResponsiveGrid preset="content">
			<div class="contacts-section__info">
				<SectionHeader {title} showDivider={false} />
				<div class="contacts-section__block">
					<p class="contacts-section__company">{contactInfo.companyName}</p>
					<p class="contacts-section__address">{contactInfo.address}</p>
					<p class="contacts-section__hours">{contactInfo.hours}</p>
				</div>
				<div class="contacts-section__phones">
					{#each contactInfo.phones as phone (phone.href)}
						<a href={phone.href} class="contacts-section__phone">
							<Phone class="w-4 h-4 shrink-0" />
							<span>{phone.label}</span>
						</a>
					{/each}
				</div>
				<LinkWithArrow
					href={ctaHref}
					label={ctaLabel}
					variant="dark"
					class="text-[var(--color-primary-dark)] hover:text-accent"
				/>
			</div>
			<div class="contacts-section__map">
				<img
					src={mapImage}
					alt={mapAlt}
					width={573}
					height={333}
					loading="lazy"
					class="contacts-section__map-image"
				/>
			</div>
		</ResponsiveGrid>
	</Container>
</Section>

<style>
	.contacts-section {
		padding-top: var(--section-padding-y-fluid);
		padding-bottom: var(--section-padding-y-fluid);
	}

	.contacts-section__info {
		display: flex;
		flex-direction: column;
		gap: var(--space-10);
		max-width: 572px;
	}

	.contacts-section__block {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
	}

	.contacts-section__company {
		font-family: var(--font-family-secondary);
		font-size: var(--text-xl);
		font-weight: var(--font-regular);
		color: var(--color-mid-gray);
		letter-spacing: var(--tracking-4xl);
		line-height: var(--leading-none);
		margin: 0;
	}

	.contacts-section__address,
	.contacts-section__hours {
		font-family: var(--font-family-secondary);
		font-size: var(--text-md);
		font-weight: var(--font-weight-semibold);
		color: var(--color-primary-dark);
		letter-spacing: var(--tracking-xl);
		line-height: var(--leading-tight);
		margin: 0;
	}

	.contacts-section__phones {
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--space-5);
		align-items: center;
	}

	.contacts-section__phone {
		display: inline-flex;
		align-items: center;
		gap: 5px;
		font-family: var(--font-family-secondary);
		font-size: var(--text-md);
		font-weight: var(--font-regular);
		color: var(--color-primary-dark);
		letter-spacing: var(--tracking-2xl-alt);
		line-height: var(--leading-none);
		text-decoration: none;
		transition: color var(--duration-normal) var(--ease-default);
		min-height: 44px;
		padding: var(--space-2-5) 0;
	}

	.contacts-section__phone:hover {
		color: var(--color-accent);
	}

	.contacts-section__map {
		width: 100%;
		min-height: 250px;
	}

	@media (min-width: 768px) {
		.contacts-section__map {
			min-height: 320px;
		}
	}

	@media (min-width: 1024px) {
		.contacts-section__map {
			min-height: 333px;
		}
	}

	.contacts-section__map-image {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: var(--radius-md);
	}
</style>
