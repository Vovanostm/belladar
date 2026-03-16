<script lang="ts">
	interface Props {
		slug: string;
		name: string;
		logo?: string;
		productCount: number;
	}

	let { slug, name, logo, productCount }: Props = $props();
</script>

<a
	href="/brand/{slug}"
	class="w-80 inline-flex flex-col justify-start items-start gap-2 group"
	data-testid="brand-card"
>
	{#if logo}
		<div
			class="w-[120px] h-[120px] shrink-0 overflow-hidden bg-neutral-100 rounded flex items-center justify-center"
		>
			<img
				src={logo}
				alt={name}
				class="max-w-full max-h-full object-contain group-hover:opacity-90 transition-opacity"
				loading="lazy"
			/>
		</div>
	{/if}
	<div class="text-slate-800 text-base font-normal font-['Onest'] leading-4">{name}</div>
	{#if productCount > 0}
		<div class="text-zinc-500 text-xs font-normal font-['Inter'] leading-4">
			{productCount}
			{productCount === 1 ? 'товар' : productCount < 5 ? 'товара' : 'товаров'}
		</div>
	{/if}
</a>
