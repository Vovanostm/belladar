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

<div class="flex flex-col gap-5 w-full">
	<div class="flex flex-col gap-4 pb-5 border-b">
		<h3 class="text-zinc-900 text-base lg:text-lg font-medium">Описание</h3>
		<p class="text-zinc-900/80 text-sm lg:text-base" class:line-clamp-3={!expandedDesc}>
			{description}
		</p>
		{#if description && description.length > 200}
			<button
				onclick={() => (expandedDesc = !expandedDesc)}
				class="text-orange-500 text-sm lg:text-base underline self-start"
			>
				{expandedDesc ? 'Свернуть' : 'Открыть полностью'}
			</button>
		{/if}
	</div>

	<div class="flex flex-col gap-4 pb-5 border-b">
		<h3 class="text-zinc-900 text-base lg:text-lg font-medium">Размеры</h3>
		{#each Object.entries(specs) as [key, value] (key)}
			<div class="flex justify-between gap-4">
				<span class="text-zinc-900/60 text-sm lg:text-base">{key}</span>
				<span class="text-zinc-900 text-sm lg:text-base text-right">{value}</span>
			</div>
		{/each}
	</div>

	{#if colors && colors.length > 0}
		<div class="flex flex-col gap-4 pb-5 border-b">
			<h3 class="text-zinc-900 text-base lg:text-lg font-medium">Цвета</h3>
			<div class="flex flex-wrap gap-4">
				{#each colors as color (color.name)}
					<div class="flex items-center gap-2">
						<div class="w-5 h-5 rounded-full" style="background-color: {color.value}"></div>
						<span class="text-zinc-900/80 text-xs lg:text-sm">{color.name}</span>
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div class="flex flex-col gap-4">
		<h3 class="text-zinc-900 text-base lg:text-lg font-medium">Общие</h3>
		{#if brand}
			<div class="flex justify-between gap-4">
				<span class="text-zinc-900/60 text-sm lg:text-base">Бренд</span>
				<span class="text-zinc-900 text-sm lg:text-base text-right">{brand}</span>
			</div>
		{/if}
		{#if article}
			<div class="flex justify-between gap-4">
				<span class="text-zinc-900/60 text-sm lg:text-base">Артикул</span>
				<span class="text-zinc-900 text-sm lg:text-base text-right">{article}</span>
			</div>
		{/if}
		{#if tags && tags.length > 0}
			<div class="flex justify-between gap-4">
				<span class="text-zinc-900/60 text-sm lg:text-base">Метки</span>
				<span class="text-zinc-900 text-sm lg:text-base text-right break-words"
					>{tags.join(', ')}</span
				>
			</div>
		{/if}
	</div>
</div>
