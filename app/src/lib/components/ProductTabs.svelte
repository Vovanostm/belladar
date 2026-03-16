<script lang="ts">
	interface Props {
		description?: string;
		specs: Record<string, string>;
		colors?: Array<{ name: string; value: string }>;
		brand?: string;
		article?: string;
		tags?: string[];
	}
	let { description, specs, colors, brand, article, tags }: Props = $props();
	let expandedDesc = $state(false);
</script>

<div class="flex flex-col gap-5 w-[650px]">
	<div class="flex flex-col gap-4 pb-5 border-b">
		<h3 class="text-zinc-900 text-base font-medium">Описание</h3>
		<p class="text-zinc-900/80 text-sm" class:line-clamp-3={!expandedDesc}>
			{description}
		</p>
		{#if description && description.length > 200}
			<button
				onclick={() => (expandedDesc = !expandedDesc)}
				class="text-orange-500 text-sm underline"
			>
				{expandedDesc ? 'Свернуть' : 'Открыть полностью'}
			</button>
		{/if}
	</div>

	<div class="flex flex-col gap-4 pb-5 border-b">
		<h3 class="text-zinc-900 text-base font-medium">Размеры</h3>
		{#each Object.entries(specs) as [key, value]}
			<div class="flex justify-between">
				<span class="text-zinc-900/60 text-sm">{key}</span>
				<span class="text-zinc-900 text-sm">{value}</span>
			</div>
		{/each}
	</div>

	{#if colors && colors.length > 0}
		<div class="flex flex-col gap-4 pb-5 border-b">
			<h3 class="text-zinc-900 text-base font-medium">Цвета</h3>
			<div class="flex gap-4">
				{#each colors as color}
					<div class="flex items-center gap-2">
						<div class="w-5 h-5 rounded-full" style="background-color: {color.value}"></div>
						<span class="text-zinc-900/80 text-xs">{color.name}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div class="flex flex-col gap-4">
		<h3 class="text-zinc-900 text-base font-medium">Общие</h3>
		{#if brand}
			<div class="flex justify-between">
				<span class="text-zinc-900/60 text-sm">Бренд</span>
				<span class="text-zinc-900 text-sm">{brand}</span>
			</div>
		{/if}
		{#if article}
			<div class="flex justify-between">
				<span class="text-zinc-900/60 text-sm">Артикул</span>
				<span class="text-zinc-900 text-sm">{article}</span>
			</div>
		{/if}
		{#if tags && tags.length > 0}
			<div class="flex justify-between">
				<span class="text-zinc-900/60 text-sm">Метки</span>
				<span class="text-zinc-900 text-sm">{tags.join(', ')}</span>
			</div>
		{/if}
	</div>
</div>
