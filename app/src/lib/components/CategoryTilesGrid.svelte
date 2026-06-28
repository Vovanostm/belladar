<script lang="ts">
	import { base } from '$app/paths';
	import type { Category } from '$lib/server/bitrix24/types';

	interface Props {
		categories: Category[];
		activeCategoryId?: number | string | null;
	}

	let { categories: _categories, activeCategoryId = null }: Props = $props();
	void _categories;

	// Figma categories at y:281 (left to right order)
	const categoryNames = [
		'Библиотеки',
		'Кровати',
		'Письменные столы',
		'Торшер',
		'Этажерки',
		'Книжные шкафы',
		'Шкафы',
		'Буфеты',
		'Бары',
		'Витрины',
		'Гостиные',
		'Диваны',
		'Зеркала'
	];

	const displayCategories = $derived(
		categoryNames.map((name, index) => ({
			id: index + 1,
			name,
			displayName: name,
			isActive: activeCategoryId !== null && index + 1 === Number(activeCategoryId),
			isHighlighted: name === 'Этажерки'
		}))
	);
</script>

<div class="w-full overflow-x-auto">
	<!-- Horizontal row: 13 categories, each 98x98px with text below -->
	<div class="flex gap-5 min-w-max">
		{#each displayCategories as category (category.id)}
			<div class="flex flex-col items-center gap-2">
				<a
					href="{base}/catalog?category={category.id}"
					class="w-[98px] h-[98px] bg-[var(--color-placeholder)] block overflow-hidden"
					class:ring-2={category.isActive}
					class:ring-[#f35613]={category.isActive}
				>
					<div class="w-full h-full flex items-center justify-center">
						<span class="text-[40px] opacity-30">
							{category.displayName.charAt(0)}
						</span>
					</div>
				</a>
				<span
					class="w-[98px] text-[10px] font-normal font-[family-name:var(--font-family-secondary)] text-center whitespace-nowrap"
					class:text-[#ff7e2a]={category.isHighlighted && !category.isActive}
					class:text-[#191e39]={!category.isHighlighted || category.isActive}
				>
					{category.displayName}
				</span>
			</div>
		{/each}
	</div>
</div>
