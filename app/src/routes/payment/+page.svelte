<script lang="ts">
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import SectionHero from '$lib/components/SectionHero.svelte';
</script>

<svelte:head>
	<title>Оплата — Belledar</title>
	<meta name="description" content="Способы оплаты заказов Belledar" />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header theme="light" />
	<main class="pt-[132px] lg:pt-[140px]">
		<SectionHero title="Оплата" subtitle="способы" />
		<div
			class="max-w-[720px] mx-auto px-5 lg:px-[30px] py-12 lg:py-20 text-[var(--color-primary-dark)] text-[16px] leading-[1.5] flex flex-col gap-6"
		>
			<p>Доступна оплата по счёту для юридических лиц и безналичный перевод для физических лиц.</p>
			<p>
				Для части позиций возможна поэтапная оплата: предоплата при заказе и остаток перед отгрузкой
				— условия согласуются в договоре или счёте.
			</p>
			<p>Реквизиты и назначение платежа высылает менеджер после подтверждения состава заказа.</p>
		</div>
	</main>
	<Footer />
</div>
