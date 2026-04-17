<script lang="ts">
	interface PortfolioItem {
		title: string;
		description: string;
		imageSrc: string;
		link?: string;
	}

	const portfolioItems: PortfolioItem[] = [
		{
			title: 'Интерьер загородного дома',
			description:
				'Наша мебель разработана специально для рабочих пространств. Стулья имеют возможностью штабелирования и в два раза легче обычных школьных. Так же они имеют эластичную спинку и пружинят по высоте. Мы разработали модульные диваны и пуфы. С их помощью возможно составить многофункциональные композиции.',
			imageSrc: '/images/portfolio/project-1.png',
			link: '/projects/interior-country-house'
		},
		{
			title: 'Уютная спальня в стиле ардеко',
			description:
				'Наша серийная разработка. Проектирование началось с 2018 года. Было разработано более 5 версий модели: с разным наполнением электрики, отделкой и размерами. Три откидных ящика со встроенными розетками для того, чтобы спрятать провода и три выдвижных ящика для документов.',
			imageSrc: '/images/portfolio/project-2.png',
			link: '/projects/bedroom-artdeco'
		},
		{
			title: 'Галерея ковров «Art de Vivre»',
			description:
				'Наши конструктора совместно с дизайнерами разрабатывают изделия от идеи до конечного результата. Комплексная отделка галереи ковров «Art De Vivre» где мы разработали стеновые панели со встроенным шкафом с подсветкой и электрикой, стол для работы менеджера, подиум для ковров с подсветкой.',
			imageSrc: '/images/portfolio/project-3.png',
			link: '/projects/art-de-vivre'
		}
	];
</script>

<section
	class="w-full px-[var(--container-padding-x)] py-[var(--section-padding-y-fluid)]"
	data-testid="portfolio"
>
	<div class="mx-auto w-full max-w-[var(--max-width-screen)]">
		<!-- Section headings: Figma 1:648 title right, 1:649 label left -->
		<div class="mb-12 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
			<p
				class="text-base lg:text-[32px] font-[Inter] font-normal leading-[1] text-[var(--color-mid-gray)]"
			>
				портфолио
			</p>
			<h2
				class="font-display font-normal leading-[1] text-[var(--color-primary-dark)] md:text-right text-[80px]"
			>
				Наши проекты
			</h2>
		</div>

		<!-- Projects: 2-column grid [Image 690px] [Text 458px] per Figma Frame 1:647 -->
		<div class="flex flex-col">
			<!-- Divider above first card: Figma 1:665, 24px gap -->
			<div class="h-px w-full border-b border-[var(--color-divider)] mb-6" aria-hidden="true"></div>

			{#each portfolioItems as item, idx (item.title)}
				<!-- Horizontal divider: Figma 1:665-1:668, 24px gap -->
				{#if idx > 0}
					<div class="h-px w-full border-b border-[var(--color-divider)]" aria-hidden="true"></div>
				{/if}

				<!-- Project row: Figma absolute positioning - Card 3 text is 506px! -->
				<div
					class="relative grid grid-cols-1 gap-6 items-start py-6 first:pt-0"
					class:xl:grid-cols-[690px_458px]={idx !== 2}
					class:xl:grid-cols-[690px_506px]={idx === 2}
					class:xl:gap-[30px]={true}
				>
					<!-- Column 1: Image - Figma 1:662, 1:663, 1:664 -->
					<img
						src={item.imageSrc}
						alt={item.title}
						class="w-full max-w-[690px] h-[220px] sm:h-[300px] xl:h-[400px] object-cover bg-[var(--color-image-placeholder)]"
						loading="lazy"
					/>

					<!-- Column 2: Text block with arrow - Figma 1:650, 1:653, 1:656 -->
					<div class="relative flex flex-col gap-6">
						<!-- Title: Figma 1:651 (447px), 1:654 (500px), 1:657 (471px→473px for rendering) - 32px Inter, leading-none -->
						<h3
							class="text-xl lg:text-[32px] font-[Inter] font-normal leading-[1] text-[var(--color-primary-dark)] w-full"
							class:xl:w-[447px]={idx === 0}
							class:xl:w-[500px]={idx === 1}
							class:xl:w-[473px]={idx === 2}
						>
							{item.title}
						</h3>
						<!-- Description: Figma 1:652, 1:655, 1:658 - 16px, tracking -0.48px, leading 1.4 -->
						<p
							class="text-[16px] font-[Inter] font-normal leading-[1.4] tracking-[-0.48px] text-[var(--color-primary-dark)]"
						>
							{item.description}
						</p>
						<!-- CTA text: Figma 1:659-1:661 - 20px, x=721px (left-aligned in text column) -->
						{#if item.link}
							<a
								href={item.link}
								class="text-[20px] font-[Inter] font-normal leading-[1.1] text-[var(--color-primary-dark)] no-underline hover:text-[var(--color-accent)] transition-colors"
							>
								Посмотреть проект
							</a>
						{/if}

						<!-- Arrow icon: Figma 1:669, 1:672, 1:675 - diagonal arrow (↗) 20×20px -->
						{#if item.link}
							<a
								href={item.link}
								class="absolute right-0 bottom-0 xl:right-0 group"
								aria-label="View project"
							>
								<svg
									class="h-5 w-5 shrink-0 text-[var(--color-primary-dark)] group-hover:text-[var(--color-accent)] transition-colors"
									viewBox="0 0 62.1667 62.1667"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M1 1L61.1667 61.1667"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									/>
									<path
										d="M61.1667 1V61.1667H1"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									/>
								</svg>
							</a>
						{/if}
					</div>
				</div>
			{/each}

			<!-- Divider below last card: Figma 1:668 at y=1437 -->
			<div class="h-px w-full border-b border-[var(--color-divider)] mt-6" aria-hidden="true"></div>
		</div>
	</div>
</section>
