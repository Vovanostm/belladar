<script lang="ts">
	interface Props {
		open: boolean;
		message: string;
	}
	let { open, message }: Props = $props();
</script>

{#if open}
	<div
		role="status"
		aria-live="polite"
		class="pointer-events-none fixed bottom-6 left-1/2 z-[100] max-w-[min(90vw,320px)] -translate-x-1/2 rounded-lg bg-[var(--color-primary-dark)] px-4 py-3 text-center text-sm text-white shadow-lg"
	>
		{message}
	</div>
{/if}
