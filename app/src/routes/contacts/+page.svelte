<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ContactForm from '$lib/components/ContactForm.svelte';
	import PhoneLink from '$lib/components/molecules/PhoneLink.svelte';
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';
	import YandexMapEmbed from '$lib/components/YandexMapEmbed.svelte';
	import { contactData } from '$lib/data/contacts';
	import { page } from '$app/stores';
	import type { PageProps } from './$types';

	let { form }: Pick<PageProps, 'form'> = $props();

	const success = $derived($page.url.searchParams.get('success') === 'true');
</script>

<svelte:head>
	<title>Контакты — Belledar</title>
	<meta name="description" content="Belledar: {contactData.address.full}, {contactData.hours}" />
</svelte:head>

<Header theme="light" />

<main class="min-h-screen bg-white pt-[132px] lg:pt-[140px]">
	<section
		class="relative w-full max-w-[var(--max-width-screen)] mx-auto py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)]"
		data-testid="contacts"
	>
		{#if success}
			<div
				class="mb-10 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-base font-secondary"
			>
				Спасибо, заявка отправлена.
			</div>
		{/if}

		<div class="grid grid-cols-1 lg:grid-cols-[572px_573px] gap-y-10 lg:gap-5 w-full">
			<div class="flex flex-col gap-10 w-full lg:w-[572px]" data-layer="Frame 1068">
				<h1
					class="font-display text-[#191E39] text-[clamp(40px,10vw,80px)] font-normal leading-tight tracking-[-1.6px]"
					data-layer="Контакты"
				>
					Контакты
				</h1>

				<div class="flex flex-col gap-5 w-full max-w-[269px]" data-layer="Frame 1067">
					<p
						class="font-secondary text-[#9D9D9D] text-base lg:text-[32px] font-normal leading-none tracking-[-1.28px]"
					>
						{contactData.company}
					</p>
					<p
						class="font-secondary text-[#191E39] text-base font-semibold leading-[17.60px] tracking-[-0.48px]"
					>
						{contactData.address.full}
					</p>
					<p
						class="font-secondary text-[#191E39] text-base font-semibold leading-[17.60px] tracking-[-0.48px]"
					>
						{contactData.hours}
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-5" data-layer="Frame 1040">
					{#each contactData.phones as phone (phone.tel)}
						<PhoneLink
							display={phone.display}
							tel={phone.tel}
							class="flex items-center gap-[5px] py-2.5 rounded-[50px] text-[#191E39] text-base font-normal leading-none tracking-[-0.32px] hover:text-[#c78c55] transition-colors"
							dataLayer="Frame 21"
						/>
					{/each}
				</div>

				<a
					href="#contact-form"
					class="inline-flex items-center gap-2.5 text-[#191E39] text-[16.643px] font-normal leading-[18.31px] tracking-[-0.4993px] hover:text-[#c78c55] transition-colors"
					data-layer="Frame 1077"
				>
					<span>Заявка на проектирование</span>
					<ArrowUpRightDiagonal class="w-[15px] h-[15px] shrink-0" />
				</a>
			</div>

			<div
				class="relative w-full h-[250px] sm:h-[320px] lg:w-[573px] lg:h-[333px] lg:max-w-[573px] overflow-hidden"
				data-layer="image 124"
			>
				<YandexMapEmbed
					lng={contactData.map.lng}
					lat={contactData.map.lat}
					zoom={contactData.map.zoom}
					title="Карта: {contactData.company}, {contactData.address.full}"
				/>
			</div>
		</div>
	</section>

	<ContactForm actionData={form} />
</main>

<Footer enableForm={true} contactAction={form} />
