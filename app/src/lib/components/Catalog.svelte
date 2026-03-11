<script lang="ts">
	const products = [
		{ id: 1, category: 'Комоды', article: 'арт.2061', name: 'Комод фабрика Vittorio Grifoni', price: '400 000 ₽' },
		{ id: 2, category: 'Комоды', article: 'арт.2061', name: 'Комод фабрика Vittorio Grifoni', price: '400 000 ₽' },
		{ id: 3, category: 'Комоды', article: 'арт.2061', name: 'Комод фабрика Vittorio Grifoni', price: '400 000 ₽' }
	];

	const categories = [
		'Тумбы', 'Столы', 'Диваны', 'Шкафы', 'Стулья',
		'Кресла', 'Кровати', 'Для ванной', 'Прочее'
	];
</script>

<section class="py-20 px-5 max-w-[1440px] mx-auto">
	<!-- Section header -->
	<div class="mb-12">
		<div class="flex justify-between items-start mb-6">
			<h2 class="text-[#1c1c1c] text-[80px] font-normal tracking-[-1.6px] leading-none">
				Каталог
			</h2>
			<p class="text-[#d3d3d3] text-[32px] font-normal tracking-[-1.28px]">категории</p>
		</div>
		<div class="w-full h-px bg-[#e5e5e5]"></div>
	</div>

	<!-- Categories grid -->
	<div class="mb-16">
		<p class="text-[#d3d3d3] text-[32px] font-normal tracking-[-1.28px] mb-8">категории</p>
		<div class="grid grid-cols-5 gap-8">
			{#each categories as category}
				<a
					href="/catalog/{category.toLowerCase()}"
					class="text-[#d3d3d3] text-[32px] font-normal tracking-[-1.28px] hover:text-[#1c1c1c] transition-colors"
				>
					{category}
				</a>
			{/each}
		</div>
	</div>

	<!-- Products grid -->
	<div class="mb-16">
		<div class="flex items-center gap-5 mb-8">
			<p class="text-[#d3d3d3] text-[32px] font-normal tracking-[-1.28px]">
				Мебель VITTORIO GRIFONI
			</p>
			<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
				<path d="M9 6L15 12L9 18" stroke="#d3d3d3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
			</svg>
		</div>
		<div class="w-full h-px bg-[#e5e5e5] mb-12"></div>

		<div class="grid grid-cols-3 gap-5">
			{#each products as product}
				<a href="/product/{product.id}" class="group">
					<div class="space-y-2.5">
						<div class="bg-[#ececec] h-[454px] w-full group-hover:bg-[#e0e0e0] transition-colors"></div>
						<div class="space-y-4">
							<div class="flex justify-between items-center text-xs tracking-[-0.36px] leading-[1.1]">
								<p class="text-[#1c1c1c]">{product.category}</p>
								<p class="text-[#a5a5a5]">{product.article}</p>
							</div>
							<p class="text-[#1c1c1c] text-base font-semibold tracking-[-0.48px] leading-[1.1]">
								{product.name}
							</p>
							<p class="text-[#1c1c1c] text-base font-normal tracking-[-0.48px] leading-[1.1]">
								{product.price}
							</p>
						</div>
					</div>
				</a>
			{/each}
		</div>
	</div>
</section>
