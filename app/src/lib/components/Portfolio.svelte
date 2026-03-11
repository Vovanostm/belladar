<script lang="ts">
	const projects = [
		{
			id: 1,
			image: '/images/portfolio-1.jpg',
			title: 'Интерьер загородного дома',
			description: 'Наша мебель разработана специально для рабочих пространств. Стулья имеют возможностью штабелирования и в два раза легче обычных школьных. Так же они имеют эластичную спинку и пружинят по высоте. Мы разработали модульные диваны и пуфы. С их помощью возможно составить многофункциональные композиции.'
		},
		{
			id: 2,
			image: '/images/portfolio-2.jpg',
			title: 'Уютная спальня в стиле ардеко',
			description: 'Наша серийная разработка. Проектирование началось с 2018 года.Было разработано более 5 версий модели: с разным наполнением электрики, отделкой и размерами. Три откидных ящика со встроенными розетками для того, чтобы спрятать провода и три выдвижных ящика для документов.'
		},
		{
			id: 3,
			image: '/images/portfolio-3.jpg',
			title: 'Галерея ковров «Art de Vivre»',
			description: 'Наши конструктора совместно с дизайнерами разрабатывают изделия от идеи до конечного результата. Комплексная отделка галереи ковров «Art De Vivre» где мы разработали стеновые панели со встроенным шкафом с подсветкой и электрикой, стол для работы менеджера, подиум для ковров с подсветкой.'
		}
	];
</script>

<section class="py-20 px-5 max-w-[1440px] mx-auto">
	<div class="mb-12">
		<div class="flex justify-between items-start mb-6">
			<p class="text-[#d3d3d3] text-[32px] font-normal tracking-[-1.28px]">портфолио</p>
			<h2 class="text-[#1c1c1c] text-[80px] font-normal tracking-[-1.6px] leading-none">
				Наши проекты
			</h2>
		</div>
		<div class="w-full h-px bg-[#e5e5e5]"></div>
	</div>

	<div class="space-y-0">
		{#each projects as project, index}
			<div class="border-b border-[#e5e5e5] py-12">
				<div class="grid grid-cols-2 gap-12 items-start">
					<!-- Project image -->
					<div class="relative">
						<img
							src={project.image}
							alt={project.title}
							class="w-full h-[400px] object-cover"
						/>
					</div>

					<!-- Project details -->
					<div class="space-y-6 pt-4">
						<h3 class="text-[#1c1c1c] text-[32px] font-normal tracking-[-0.96px] leading-none">
							{project.title}
						</h3>
						<p class="text-[#1c1c1c] text-base font-normal tracking-[-0.48px] leading-[1.1]">
							{project.description}
						</p>
						<a
							href="/projects/{project.id}"
							class="inline-flex items-center gap-2 text-[#1c1c1c] text-[20px] font-normal tracking-[-0.6px] leading-[1.1] hover:text-[#c78c55] transition-colors"
						>
							Посмотреть проект
							<svg class="w-[60px] h-[60px]" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
								<circle cx="30" cy="30" r="29" stroke="currentColor" stroke-width="2"/>
								<path d="M25 20L35 30L25 40" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</a>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>
