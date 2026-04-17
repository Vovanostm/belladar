<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.project.title} — Belledar</title>
	<meta name="description" content={data.project.lead} />
</svelte:head>

<div class="min-h-screen bg-white">
	<Header theme="light" />
	<main class="pt-[132px] lg:pt-[140px]">
		<section
			class="w-full max-w-[var(--max-width-screen)] mx-auto px-[var(--container-padding-x)] py-[var(--section-padding-y-fluid)]"
		>
			<a
				href="/projects"
				class="text-sm text-slate-800/60 hover:text-[var(--color-accent)] transition-colors no-underline mb-8 inline-block"
				>← Проекты</a
			>
			<h1
				class="font-display text-[clamp(32px,6vw,64px)] font-normal text-[var(--color-primary-dark)] leading-tight mb-6"
			>
				{data.project.title}
			</h1>
			<p
				class="text-lg lg:text-xl text-[var(--color-primary-dark)]/80 max-w-[720px] leading-relaxed mb-10"
			>
				{data.project.lead}
			</p>
			<img
				src={data.project.imageSrc}
				alt=""
				class="w-full max-w-[690px] h-[220px] sm:h-[300px] xl:h-[400px] object-cover bg-[var(--color-image-placeholder)] mb-12"
				loading="eager"
			/>
			<div
				class="flex flex-col gap-6 max-w-[720px] text-[16px] leading-[1.4] tracking-[-0.48px] text-[var(--color-primary-dark)]"
			>
				{#each data.project.paragraphs as para (para)}
					<p>{para}</p>
				{/each}
			</div>
		</section>
	</main>
	<Footer />
</div>
