<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SectionHero from '$lib/components/SectionHero.svelte';
</script>

<svelte:head>
	<title>Политика конфиденциальности — Belledar</title>
	<meta name="description" content="Обработка персональных данных на сайте Belledar" />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header theme="light" />
	<main class="pt-[132px] lg:pt-[140px]">
		<SectionHero title="Конфиденциальность" subtitle="данные" />
		<div
			class="max-w-[720px] mx-auto px-5 lg:px-[30px] py-12 lg:py-20 text-[var(--color-primary-dark)] text-[16px] leading-[1.5] flex flex-col gap-6"
		>
			<p>
				Мы обрабатываем контакты и обращения, которые вы оставляете на сайте или в мессенджерах,
				чтобы связаться с вами по заказу и консультации.
			</p>
			<p>
				Данные не передаются третьим лицам, кроме случаев, необходимых для доставки и оплаты (службы
				доставки, банки) в объёме, нужном для исполнения заказа.
			</p>
			<p>Вы можете запросить уточнение или удаление своих контактных данных, обратившись к нам.</p>
		</div>
	</main>
	<Footer />
</div>
