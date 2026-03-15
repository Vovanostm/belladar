<script lang="ts">
	import ArrowRight from '$lib/components/icons/ArrowRight.svelte';

	interface Props {
		text: string;
		href?: string;
		onclick?: () => void;
		class?: string;
	}

	let { text, href, onclick, class: className = '' }: Props = $props();
</script>

{#if href}
	<a
		{href}
		data-testid="link-with-arrow"
		class="inline-flex items-center gap-[10px] text-white text-[16.643px] font-[Onest] font-normal leading-[1.1] tracking-[-0.4993px] no-underline hover:opacity-80 transition-opacity {className}"
	>
		<span>{text}</span>
		<ArrowRight class="w-[13.315px] h-[13.315px] shrink-0" />
	</a>
{:else}
	<button
		type="button"
		{onclick}
		data-testid="link-with-arrow"
		class="inline-flex items-center gap-[10px] text-white text-[16.643px] font-[Onest] font-normal leading-[1.1] tracking-[-0.4993px] bg-transparent border-none cursor-pointer hover:opacity-80 transition-opacity {className}"
	>
		<span>{text}</span>
		<ArrowRight class="w-[13.315px] h-[13.315px] shrink-0" />
	</button>
{/if}
