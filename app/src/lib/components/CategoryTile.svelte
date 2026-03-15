<script lang="ts">
	import type { Category } from '$lib/server/bitrix24/types';

	interface Props {
		category: Category;
		active?: boolean;
	}

	let { category, active = false }: Props = $props();
</script>

<a
	href="/catalog?category={category.id}"
	class="w-[266px] h-[100px] rounded flex items-center justify-center transition-all shrink-0"
	class:bg-stone-50={!active}
	class:bg-neutral-800={active}
>
	<div class="w-24 h-24 bg-zinc-100 rounded overflow-hidden flex items-center justify-center mr-4">
		<span class="text-zinc-400 text-xs font-['Inter']">
			{category.name.charAt(0)}
		</span>
	</div>

	<span
		class="text-base font-normal font-['Inter'] leading-4 transition-colors"
		class:text-slate-800={!active}
		class:text-white={active}
	>
		{category.name}
	</span>
</a>
