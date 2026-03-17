<script lang="ts">
	interface Props {
		images: string[];
		productName: string;
	}
	let { images, productName }: Props = $props();
	let activeIndex = $state(0);
</script>

<div class="flex flex-col gap-[23px] w-full">
	<div class="w-full aspect-square bg-zinc-100 rounded overflow-hidden">
		<img src={images[activeIndex]} alt={productName} class="w-full h-full object-cover" />
	</div>

	<div class="grid grid-cols-3 gap-[10px]">
		{#each images.slice(0, 3) as img, i (img)}
			<button
				onclick={() => (activeIndex = i)}
				class="w-full aspect-video overflow-hidden rounded"
				class:ring-2={i === activeIndex}
				class:ring-orange-500={i === activeIndex}
			>
				<img src={img} alt="" class="w-full h-full object-cover" />
			</button>
		{/each}
	</div>
</div>
