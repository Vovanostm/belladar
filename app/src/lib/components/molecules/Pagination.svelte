<script lang="ts">
	interface Props {
		baseUrl: string;
		currentPage: number;
		totalPages: number;
	}

	let { baseUrl, currentPage, totalPages }: Props = $props();

	function pageUrl(page: number): string {
		return page === 1 ? baseUrl : `${baseUrl}?page=${page}`;
	}

	const pages = $derived(Array.from({ length: totalPages }, (_, i) => i + 1));
</script>

{#if totalPages > 1}
	<nav class="inline-flex items-center gap-2" data-testid="pagination" aria-label="Pagination">
		{#if currentPage > 1}
			<a
				href={pageUrl(currentPage - 1)}
				class="text-slate-800 text-sm font-normal font-['Inter'] leading-5 hover:text-accent transition-colors"
				aria-label="Previous page"
			>
				←
			</a>
		{/if}

		{#each pages as page (page)}
			{#if page === currentPage}
				<span
					class="text-slate-800 text-sm font-semibold font-['Inter'] leading-5"
					aria-current="page"
				>
					{page}
				</span>
			{:else}
				<a
					href={pageUrl(page)}
					class="text-slate-800/70 text-sm font-normal font-['Inter'] leading-5 hover:text-accent transition-colors"
				>
					{page}
				</a>
			{/if}
		{/each}

		{#if currentPage < totalPages}
			<a
				href={pageUrl(currentPage + 1)}
				class="text-slate-800 text-sm font-normal font-['Inter'] leading-5 hover:text-accent transition-colors"
				aria-label="Next page"
			>
				→
			</a>
		{/if}
	</nav>
{/if}
