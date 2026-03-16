<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';
	import BlogCard from '$lib/components/molecules/BlogCard.svelte';
	import { contactData } from '$lib/data/contacts';
	import Phone from '$lib/components/icons/Phone.svelte';

	const portfolioItems = [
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
				'Наша серийная разработка. Проектирование началось с 2018 года.Было разработано более 5 версий модели: с разным наполнением электрики, отделкой и размерами. Три откидных ящика со встроенными розетками для того, чтобы спрятать провода и три выдвижных ящика для документов.',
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

	const serviceDescription =
		'Узнаём, что вам нравится, как вы живёте и о чём мечтаете. Вы можете приехать в нашу студию, полистать каталоги, потрогать ткани, увидеть материалы вживую. Именно здесь рождается концепция вашего будущего пространства.\nНаши дизайнеры создают визуальное решение, подбирают мебель, декор и освещение, чтобы всё выглядело гармонично. Мы подскажем лучшие сочетания, предложим готовые идеи и покажем, как ваш интерьер будет выглядеть до начала работ.\nМы берём на себя комплектацию, доставку и монтаж — от первых эскизов до финальной расстановки подушек. Вы просто наслаждаетесь процессом и результатом. Красиво, спокойно, по-настоящему.';

	const blogPosts = [
		{
			id: '1',
			slug: 'interior-trends-2026',
			title: 'Тренды в интерьерном дизайне 2026',
			heroImage: '/images/blog/trend-2026.jpg',
			publishedAt: '01.03.2026'
		},
		{
			id: '2',
			slug: 'furniture-care',
			title: 'Как ухаживать за деревянной мебелью',
			heroImage: '/images/blog/furniture-care.jpg',
			publishedAt: '28.02.2026'
		},
		{
			id: '3',
			slug: 'color-psychology',
			title: 'Психология цвета в интерьере',
			heroImage: '/images/blog/color-psychology.jpg',
			publishedAt: '25.02.2026'
		}
	];
</script>

<div
	class="Complectation relative w-[1440px] min-h-[5100px] bg-white overflow-hidden mx-auto"
	data-layer="complectation"
	data-testid="complectation-page"
>
	<div
		data-layer="Frame 1044"
		class="Frame1044 w-[1440px] h-[805px] left-0 top-0 absolute overflow-hidden"
	>
		<img
			src="/images/hero-background.jpg"
			alt=""
			class="absolute inset-0 w-full h-full object-cover"
			loading="eager"
			fetchpriority="high"
		/>
		<div
			data-layer="Rectangle 1"
			class="Rectangle1 w-[1440px] h-[805px] left-0 top-0 absolute bg-black/20"
		></div>
		<div
			data-layer="Комплектация"
			class="left-[138px] top-[580px] absolute text-right justify-start text-white text-4xl font-normal font-[Inter] leading-10"
		>
			Комплектация
		</div>
		<div
			data-layer="Frame 1079"
			class="Frame1079 left-[138px] top-[642px] absolute inline-flex justify-start items-center gap-8"
		>
			<a
				href="/catalog"
				class="Frame1077 inline-flex justify-start items-center gap-2.5 text-white text-base font-normal font-[Onest] leading-5 no-underline hover:opacity-80 transition-opacity"
			>
				<span>Перейти в каталог</span>
				<ArrowUpRightDiagonal class="w-[15px] h-[15px] shrink-0" />
			</a>
			<a
				href="/design-order"
				class="Frame1078 inline-flex justify-start items-center gap-2.5 px-5 py-4 bg-[var(--color-accent)] text-white text-base font-normal font-[Onest] leading-5 no-underline hover:bg-[var(--color-accent-hover)] transition-colors"
			>
				<span>Заказать дизайн</span>
				<ArrowUpRightDiagonal class="w-[15px] h-[15px] shrink-0" />
			</a>
		</div>
		<div data-layer="Frame 1093" class="Frame1093 w-[1440px] left-0 top-0 absolute z-10">
			<Header theme="transparent" />
		</div>
	</div>

	<!-- Service hero: left column (title + description + button), right column (image) -->
	<div
		data-layer="Frame 125"
		class="Frame125 w-[572px] left-[138px] top-[899px] absolute inline-flex flex-col justify-start items-start gap-5"
	>
		<div class="Frame128 self-stretch inline-flex justify-start items-start gap-6">
			<h1
				data-layer="Комплектация объектов под ключ"
				class="flex-1 justify-start text-slate-800 text-4xl font-normal font-display leading-10"
			>
				Комплектация объектов<br />под ключ
			</h1>
		</div>
		<p
			data-layer="description"
			class="self-stretch justify-start text-slate-800 text-sm font-normal font-[Inter] leading-5 whitespace-pre-line"
		>
			{serviceDescription}
		</p>
		<a
			href="#contact"
			data-layer="Frame 1078"
			class="inline-flex justify-start items-center gap-2.5 px-5 py-4 bg-[var(--color-accent)] text-white text-base font-normal font-[Onest] leading-5 no-underline hover:bg-[var(--color-accent-hover)] transition-colors"
		>
			<span>Обсудить проект</span>
			<ArrowUpRightDiagonal class="w-[15px] h-[15px] shrink-0" />
		</a>
	</div>
	<img
		data-layer="Rectangle 2158"
		class="Rectangle2158 w-[572px] h-[495px] left-[730px] top-[899px] absolute object-cover bg-[var(--color-image-placeholder)]"
		src="/images/portfolio/project-1.png"
		alt="Комплектация объектов под ключ"
		loading="lazy"
	/>

	<!-- Portfolio section -->
	<div
		data-layer="Frame 1072"
		class="Frame1072 w-[1406px] h-[1437px] left-[19px] top-[1532px] absolute"
	>
		<h2
			data-layer="Наши проекты"
			class="left-[817px] top-0 absolute justify-start text-slate-800 text-7xl font-normal font-display leading-[80px]"
		>
			Наши проекты
		</h2>
		<p
			data-layer="портфолио"
			class="left-[2px] top-[34px] absolute justify-start text-neutral-300 text-3xl font-normal font-[Inter] leading-8"
		>
			портфолио
		</p>

		{#each portfolioItems as item, idx (item.title)}
			{@const topImage = 117 + idx * 448}
			{@const topContent = 117 + idx * 448}
			{@const topLink = idx === 2 ? 495 + idx * 448 : 495 + idx * 452}
			{@const topArrow = 453 + idx * 452}
			{@const contentWidth = idx === 2 ? 458 : 458}
			<img
				data-layer="Rectangle"
				class="w-[690px] h-96 left-[1px] absolute object-cover bg-[var(--color-image-placeholder)]"
				style="top: {topImage}px"
				src={item.imageSrc}
				alt={item.title}
				loading="lazy"
			/>
			<div
				data-layer="Frame content"
				class="left-[721px] absolute inline-flex flex-col justify-start items-start gap-6"
				style="top: {topContent}px; width: {contentWidth}px"
			>
				<h3 class="justify-start text-slate-800 text-3xl font-normal font-[Inter] leading-8">
					{item.title}
				</h3>
				<p
					class="self-stretch justify-start text-slate-800 text-base font-normal font-[Inter] leading-6"
				>
					{item.description}
				</p>
			</div>
			{#if item.link}
				<a
					href={item.link}
					data-layer="Посмотреть проект"
					class="left-[721px] absolute justify-start text-slate-800 text-xl font-normal font-[Inter] leading-6 no-underline hover:text-accent transition-colors"
					style="top: {topLink}px"
				>
					Посмотреть проект
				</a>
				<a
					href={item.link}
					class="left-[1318px] absolute text-slate-800 hover:text-accent transition-colors"
					style="top: {topArrow}px"
					aria-label="Посмотреть проект"
				>
					<ArrowUpRightDiagonal class="w-[63px] h-[63px]" />
				</a>
			{/if}
		{/each}

		<div
			data-layer="Line 5"
			class="Line5 w-[1400px] h-0 left-[1px] top-[93px] absolute border-b border-neutral-300"
		></div>
		<div
			data-layer="Line 6"
			class="Line6 w-[1400px] h-0 left-0 top-[541px] absolute border-b border-neutral-300"
		></div>
		<div
			data-layer="Line 8"
			class="Line8 w-[1400px] h-0 left-0 top-[989px] absolute border-b border-neutral-300"
		></div>
		<div
			data-layer="Line 9"
			class="Line9 w-[1400px] h-0 left-0 top-[1437px] absolute border-b border-neutral-300"
		></div>
	</div>

	<!-- Blog section: Frame 1110, top 3658px -->
	<div class="absolute left-[20px] top-[3658px] w-[1400px]" data-layer="Frame 1110">
		<div class="flex justify-between items-end mb-6">
			<div>
				<h2 class="text-slate-800 text-7xl font-normal font-['Zen_Antique'] leading-[80px]">
					Блог
				</h2>
				<p class="text-neutral-300 text-3xl font-normal font-['Inter'] leading-8 mt-2">
					актуальные новости
				</p>
			</div>
		</div>

		<div class="grid grid-cols-3 gap-5">
			{#each blogPosts as post (post.id)}
				<a href="/news/{post.slug}" class="block group">
					<BlogCard
						imageUrl={post.heroImage}
						imageAlt={post.title}
						date={post.publishedAt}
						title={post.title}
					/>
				</a>
			{/each}
		</div>
	</div>

	<!-- Contacts section -->
	<div data-layer="Frame 1109" class="Frame1109 w-[1165px] h-80 left-[138px] top-[4250px] absolute">
		<div
			data-layer="Frame 1068"
			class="Frame1068 w-[572px] left-0 top-0 absolute inline-flex flex-col justify-start items-start gap-10"
		>
			<h2
				data-layer="Контакты"
				class="justify-start text-slate-800 text-7xl font-normal font-display leading-[80px]"
			>
				Контакты
			</h2>
			<div
				data-layer="Frame 1067"
				class="Frame1067 w-64 flex flex-col justify-start items-start gap-5"
			>
				<p
					class="self-stretch justify-start text-neutral-300 text-3xl font-normal font-[Inter] leading-8"
				>
					{contactData.company}
				</p>
				<p class="justify-start text-slate-800 text-base font-semibold font-[Inter] leading-4">
					{contactData.address.full}
				</p>
				<p class="justify-start text-slate-800 text-base font-semibold font-[Inter] leading-4">
					{contactData.hours}
				</p>
			</div>
			<div data-layer="Frame 1040" class="Frame1040 inline-flex justify-start items-center gap-5">
				{#each contactData.phones as phone (phone.tel)}
					<a
						href={`tel:${phone.tel}`}
						class="py-2.5 rounded-[50px] flex justify-center items-center gap-[5px] text-slate-800 text-base font-normal leading-4 border border-slate-800 hover:text-accent hover:border-accent transition-colors no-underline"
					>
						<Phone class="w-4 h-4 shrink-0" />
						<span>{phone.display}</span>
					</a>
				{/each}
			</div>
			<a
				href="#contact"
				data-layer="Frame 1077"
				class="inline-flex justify-start items-center gap-2.5 text-slate-800 text-base font-normal font-[Onest] leading-5 no-underline hover:text-accent transition-colors"
			>
				<span>Оставить заявку на дизайн</span>
				<ArrowUpRightDiagonal class="w-[15px] h-[15px] shrink-0" />
			</a>
		</div>
		<img
			data-layer="image 124"
			class="Image124 w-[573px] h-80 left-[592px] top-0 absolute object-cover"
			src="/images/contacts/contact-map.jpg"
			alt="Расположение {contactData.company}"
			loading="lazy"
		/>
	</div>

	<!-- Footer -->
	<div
		id="contact"
		data-layer="footer"
		class="Footer w-[1440px] min-h-96 left-0 top-[4900px] absolute bg-[var(--color-footer-bg)]"
	>
		<Footer />
	</div>
</div>
