<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SectionHero from '$lib/components/SectionHero.svelte';
</script>

<svelte:head>
	<title>Доставка — Belledar</title>
	<meta name="description" content="Доставка мебели и декора Belledar по Москве и регионам" />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header theme="light" />
	<main class="pt-[132px] lg:pt-[140px]">
		<SectionHero title="Доставка" subtitle="логистика" />
		<div
			class="max-w-[720px] mx-auto px-5 lg:px-[30px] py-12 lg:py-20 text-[var(--color-primary-dark)] text-[16px] leading-[1.5] flex flex-col gap-6"
		>
			<p>
				Доставляем заказы по Москве и области в согласованные окна. Крупногабарит и сборка — по
				договорённости с менеджером.
			</p>
			<p>
				В регионы отправляем транспортными компаниями; страхование и упаковка рассчитываются
				отдельно. Точные сроки и стоимость фиксируем после комплектации заказа.
			</p>
			<p>Статус отгрузки можно уточнить по телефону или у персонального менеджера.</p>
		</div>
	</main>
	<Footer />
</div>
