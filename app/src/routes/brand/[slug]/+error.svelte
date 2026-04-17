<script lang="ts">
	import { page } from '$app/stores';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
</script>

<Header />

<main class="w-full max-w-[var(--max-width-screen)] mx-auto px-4 py-40 text-center">
	<h1 class="text-5xl font-normal font-['Zen_Antique'] mb-6">Бренд не найден</h1>
	<p class="text-slate-800/60 text-lg mb-8">
		К сожалению, бренд «{$page.params.slug}» не существует или был удален.
	</p>
	<a href="/brands" class="inline-block px-8 py-4 bg-slate-800 text-white rounded-lg">
		Вернуться к брендам
	</a>
</main>

<Footer />
