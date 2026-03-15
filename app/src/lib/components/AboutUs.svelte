<script lang="ts">
	// Asset manifest: about-image-1.jpg, about-image-2.jpg, about-pattern.png
	const imgAbout1 = '/images/about-image-1.jpg';
	const imgAbout2 = '/images/about-image-2.jpg';

	const steps = [
		{
			id: '01',
			title: 'Знакомство и вдохновение',
			description:
				'Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.'
		},
		{
			id: '02',
			title: 'Проект и подбор',
			description:
				'Наши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.'
		},
		{
			id: '03',
			title: 'Реализация и забота',
			description:
				'Мы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.'
		}
	];
</script>

<section
	data-testid="about-us"
	data-layer="Frame 1073"
	class="relative w-full max-w-[1402px] mx-auto px-[var(--container-padding-x)] py-[var(--section-padding-y-fluid)]"
>
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
		<!-- Left: Large image -->
		<img
			src={imgAbout1}
			alt="О студии Белледар"
			class="w-full h-auto object-cover rounded-[var(--radius-card)]"
			loading="lazy"
			fetchpriority="low"
		/>

		<!-- Right: Content column -->
		<div class="flex flex-col gap-8">
			<!-- Section label and heading -->
			<div class="flex flex-col gap-2">
				<span
					class="text-[var(--color-mid-gray)] text-[var(--text-xl)] font-[var(--font-family-secondary)] font-normal leading-8"
				>
					о нас
				</span>
				<h2
					class="text-[var(--color-primary-dark)] text-[var(--text-4xl)] lg:text-[50px] font-[var(--font-family-display)] font-normal leading-[50px]"
				>
					Белледар — студия мебели, декора и дизайна.
				</h2>
			</div>

			<!-- Three columns of steps (horizontal on desktop) -->
			<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
				{#each steps as step (step.id)}
					<div class="flex flex-col gap-3">
						<div class="flex items-start gap-2">
							<span
								class="text-[var(--color-mid-gray)] text-[var(--text-lg)] font-[var(--font-family-display)] font-normal leading-5 shrink-0"
							>
								{step.id}
							</span>
							<h3
								class="text-[var(--color-primary-dark)] text-[var(--text-lg)] font-[var(--font-family-display)] font-normal leading-5"
							>
								{step.title}
							</h3>
						</div>
						<p
							class="text-[var(--color-primary-dark)] text-[var(--text-base)] font-[var(--font-family-secondary)] font-normal leading-[19.6px]"
						>
							{step.description}
						</p>
					</div>
				{/each}
			</div>

			<!-- CTA -->
			<a
				href="/about"
				class="inline-flex items-center gap-5 text-[var(--color-primary-dark)] text-[var(--text-lg)] font-[var(--font-family-secondary)] font-normal leading-[22px] hover:opacity-80 transition-opacity w-fit"
			>
				<span>Узнать подробнее о студии</span>
				<span
					class="w-4 h-4 border-2 border-[var(--color-primary-dark)] rounded-sm shrink-0"
					aria-hidden="true"
				></span>
			</a>
		</div>
	</div>

	<!-- Bottom row: second image (desktop only) -->
	<div class="hidden lg:block mt-8">
		<img
			src={imgAbout2}
			alt="Интерьер студии"
			class="w-full max-w-[453px] h-auto object-cover rounded-[var(--radius-card)]"
			loading="lazy"
			fetchpriority="low"
		/>
	</div>
</section>
