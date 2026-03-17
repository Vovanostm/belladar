<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Phone from '$lib/components/icons/Phone.svelte';
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';
	import { contactData } from '$lib/data/contacts';
	import { page } from '$app/stores';

	const success = $derived($page.url.searchParams.get('success') === 'true');
</script>

<svelte:head>
	<title>Контакты - Belledar</title>
	<meta
		name="description"
		content="Свяжитесь с нами: {contactData.address.full}, {contactData.hours}"
	/>
</svelte:head>

<Header />

<main class="min-h-screen bg-white">
	<section
		class="relative w-full max-w-[1165px] mx-auto py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)]"
		data-testid="contacts"
	>
		{#if success}
			<div
				class="mb-10 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 text-base font-secondary"
			>
				✓ Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.
			</div>
		{/if}

		<div class="grid grid-cols-1 lg:grid-cols-[572px_1fr] gap-10 lg:gap-5 w-full">
			<div class="flex flex-col gap-10 w-full lg:w-[572px]" data-layer="Frame 1068">
				<h1
					class="font-display text-[#191E39] text-[clamp(48px,10vw,80px)] font-normal leading-[1] tracking-[-0.02em]"
					data-layer="Контакты"
				>
					Контакты
				</h1>

				<div class="flex flex-col gap-5 w-full max-w-[269px]" data-layer="Frame 1067">
					<p
						class="font-secondary text-[#D3D3D3] text-base lg:text-[32px] font-normal leading-tight"
					>
						{contactData.company}
					</p>
					<p
						class="font-secondary text-[#191E39] text-base font-semibold leading-[17.60px] tracking-[-0.03em]"
					>
						{contactData.address.full}
					</p>
					<p
						class="font-secondary text-[#191E39] text-base font-semibold leading-[17.60px] tracking-[-0.03em]"
					>
						{contactData.hours}
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-5" data-layer="Frame 1040">
					{#each contactData.phones as phone (phone.tel)}
						<a
							href={`tel:${phone.tel}`}
							class="flex items-center gap-[5px] py-2.5 px-5 rounded-[50px] border border-[#191E39] text-[#191E39] text-base font-normal leading-4 tracking-[-0.03em] hover:text-[#c78c55] hover:border-[#c78c55] transition-colors"
							data-layer="Frame 21"
						>
							<Phone class="w-4 h-4 shrink-0" />
							<span>{phone.display}</span>
						</a>
					{/each}
				</div>

				<a
					href="#contact-form"
					class="inline-flex items-center gap-2.5 text-[#191E39] text-base font-normal leading-[18.31px] hover:text-[#c78c55] transition-colors"
					data-layer="Frame 1077"
				>
					<span>Оставить заявку на дизайн</span>
					<ArrowUpRightDiagonal class="w-[15px] h-[15px] shrink-0" />
				</a>
			</div>

			<div
				class="relative w-full h-[250px] sm:h-[320px] lg:w-[573px] lg:h-[333px]"
				data-layer="image 124"
			>
				<img
					src="/images/contacts/contact-map.jpg"
					alt="Расположение {contactData.company} на карте — {contactData.address.full}"
					class="w-full h-full object-cover rounded-lg"
					loading="lazy"
				/>
			</div>
		</div>
	</section>
</main>

<Footer enableForm={true} />
