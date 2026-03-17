<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ArrowDownRight from '$lib/components/icons/ArrowDownRight.svelte';
	import Phone from '$lib/components/icons/Phone.svelte';
	import { contactData } from '$lib/data/contacts';
</script>

<svelte:head>
	<title>О нас - Belledar</title>
</svelte:head>

<Header theme="light" />

<main class="min-h-screen">
	<section
		class="bg-white max-w-[1165px] mx-auto px-5 lg:px-[var(--container-padding-x)] pt-[183px] pb-[98px]"
	>
		<h1
			class="text-slate-800 text-[clamp(32px,8vw,72px)] font-normal leading-tight mb-[67px]"
			style="font-family: 'Zen Antique', serif"
		>
			О нас
		</h1>

		<p
			class="max-w-[1164px] text-slate-800 text-sm font-normal leading-5"
			style="font-family: 'Inter', system-ui, sans-serif"
		>
			Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию,
			полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается
			концепция вашего будущего пространства.<br />
			Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело
			гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет
			выглядеть до начала работ.<br />
			Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек.
			Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.
		</p>

		<a
			href="/catalog"
			class="mt-[98px] inline-flex items-center gap-2.5 px-5 py-4 bg-orange-500 text-white text-base font-normal leading-5 hover:bg-orange-600 transition-colors"
			style="font-family: 'Onest', system-ui, sans-serif"
		>
			Перейти в каталог
			<ArrowDownRight class="w-[15px] h-[15px] shrink-0" />
		</a>
	</section>

	<section
		class="bg-white max-w-[1165px] mx-auto px-5 lg:px-[var(--container-padding-x)] pt-[80px] pb-[100px]"
	>
		<div class="flex flex-col lg:flex-row gap-[27px] w-full">
			<div class="flex flex-col gap-10 w-full lg:w-[572px] lg:shrink-0">
				<h2
					class="text-slate-800 text-[clamp(40px,10vw,80px)] font-normal leading-tight"
					style="font-family: 'Zen Antique', serif"
				>
					Контакты
				</h2>

				<div class="flex flex-col gap-5 w-full max-w-[269px]">
					<p
						class="text-neutral-300 text-base lg:text-[32px] font-normal leading-tight"
						style="font-family: 'Inter', system-ui, sans-serif"
					>
						{contactData.company}
					</p>
					<p
						class="text-slate-800 text-base font-semibold leading-4"
						style="font-family: 'Inter', system-ui, sans-serif"
					>
						{contactData.address.full}
					</p>
					<p
						class="text-slate-800 text-base font-semibold leading-4"
						style="font-family: 'Inter', system-ui, sans-serif"
					>
						{contactData.hours}
					</p>
				</div>

				<div class="flex flex-wrap items-center gap-5">
					{#each contactData.phones as phone (phone.tel)}
						<a
							href={`tel:${phone.tel}`}
							class="flex items-center gap-[5px] py-2.5 rounded-[50px] outline outline-1 outline-slate-800 outline-offset-[-1px] text-slate-800 text-base font-normal leading-4 hover:text-accent hover:outline-accent transition-colors"
							style="font-family: 'Inter', system-ui, sans-serif"
						>
							<Phone class="w-4 h-4 shrink-0" />
							<span>{phone.display}</span>
						</a>
					{/each}
				</div>

				<a
					href="/contacts"
					class="inline-flex items-center gap-2.5 text-slate-800 text-base font-normal leading-5 hover:text-accent transition-colors"
					style="font-family: 'Onest', system-ui, sans-serif"
				>
					Оставить заявку на дизайн
					<ArrowDownRight class="w-[15px] h-[15px] shrink-0" />
				</a>
			</div>

			<div class="relative w-full h-[250px] sm:h-[320px] lg:w-[573px] lg:h-[333px] lg:shrink-0">
				<img
					src="https://placehold.co/573x333"
					alt="Студия BELLEDAR"
					class="w-full h-full object-cover"
					loading="lazy"
				/>
			</div>
		</div>
	</section>
</main>

<Footer />
