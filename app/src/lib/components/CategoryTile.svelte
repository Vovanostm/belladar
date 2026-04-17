<script lang="ts">
	import { base } from '$app/paths';
	import type { Category } from '$lib/server/bitrix24/types';

	interface Props {
		category: Category;
		active?: boolean;
	}

	let { category, active = false }: Props = $props();
</script>

<a
	href="{base}/catalog?category={category.id}"
	class="w-full min-h-[72px] h-[72px] lg:min-h-[100px] lg:h-[100px] rounded-[var(--radius-md)] flex items-center justify-center transition-colors duration-[var(--duration-normal)] ease-[var(--ease-default)] px-3 lg:px-4"
	class:bg-[var(--color-secondary)]={!active}
	class:bg-[var(--color-primary-dark)]={active}
>
	<div
		class="w-[72px] h-[72px] lg:w-24 lg:h-24 shrink-0 bg-[var(--color-image-bg)] rounded-[var(--radius-sm)] overflow-hidden flex items-center justify-center mr-3 lg:mr-4"
	>
		<span
			class="text-[length:var(--text-sm)] font-normal font-[family-name:var(--font-family-secondary)] text-[var(--color-placeholder-text)]"
		>
			{category.name.charAt(0)}
		</span>
	</div>

	<span
		class="text-[length:var(--text-base)] font-normal font-[family-name:var(--font-family-secondary)] leading-[var(--leading-relaxed)] tracking-[var(--tracking-xs)] transition-colors min-w-0 truncate"
		class:text-[var(--color-primary)]={!active}
		class:text-[var(--color-text-on-dark)]={active}
	>
		{category.name}
	</span>
</a>
