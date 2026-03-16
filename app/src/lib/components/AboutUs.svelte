<script lang="ts">
	import CanvasSection from '$lib/components/layout/CanvasSection.svelte';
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

<CanvasSection height={833}>
	<section
		data-testid="about-us"
		data-layer="Frame 1073"
		class="relative w-full h-full max-w-[1402px] mx-auto"
	>
		<!-- Sublabel: "о нас" at (1px, 0) - Inter 32px #d3d3d3 -->
		<p
			class="absolute left-px top-0 text-[#d3d3d3] text-[32px] font-normal leading-none whitespace-nowrap"
			style="font-family: 'Inter', system-ui, sans-serif;"
		>
			о нас
		</p>

		<!-- Heading at (473px, 6px) width 927px - Zen Antique 50px #191e39 -->
		<h2
			class="absolute left-[473px] top-[6px] w-[927px] text-[#191e39] text-[50px] font-normal leading-none whitespace-pre-wrap"
			style="font-family: 'Zen Antique', serif;"
		>
			Белледар — студия мебели, декора и дизайна.
		</h2>

		<!-- Left Image: 453×496px at (0, 279px) - Figma nodeId 1:693 -->
		<div class="absolute left-0 top-[279px] w-[453px] h-[496px]">
			<img
				src={imgAbout1}
				alt="О студии Белледар"
				class="absolute inset-0 w-full h-full object-cover rounded-[9px]"
				loading="lazy"
				fetchpriority="low"
			/>
		</div>

		<!-- Pattern background: 453×588px at (947px, 151px) - Figma nodeId 1:692 -->
		<div class="absolute left-[947px] top-[151px] w-[453px] h-[588px]">
			<img
				src={imgPattern}
				alt=""
				class="absolute inset-0 w-full h-full object-cover"
				aria-hidden="true"
				loading="lazy"
				fetchpriority="low"
			/>
		</div>

		<!-- Right Image: 453×248px at (947px, 279px) - Figma nodeId 1:694 -->
		<div class="absolute left-[947px] top-[279px] w-[453px] h-[248px]">
			<img
				src={imgAbout2}
				alt="Интерьер Белледар"
				class="absolute inset-0 w-full h-full object-cover rounded-[9px]"
				loading="lazy"
				fetchpriority="low"
			/>
		</div>

		<!-- Steps: positioned at (473px, Y) with width 460px -->
		{#each steps as step (step.id)}
			<div
				class="absolute left-[473px] w-[460px] flex flex-col gap-[20px] items-start"
				style="top: {step.top}px;"
			>
				<!-- Step number and title row - Zen Antique 20px -->
				<div class="flex gap-[24px] items-start leading-none text-[20px] w-full" style="font-family: 'Zen Antique', serif;">
					<span
						class="text-[#d3d3d3] font-normal shrink-0 whitespace-nowrap"
					>
						{step.id}
					</span>
					<h3
						class="flex-1 text-[#191e39] font-normal"
					>
						{step.title}
					</h3>
				</div>

				<!-- Step description - Inter 14px line-height 1.4 -->
				<p
					class="text-[#191e39] text-[14px] font-normal w-full"
					style="font-family: 'Inter', system-ui, sans-serif; line-height: 1.4;"
				>
					{step.description}
				</p>
			</div>
		{/each}

		<!-- CTA at (1108px, 753px) - Inter 20px tracking -0.6px -->
		<a
			href="/about"
			class="absolute left-[1108px] top-[753px] inline-flex items-center gap-[20px] text-[#191e39] text-[20px] font-normal tracking-[-0.6px] hover:opacity-80 transition-opacity whitespace-nowrap"
			style="font-family: 'Inter', system-ui, sans-serif; line-height: 1.1;"
		>
			<span>Узнать подробнее о студии</span>
			<ArrowRight class="w-4 h-4 shrink-0" />
		</a>
	</section>
</CanvasSection>
