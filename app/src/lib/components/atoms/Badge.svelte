<script lang="ts">
	interface Props {
		/** Badge label (e.g. category name). */
		label: string;
		/** Optional CSS class for styling. */
		class?: string;
	}

	let { label, class: className = '' }: Props = $props();
</script>

<span
	class="inline-block font-secondary text-category-label-fluid leading-[1.1] text-primary-dark {className}"
	role="status"
>
	{label}
</span>
