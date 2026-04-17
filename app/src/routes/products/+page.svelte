<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<div class="w-full max-w-[var(--max-width-screen)] mx-auto px-4 py-8" data-testid="products-page">
	<h1 class="text-4xl font-bold mb-8">Products</h1>

	{#if data.products.length === 0}
		<p class="text-gray-500">No products found.</p>
	{:else}
		<div class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
			{#each data.products as product (product.id)}
				<a href={`/products/${product.slug}`} class="block">
					<article class="border rounded-lg p-4" data-testid="product-card">
						<img
							src={product.image}
							alt={product.name}
							class="w-full aspect-square object-cover rounded"
							loading="lazy"
						/>
						<h3 class="text-lg font-medium mt-2">{product.name}</h3>
						<p class="text-accent font-bold mt-1">{`$${product.price.toFixed(2)}`}</p>
					</article>
				</a>
			{/each}
		</div>
	{/if}
</div>
