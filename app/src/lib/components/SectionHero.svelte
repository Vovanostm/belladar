<script lang="ts">
	interface Props {
		title: string;
		subtitle: string;
		backgroundImage?: string;
		size?: 'default' | 'large';
	}

	let {
		title,
		subtitle,
		backgroundImage = '/images/hero-background.jpg',
		size = 'default'
	}: Props = $props();
</script>

<section
	class="w-full max-w-[var(--max-width-screen)] h-96 relative overflow-hidden mx-auto"
	data-testid="section-hero"
	data-layer="section-hero"
>
	<div class="absolute inset-0">
		<img
			src={backgroundImage}
			alt=""
			class="absolute inset-0 w-full h-full object-cover"
			loading="eager"
			fetchpriority="high"
		/>
		<div
			class="absolute inset-0"
			style="background: linear-gradient(0deg, rgba(0, 0, 0, 0.3) 0%, rgba(0, 0, 0, 0.1) 100%);"
			aria-hidden="true"
		></div>
	</div>

	<div
		class="absolute left-5 right-5 top-20 z-10 flex flex-col gap-4 lg:left-[137px] lg:right-auto lg:top-[140px]"
	>
		<h1
			class={size === 'large'
				? "text-white text-7xl font-normal font-['Zen_Antique'] leading-[88px] tracking-[-1px]"
				: "text-white text-5xl font-normal font-['Zen_Antique'] leading-[56px] tracking-[-1px]"}
		>
			{title}
		</h1>
		<p
			class={size === 'large'
				? "text-neutral-300 text-3xl font-normal font-['Inter'] leading-8"
				: "text-white/90 text-xl font-normal font-['Inter'] leading-6"}
		>
			{subtitle}
		</p>
	</div>
</section>
