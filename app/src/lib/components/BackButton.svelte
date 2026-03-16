<script lang="ts">
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';

	interface Props {
		href?: string;
		text?: string;
	}

	let { href = '/', text = 'Вернуться на главную' }: Props = $props();
</script>

<div
	class="relative"
	style="margin-left: 136px; margin-top: 223px;"
	data-layer="back-button-container"
>
	<a
		{href}
		class="inline-flex items-center gap-2.5 px-5 py-4 bg-[#d9812b] text-white hover:bg-[#c77424] transition-colors"
		style="font-size: 16px; font-family: Onest; font-weight: 400; line-height: 20px;"
		data-layer="back-button"
		data-testid="back-button"
	>
		{text}
		<div class="w-[15px] h-[15px] shrink-0">
			<svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M0.832153 0.832031L14.1468 14.1467" stroke="white" stroke-width="1.66434" stroke-linecap="round" stroke-linejoin="round" />
				<path d="M14.1468 0.832031V14.1467H0.832153" stroke="white" stroke-width="1.66434" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</div>
	</a>
</div>
