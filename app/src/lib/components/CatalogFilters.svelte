<script lang="ts">
	import { base } from '$app/paths';
	import FilterAlt from './icons/FilterAlt.svelte';

	interface Props {
		activeFilters: {
			category: string | null;
			brand: string | null;
			color: string | null;
			tags: string | null;
			sort: string;
		};
		brands: string[];
		colors: string[];
		tagsList: string[];
	}

	let { activeFilters, brands, colors, tagsList }: Props = $props();

	const sortOptions = [
		{ value: 'popularity', label: 'По популярности' },
		{ value: 'price_asc', label: 'По возрастанию цены' },
		{ value: 'price_desc', label: 'По убыванию цены' }
	];

	const updateFilter = (key: string, value: string | null) => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity -- progressive enhancement via full page reload
		const params = new URLSearchParams(window.location.search);
		if (value) {
			params.set(key, value);
		} else {
			params.delete(key);
		}
		const qs = params.toString();
		window.location.href = qs ? `${base}/catalog?${qs}` : `${base}/catalog`;
	};

	const clearFilters = () => {
		window.location.href = `${base}/catalog`;
	};
</script>

<div class="flex gap-2.5 items-center">
	<!-- Brand filter -->
	<select
		class="w-[266px] h-[100px] px-5 bg-stone-50 rounded text-slate-800 text-base font-normal font-['Inter']"
		value={activeFilters.brand || ''}
		onchange={(e) => updateFilter('brand', (e.currentTarget as HTMLSelectElement).value || null)}
	>
		<option value="">Бренд</option>
		{#each brands as brand (brand)}
			<option value={brand}>{brand}</option>
		{/each}
	</select>

	<!-- Category filter (placeholder, actual categories in carousel) -->
	<select
		class="w-[266px] h-[100px] px-5 bg-stone-50 rounded text-slate-800 text-base font-normal font-['Inter']"
		disabled
		aria-label={activeFilters.category ?? 'Мебель'}
	>
		<option>Мебель</option>
	</select>

	<!-- Color filter -->
	<select
		class="w-[266px] h-[100px] px-5 bg-stone-50 rounded text-slate-800 text-base font-normal font-['Inter']"
		value={activeFilters.color || ''}
		onchange={(e) => updateFilter('color', (e.currentTarget as HTMLSelectElement).value || null)}
	>
		<option value="">Цвет</option>
		{#each colors as color (color)}
			<option value={color}>{color}</option>
		{/each}
	</select>

	<!-- Tags filter -->
	<select
		class="w-[266px] h-[100px] px-5 bg-stone-50 rounded text-slate-800 text-base font-normal font-['Inter']"
		value={activeFilters.tags || ''}
		onchange={(e) => updateFilter('tags', (e.currentTarget as HTMLSelectElement).value || null)}
	>
		<option value="">Метки</option>
		{#each tagsList as tag (tag)}
			<option value={tag}>{tag}</option>
		{/each}
	</select>

	<!-- Sort dropdown -->
	<select
		class="w-[266px] h-[100px] px-5 bg-stone-50 rounded text-slate-800 text-base font-normal font-['Inter']"
		value={activeFilters.sort}
		onchange={(e) => updateFilter('sort', (e.currentTarget as HTMLSelectElement).value)}
	>
		{#each sortOptions as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>

	<!-- Clear filters button -->
	<button
		class="w-[266px] h-[100px] px-5 bg-stone-50 rounded inline-flex items-center justify-center gap-2.5 hover:bg-stone-100 transition-colors"
		onclick={clearFilters}
	>
		<FilterAlt class="w-6 h-6 text-slate-800" />
		<span class="text-slate-800 text-base font-normal font-['Inter']">Очистить фильтры</span>
	</button>
</div>
