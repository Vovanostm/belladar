<script lang="ts">
	import Phone from './icons/Phone.svelte';
	import Search from './icons/Search.svelte';
	import Person from './icons/Person.svelte';
	import Heart from './icons/Heart.svelte';
	import Cart from './icons/Cart.svelte';
</script>

<header class="w-full">
	<!-- Top bar with phones and links -->
	<div class="bg-[#222] h-11 flex items-center px-5">
		<div class="flex gap-2.5">
			<div class="flex gap-1.5 items-center px-5 py-2.5 rounded-[50px]">
				<Phone class="w-4 h-4 text-[#b4b4b4]" />
				<p class="text-[#b4b4b4] text-xs font-normal tracking-[-0.24px] whitespace-nowrap">
					8 (985) 923 90 39
				</p>
			</div>
			<div class="flex gap-1.5 items-center px-5 py-2.5 rounded-[50px]">
				<Phone class="w-4 h-4 text-[#b4b4b4]" />
				<p class="text-[#b4b4b4] text-xs font-normal tracking-[-0.24px] whitespace-nowrap">
					8 (495) 923 90 39
				</p>
			</div>
		</div>
		<div class="flex-1 flex gap-5 items-center justify-end text-[#b4b4b4] text-xs font-normal tracking-[-0.24px]">
			<a href="/delivery" class="hover:text-white transition-colors">Доставка</a>
			<a href="/payment" class="hover:text-white transition-colors">Оплата</a>
			<a href="/blog" class="hover:text-white transition-colors">Блог</a>
		</div>
	</div>

	<!-- Main navigation bar -->
	<div class="h-[88px] flex items-center justify-between px-5 border-b border-gray-100">
		<!-- Logo -->
		<div class="h-[46px] w-[162px] flex items-center">
			<a href="/" class="text-2xl font-semibold text-[#1c1c1c]">BELLEDAR</a>
		</div>

		<!-- Search bar -->
		<div class="bg-[#f5f5f5] rounded-lg flex items-center gap-4 px-6 py-4 w-[423px]">
			<Search class="w-4 h-4 text-[#848484]" />
			<input
				type="text"
				placeholder="Поиск по каталогу"
				class="bg-transparent border-none outline-none text-[#848484] text-base tracking-[-0.34px] w-full placeholder:text-[#848484]"
			/>
		</div>

		<!-- Navigation and icons -->
		<div class="flex gap-10 items-center">
			<nav class="flex gap-5 items-center text-[#1c1c1c] text-base tracking-[-0.34px] font-normal">
				<a href="/catalog" class="hover:text-[#c78c55] transition-colors">Каталог</a>
				<a href="/furnishing" class="hover:text-[#c78c55] transition-colors">Комплектация</a>
				<a href="/projects" class="hover:text-[#c78c55] transition-colors">Проекты</a>
				<a href="/about" class="hover:text-[#c78c55] transition-colors">О нас</a>
				<a href="/contacts" class="hover:text-[#c78c55] transition-colors">Контакты</a>
			</nav>
			<div class="flex gap-2.5 items-center">
				<button class="w-6 h-6 text-[#1c1c1c] hover:text-[#c78c55] transition-colors" aria-label="Account">
					<Person class="w-full h-full" />
				</button>
				<button class="w-6 h-6 text-[#1c1c1c] hover:text-[#c78c55] transition-colors" aria-label="Favorites">
					<Heart class="w-full h-full" />
				</button>
				<button class="w-6 h-6 text-[#1c1c1c] hover:text-[#c78c55] transition-colors" aria-label="Cart">
					<Cart class="w-full h-full" />
				</button>
			</div>
		</div>
	</div>

	<!-- Promo banner -->
	<div class="bg-[#c78c55] h-11 flex items-center justify-center px-5">
		<p class="text-white text-xs font-normal tracking-[-0.24px] whitespace-nowrap">
			ЗАРЕГИСТРИРУЙТЕСЬ НА САЙТЕ И ПОЛУЧИТЕ СКИДКУ 10% НА ПЕРВУЮ ПОКУПКУ!
		</p>
	</div>
</header>

<style>
	:global(body) {
		font-family: 'Onest', sans-serif;
	}
</style>
