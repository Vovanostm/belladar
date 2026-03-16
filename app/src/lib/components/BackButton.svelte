<script lang="ts">
	import ArrowUpRightDiagonal from '$lib/components/icons/ArrowUpRightDiagonal.svelte';

	interface Props {
		href?: string;
		text?: string;
	}

	let { href = '/', text = 'Вернуться на главную' }: Props = $props();
</script>

<div
	class="w-[1166px] mx-auto"
	style="padding-left: 116px; margin-top: 223px;"
	data-layer="back-button-container"
>
	<a
		{href}
		class="inline-flex items-center gap-2.5 px-5 py-4 bg-[#d9812b] text-white text-base font-normal font-['Onest'] leading-5 hover:bg-[#c77424] transition-colors"
		data-layer="back-button"
		data-testid="back-button"
	>
		{text}
		<div class="w-[15px] h-[15px]">
			<ArrowUpRightDiagonal class="w-full h-full text-white" />
		</div>
	</a>
</div>
