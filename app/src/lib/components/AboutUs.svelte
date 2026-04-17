<script lang="ts">
	import ArrowRight from './icons/ArrowRight.svelte';

	// Asset paths
	const imgAbout1 = '/images/about-image-1.jpg';
	const imgAbout2 = '/images/about-image-2.jpg';
	const imgPattern = '/images/about-pattern.png';

	const steps = [
		{
			id: '/01',
			title: 'Знакомство и вдохновение',
			description:
				'Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.',
			top: 280
		},
		{
			id: '/02',
			title: 'Проект и подбор',
			description:
				'Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.',
			top: 440
		},
		{
			id: '/03',
			title: 'Реализация и забота',
			description:
				'Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.',
			top: 600
		}
	];
</script>

<section data-testid="about-us" data-layer="Frame 1073" class="py-10 lg:py-20 px-5">
	<div class="max-w-[var(--max-width-screen)] mx-auto">
		<!-- Label + Heading -->
		<div class="mb-8 lg:mb-12">
			<p class="text-[#d3d3d3] text-base lg:text-[32px] font-[Inter] mb-2">о нас</p>
			<h2 class="text-[#191e39] text-2xl lg:text-[50px] font-[Zen_Antique] leading-tight">
				Белледар — студия мебели, декора и дизайна.
			</h2>
		</div>

		<!-- Two-column layout: Images left, Steps right (Desktop) -->
		<div class="flex flex-col lg:flex-row gap-8 lg:gap-12">
			<!-- Left column: Images (stacked on mobile, side-by-side on desktop) -->
			<div class="w-full lg:w-1/2 flex flex-col gap-6">
				<img
					src={imgAbout1}
					alt="О студии Белледар"
					class="w-full h-auto rounded-lg object-cover"
					loading="lazy"
				/>
				<div class="grid grid-cols-2 gap-4 lg:gap-6">
					<img
						src={imgAbout2}
						alt="Интерьер Белледар"
						class="w-full h-auto rounded-lg object-cover"
						loading="lazy"
					/>
					<img
						src={imgPattern}
						alt=""
						class="w-full h-auto object-cover"
						aria-hidden="true"
						loading="lazy"
					/>
				</div>
			</div>

			<!-- Right column: Steps -->
			<div class="w-full lg:w-1/2 flex flex-col gap-8 lg:gap-10">
				{#each steps as step (step.id)}
					<div class="flex flex-col gap-4">
						<div
							class="flex gap-4 lg:gap-6 items-start text-base lg:text-[20px] font-[Zen_Antique]"
						>
							<span class="text-[#d3d3d3] shrink-0">{step.id}</span>
							<h3 class="text-[#191e39] flex-1">{step.title}</h3>
						</div>
						<p class="text-[#191e39] text-sm lg:text-[14px] font-[Inter] leading-relaxed">
							{step.description}
						</p>
					</div>
				{/each}

				<!-- CTA -->
				<a
					href="/about"
					class="inline-flex items-center gap-4 text-[#191e39] text-base lg:text-[20px] font-[Inter] hover:text-accent transition-colors self-start"
				>
					<span>Узнать подробнее о студии</span>
					<ArrowRight class="w-4 h-4 shrink-0" />
				</a>
			</div>
		</div>
	</div>
</section>
