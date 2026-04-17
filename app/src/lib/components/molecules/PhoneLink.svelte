<script lang="ts">
	import { getContext } from 'svelte';
	import { COPY_NOTICE, type CopyNoticeFn } from '$lib/copy-notice-context';
	import Phone from '$lib/components/icons/Phone.svelte';

	interface Props {
		display: string;
		tel: string;
		class?: string;
		showIcon?: boolean;
		iconClass?: string;
		dataLayer?: string;
	}

	let {
		display,
		tel,
		class: className = '',
		showIcon = true,
		iconClass = 'w-4 h-4 shrink-0',
		dataLayer = undefined
	}: Props = $props();

	const showCopyNotice = getContext<CopyNoticeFn | undefined>(COPY_NOTICE);

	function shouldCopyInsteadOfNavigate(): boolean {
		if (typeof window === 'undefined') return false;
		return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	}

	async function handleClick(e: MouseEvent) {
		if (!shouldCopyInsteadOfNavigate()) return;
		e.preventDefault();
		try {
			await navigator.clipboard.writeText(tel);
			showCopyNotice?.('Номер скопирован');
		} catch {
			showCopyNotice?.('Не удалось скопировать');
		}
	}
</script>

<a
	href={`tel:${tel}`}
	class="phone-contact-link {className}"
	data-layer={dataLayer}
	onclick={handleClick}
>
	{#if showIcon}
		<Phone class={iconClass} />
	{/if}
	<span>{display}</span>
</a>

<style>
	@media (hover: hover) and (pointer: fine) {
		a.phone-contact-link {
			cursor: copy;
		}
	}
</style>
