<script lang="ts">
	interface Props {
		value: number;
		min?: number;
		max?: number;
	}
	let { value = $bindable(1), min = 1, max = 99 }: Props = $props();
</script>

<div class="inline-flex items-center gap-4 px-4 py-2 border border-slate-300 rounded-lg">
	<button
		onclick={() => (value = Math.max(min, value - 1))}
		class="text-slate-800 text-base"
		disabled={value <= min}
	>
		−
	</button>
	<span class="text-slate-800 text-base w-8 text-center">{value}</span>
	<button
		onclick={() => (value = Math.min(max, value + 1))}
		class="text-slate-800 text-base"
		disabled={value >= max}
	>
		+
	</button>
</div>
