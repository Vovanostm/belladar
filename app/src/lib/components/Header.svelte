<script lang="ts">
	import Logo from '$lib/components/ui/Logo.svelte';
	import Search from '$lib/components/icons/Search.svelte';
	import PersonOutline from '$lib/components/icons/PersonOutline.svelte';
	import FavoriteBorder from '$lib/components/icons/FavoriteBorder.svelte';
	import ShoppingCart from '$lib/components/icons/ShoppingCart.svelte';
	import Hamburger from '$lib/components/icons/Hamburger.svelte';
	import Phone from '$lib/components/icons/Phone.svelte';
	import MobileMenu from '$lib/components/MobileMenu.svelte';

	interface Props {
		/** Theme variant for light/dark backgrounds. */
		theme?: 'light' | 'dark' | 'transparent';
		/** Additional CSS classes. */
		class?: string;
	}

	let { theme = 'transparent', class: className = '' }: Props = $props();

	let mobileMenuOpen = $state(false);

	function toggleMobileMenu() {
		mobileMenuOpen = !mobileMenuOpen;
	}

	function closeMobileMenu() {
		mobileMenuOpen = false;
	}

	const navItems = [
		{ label: 'Каталог', href: '/catalog' },
		{ label: 'Бренды', href: '/brands' },
		{ label: 'Комплектация', href: '/complectation' },
		{ label: 'Проекты', href: '/projects' },
		{ label: 'О нас', href: '/about' },
		{ label: 'Контакты', href: '/contacts' }
	];

	const textColor = $derived(theme === 'light' ? 'text-[var(--color-primary)]' : 'text-white');
	const linkColor = $derived(
		theme === 'light' ? 'text-[var(--color-primary)]/70' : 'text-white/70'
	);
	const bgClass = $derived(
		theme === 'light'
			? 'bg-white'
			: theme === 'transparent'
				? 'bg-transparent'
				: 'bg-[var(--color-primary-dark)]'
	);
</script>

<!-- Frame 1093: header_01 (top bar) + line-34 + header_02 (main nav) -->
<header
	class="absolute left-0 top-0 w-full max-w-[var(--max-width-screen)] flex flex-col z-30 {className}"
	data-testid="header"
	data-layer="Frame 1093"
>
	<!-- header_01: Top bar (44px) - phones + utility links -->
	<div
		data-layer="header"
		class="header_01 h-11 px-5 overflow-hidden inline-flex justify-start items-center {bgClass}"
	>
		<!-- Frame 1040: Phone numbers -->
		<div data-layer="Frame 1040" class="frame-1040_01 flex justify-start items-center gap-[10px]">
			<div class="frame-21_01 flex items-center gap-2">
				<Phone class="w-4 h-4 shrink-0 opacity-70" />
				<span class="text-xs font-[Inter] font-normal leading-3 {linkColor}">8 (985) 923 90 39</span
				>
			</div>
			<div class="frame-22_01 flex items-center gap-2">
				<Phone class="w-4 h-4 shrink-0 opacity-70" />
				<span class="text-xs font-[Inter] font-normal leading-3 {linkColor}">8 (495) 923 90 39</span
				>
			</div>
		</div>
		<!-- Frame 1041: Utility links (flex-1, justify-end, gap 20px) -->
		<div data-layer="Frame 1041" class="frame-1041 flex-1 flex justify-end items-center gap-5">
			<a
				href="/delivery"
				class="text-xs font-[Inter] font-normal leading-3 {linkColor} hover:text-accent transition-colors no-underline"
				>Доставка</a
			>
			<a
				href="/payment"
				class="text-xs font-[Inter] font-normal leading-3 {linkColor} hover:text-accent transition-colors no-underline"
				>Оплата</a
			>
			<a
				href="/blog"
				class="text-xs font-[Inter] font-normal leading-3 {linkColor} hover:text-accent transition-colors no-underline"
				>Блог</a
			>
		</div>
	</div>

	<!-- Line 34: Divider (HTML: height 0, outline 1px rgba(255,255,255,0.2)) -->
	<div data-layer="Line 34" class="line-34 self-stretch h-0 border-t border-white/20"></div>

	<!-- header_02: Main nav (88px) - logo, nav, icons -->
	<div
		data-layer="header"
		class="header_02 h-[88px] px-5 overflow-hidden inline-flex justify-between items-center bg-transparent"
	>
		<div class="flex items-center gap-4">
			<!-- Mobile menu toggle -->
			<button
				type="button"
				onclick={toggleMobileMenu}
				class="lg:hidden flex items-center justify-center w-10 h-10 bg-transparent border-none cursor-pointer {textColor} hover:text-accent transition-colors"
				aria-label="Открыть меню"
				aria-expanded={mobileMenuOpen}
			>
				<Hamburger class="w-6 h-6" />
			</button>
			<a href="/" class="shrink-0 flex items-center no-underline" aria-label="Belledar - Home">
				<Logo
					variant={theme === 'light' ? 'dark' : 'light'}
					size="header"
					class="w-[162px] h-[46px]"
				/>
			</a>
		</div>

		<!-- Desktop nav -->
		<nav class="hidden lg:flex items-center gap-5">
			{#each navItems as item (item.href)}
				<a
					href={item.href}
					class="text-[16px] font-[Inter] font-normal leading-4 no-underline hover:text-accent transition-colors {textColor}"
				>
					{item.label}
				</a>
			{/each}
		</nav>

		<!-- Action icons -->
		<div class="flex items-center gap-5 {textColor}">
			<button
				type="button"
				class="flex items-center justify-center w-6 h-6 bg-transparent border-none cursor-pointer hover:text-accent transition-colors"
				aria-label="Поиск"
			>
				<Search class="w-6 h-6" />
			</button>
			<button
				type="button"
				class="flex items-center justify-center w-6 h-6 bg-transparent border-none cursor-pointer hover:text-accent transition-colors"
				aria-label="Аккаунт"
			>
				<PersonOutline class="w-6 h-6" />
			</button>
			<button
				type="button"
				class="flex items-center justify-center w-6 h-6 bg-transparent border-none cursor-pointer hover:text-accent transition-colors"
				aria-label="Избранное"
			>
				<FavoriteBorder class="w-6 h-6" />
			</button>
			<button
				type="button"
				class="flex items-center justify-center w-6 h-6 bg-transparent border-none cursor-pointer hover:text-accent transition-colors"
				aria-label="Корзина"
			>
				<ShoppingCart class="w-6 h-6" />
			</button>
		</div>
	</div>
</header>

<MobileMenu open={mobileMenuOpen} onClose={closeMobileMenu} />
