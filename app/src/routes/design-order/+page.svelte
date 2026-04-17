<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SectionHero from '$lib/components/SectionHero.svelte';
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';
</script>

<svelte:head>
	<title>Заказать дизайн — Belledar</title>
	<meta name="description" content="Интерьерный дизайн и комплектация от студии Belledar" />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header theme="light" />
	<main class="pt-[132px] lg:pt-[140px]">
		<SectionHero title="Дизайн интерьера" subtitle="под ключ" />
		<div
			class="max-w-[720px] mx-auto px-5 lg:px-[30px] py-12 lg:py-20 text-[var(--color-primary-dark)] text-[16px] leading-[1.5] flex flex-col gap-8"
		>
			<p>
				Расскажите о задаче: тип помещения, сроки и бюджет. Дизайнер предложит концепцию, подборку
				материалов и мебели из каталога и на заказ.
			</p>
			<p>
				Мы ведём проект от эскиза до расстановки — комплектация, доставка и монтаж согласуются
				отдельно.
			</p>
			<div class="flex flex-col sm:flex-row gap-4">
				<a
					href="/contacts"
					class="inline-flex items-center justify-center gap-2 px-6 py-4 bg-[var(--color-accent)] text-white no-underline hover:opacity-90 transition-opacity"
				>
					Оставить заявку
					<ArrowUpRightDiagonal class="w-4 h-4 shrink-0" />
				</a>
				<a
					href="/catalog"
					class="inline-flex items-center justify-center gap-2 px-6 py-4 border border-[var(--color-primary-dark)] text-[var(--color-primary-dark)] no-underline hover:bg-slate-50 transition-colors"
				>
					Смотреть каталог
					<ArrowUpRightDiagonal class="w-4 h-4 shrink-0" />
				</a>
			</div>
		</div>
	</main>
	<Footer />
</div>
