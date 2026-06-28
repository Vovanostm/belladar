<script lang="ts">
	import { base } from '$app/paths';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import FilterAlt from './icons/FilterAlt.svelte';

	type OptionValue = string | { id: string; name: string } | { value: string; label: string };

	interface FilterChip {
		key: string;
		label: string;
		options?: OptionValue[];
		isClear?: boolean;
	}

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

	// Filter chips as per Figma y:419
	const filterChips: FilterChip[] = [
		{ key: 'brand', label: 'Бренд', options: brands },
		{ key: 'category', label: 'Мебель', options: categories },
		{ key: 'color', label: 'Цвет', options: colors },
		{ key: 'tags', label: 'Метки', options: tagsList },
		{ key: 'sort', label: 'По популярности', options: sortOptions },
		{ key: 'clear', label: 'Очистить фильтры', isClear: true }
	];

	let expandedChip = $state<string | null>(null);

	const isChipActive = (key: string) => {
		if (key === 'brand') return !!activeFilters.brand;
		if (key === 'category') return !!activeFilters.category;
		if (key === 'color') return !!activeFilters.color;
		if (key === 'tags') return !!activeFilters.tags;
		if (key === 'sort') return activeFilters.sort !== 'popularity';
		return false;
	};

	const toggleChip = (key: string) => {
		expandedChip = expandedChip === key ? null : key;
	};

	const getOptionValue = (option: OptionValue): string => {
		if (typeof option === 'string') return option;
		if ('value' in option) return option.value;
		if ('id' in option) return option.id;
		return String(option);
	};

	const getOptionLabel = (option: OptionValue): string => {
		if (typeof option === 'string') return option;
		if ('label' in option) return option.label;
		if ('name' in option) return option.name;
		return String(option);
	};

	const updateFilter = (key: string, value: string | null) => {
		const params = new SvelteURLSearchParams(window.location.search);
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
	class="flex flex-nowrap lg:flex-wrap gap-2.5 items-stretch overflow-x-auto lg:overflow-visible scrollbar-hide -mx-[var(--container-padding-x)] px-[var(--container-padding-x)] lg:mx-0 lg:px-0 snap-x snap-mandatory lg:snap-none pb-0.5 lg:pb-0"
>
	{#each filterChips as chip (chip.key)}
		{@const isActive = isChipActive(chip.key)}
		{@const isExpanded = expandedChip === chip.key}
		{@const isClear = chip.isClear}

		<div class="relative shrink-0 snap-start">
			{#if isClear}
				<a
					href={`${base}/catalog`}
					class="flex items-center justify-center gap-2.5 min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 bg-[#f5f5f5] rounded-[var(--radius-md)] text-[var(--color-primary)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-default)] hover:bg-[#e5e5e5]"
				>
					<FilterAlt class="w-6 h-6 shrink-0 text-[var(--color-primary)]" />
					<span
						class="text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)]"
					>
						{chip.label}
					</span>
				</a>
			{:else}
				<button
					type="button"
					onclick={() => toggleChip(chip.key)}
					class="flex items-center justify-center gap-2.5 min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] px-5 rounded-[var(--radius-md)] transition-colors duration-[var(--duration-normal)] ease-[var(--ease-default)]"
					class:bg-[#f35613]={isActive}
					class:text-white={isActive}
					class:bg-[var(--color-secondary)]={!isActive}
					class:text-[var(--color-primary)]={!isActive}
					class:hover:bg-[var(--color-placeholder-hover)]={!isActive}
				>
					<span
						class="text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] tracking-[var(--tracking-xs)]"
					>
						{chip.label}
					</span>
				</button>

				{#if isExpanded && chip.options && Array.isArray(chip.options)}
					<div
						class="absolute top-full left-0 mt-2 z-50 bg-white rounded-[var(--radius-md)] shadow-lg border border-[var(--color-placeholder)] min-w-[200px] max-h-[300px] overflow-y-auto"
					>
						{#each chip.options as option, idx (getOptionValue(option) + idx)}
							<button
								type="button"
								class="w-full px-4 py-3 text-left text-[var(--color-primary)] hover:bg-[var(--color-placeholder)] transition-colors"
								onclick={() => {
									updateFilter(chip.key, getOptionValue(option));
								}}
							>
								{getOptionLabel(option)}
							</button>
						{/each}
					</div>
				{/if}
			{/if}
		</div>
	{/each}
</div>
