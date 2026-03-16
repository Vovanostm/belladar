<script lang="ts">
	import { contactData } from '$lib/data/contacts';
	import Phone from './icons/Phone.svelte';
	import ArrowRight from './icons/ArrowRight.svelte';
</script>

<!-- Frame 1109: 1165×333, matches HTML structure exactly -->
<section
	class="relative w-full max-w-[1165px] mx-auto py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)] overflow-x-hidden"
	data-testid="contacts"
	data-layer="Frame 1109"
>
	<!-- Grid: 572px left + 20px gap + 573px right = 1165px (HTML frame-1068 + image-124) -->
	<div class="grid grid-cols-1 lg:grid-cols-[572px_573px] gap-y-10 lg:gap-5 w-full">
		<!-- Frame 1068: 572px, flex column, gap 40px -->
		<div class="flex flex-col gap-10 w-full lg:w-[572px] lg:max-w-[572px]" data-layer="Frame 1068">
			<!-- Контакты: fspan_18 - Zen Antique 80px, #191E39, line-height 80px -->
			<h2
				class="font-display text-[#191E39] text-[clamp(40px,10vw,80px)] font-normal leading-tight tracking-[-1.6px]"
				data-layer="Контакты"
			>
				Контакты
			</h2>

			<!-- Frame 1067: 269px, flex column, gap 20px -->
			<div class="flex flex-col gap-5 w-full max-w-[269px]" data-layer="Frame 1067">
				<!-- BELLEDAR: belledar_span - Inter 32px, #D3D3D3 -->
				<p class="font-secondary text-[#D3D3D3] text-base lg:text-[32px] font-normal leading-tight">
					{contactData.company}
				</p>
				<!-- Москва: f3_span_01 - Inter 16px 600, #191E39, line-height 17.60px -->
				<p
					class="font-secondary text-[#191E39] text-base font-semibold leading-[17.60px] tracking-[-0.48px]"
					data-layer={contactData.address.full}
				>
					{contactData.address.full}
				</p>
				<!-- С 11:00: f1002000_span - same -->
				<p
					class="font-secondary text-[#191E39] text-base font-semibold leading-[17.60px] tracking-[-0.48px]"
					data-layer={contactData.hours}
				>
					{contactData.hours}
				</p>
			</div>

			<!-- Frame 1040: inline-flex, gap 20px (phone links) -->
			<div class="flex flex-wrap items-center gap-5" data-layer="Frame 1040">
				{#each contactData.phones as phone (phone.tel)}
					<a
						href={`tel:${phone.tel}`}
						class="flex items-center gap-[5px] py-2.5 rounded-[50px] text-[#191E39] text-base font-normal leading-4 tracking-[-0.48px] hover:text-accent transition-colors"
						data-layer="Frame 21"
					>
						<Phone class="w-4 h-4 shrink-0" />
						<span>{phone.display}</span>
					</a>
				{/each}
			</div>

			<!-- Frame 1077: inline-flex, gap 10px - Оставить заявку + arrow -->
			<a
				href="#contact"
				class="inline-flex items-center gap-2.5 text-[#191E39] text-[16.64px] font-normal leading-[18.31px] hover:text-accent transition-colors"
				data-layer="Frame 1077"
			>
				<span>Оставить заявку на дизайн</span>
				<ArrowRight class="w-[13.315px] h-[13.315px] shrink-0" />
			</a>
		</div>

		<!-- image-124: 573×333px - map -->
		<div
			class="relative w-full h-[250px] sm:h-[320px] lg:w-[573px] lg:h-[333px] lg:max-w-[573px]"
			data-layer="image 124"
		>
			<img
				src="/images/contacts/contact-map.jpg"
				alt="Расположение {contactData.company} на карте — {contactData.address.full}"
				class="w-full h-full object-cover"
				loading="lazy"
				fetchpriority="low"
			/>
		</div>
	</div>
</section>
