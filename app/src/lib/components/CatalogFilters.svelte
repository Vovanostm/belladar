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
		categories: { id: string; name: string }[];
	}

	let { activeFilters, brands, colors, tagsList, categories }: Props = $props();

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
</script>

<div
	class="flex flex-nowrap lg:flex-wrap gap-[var(--space-filter-gap)] lg:gap-2.5 items-stretch overflow-x-auto lg:overflow-visible scrollbar-hide -mx-[var(--container-padding-x)] px-[var(--container-padding-x)] lg:mx-0 lg:px-0 snap-x snap-mandatory lg:snap-none pb-0.5 lg:pb-0"
>
	<!-- Brand filter -->
	<select
		class="shrink-0 snap-start w-[min(266px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-[266px] min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[var(--color-secondary)] rounded-[var(--radius-md)] text-[var(--color-primary)] text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)] border-0 cursor-pointer"
		value={activeFilters.brand || ''}
		onchange={(e) => updateFilter('brand', (e.currentTarget as HTMLSelectElement).value || null)}
	>
		<option value="">Бренд</option>
		{#each brands as brand (brand)}
			<option value={brand}>{brand}</option>
		{/each}
	</select>

	<!-- Category filter -->
	<select
		class="shrink-0 snap-start w-[min(266px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-[266px] min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[var(--color-secondary)] rounded-[var(--radius-md)] text-[var(--color-primary)] text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)] border-0 cursor-pointer"
		value={activeFilters.category ?? ''}
		onchange={(e) => updateFilter('category', (e.currentTarget as HTMLSelectElement).value || null)}
	>
		<option value="">Все категории</option>
		{#each categories as category (category.id)}
			<option value={category.id}>{category.name}</option>
		{/each}
	</select>

	<!-- Color filter -->
	<select
		class="shrink-0 snap-start w-[min(266px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-[266px] min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[var(--color-secondary)] rounded-[var(--radius-md)] text-[var(--color-primary)] text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)] border-0 cursor-pointer"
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
		class="shrink-0 snap-start w-[min(266px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-[266px] min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[var(--color-secondary)] rounded-[var(--radius-md)] text-[var(--color-primary)] text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)] border-0 cursor-pointer"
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
		class="shrink-0 snap-start w-[min(266px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-[266px] min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[var(--color-secondary)] rounded-[var(--radius-md)] text-[var(--color-primary)] text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)] border-0 cursor-pointer"
		value={activeFilters.sort}
		onchange={(e) => updateFilter('sort', (e.currentTarget as HTMLSelectElement).value)}
	>
		{#each sortOptions as option (option.value)}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>

	<!-- Clear filters link (progressive enhancement: works without JS) -->
	<a
		href={`${base}/catalog`}
		class="shrink-0 snap-start w-[min(266px,calc(100vw-2*var(--container-padding-x)-24px))] lg:w-[266px] min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[var(--color-secondary)] rounded-[var(--radius-md)] inline-flex items-center justify-center gap-2.5 text-[var(--color-primary)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-default)] hover:bg-[var(--color-placeholder-hover)]"
	>
		<FilterAlt class="w-6 h-6 shrink-0 text-[var(--color-primary)]" />
		<span
			class="text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)]"
		>
			Очистить фильтры
		</span>
	</a>
</div>
