<script lang="ts">
	interface Props {
		title: string;
		subtitle: string;
		backgroundImage?: string;
	}

	let { title, subtitle, backgroundImage = '/images/hero-background.jpg' }: Props = $props();
</script>

<section
	class="w-full max-w-[1440px] h-96 relative overflow-hidden mx-auto"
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

	<div class="absolute left-[137px] top-[140px] z-10 flex flex-col gap-2">
		<h1 class="text-white text-5xl font-normal font-['Zen_Antique'] leading-[50px] tracking-[-1px]">
			{title}
		</h1>
		<p class="text-white/90 text-xl font-normal font-['Inter'] leading-6">
			{subtitle}
		</p>
	</div>
</section>
