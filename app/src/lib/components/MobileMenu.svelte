<script lang="ts">
	import PersonOutline from './icons/PersonOutline.svelte';
	import FavoriteBorder from './icons/FavoriteBorder.svelte';
	import ShoppingCart from './icons/ShoppingCart.svelte';

	interface Props {
		open: boolean;
		onClose: () => void;
	}

	let { open, onClose }: Props = $props();

	const navLinks = [
		{ href: '/catalog', label: 'Каталог' },
		{ href: '/brands', label: 'Бренды' },
		{ href: '/complectation', label: 'Комплектация' },
		{ href: '/projects', label: 'Проекты' },
		{ href: '/about', label: 'О нас' },
		{ href: '/contacts', label: 'Контакты' }
	];
</script>

{#if open}
	<!-- Backdrop -->
	<button
		type="button"
		onclick={onClose}
		class="fixed inset-0 bg-black/30 z-40 lg:hidden"
		aria-label="Закрыть меню"
	></button>

	<!-- Slide-out panel -->
	<div
		class="fixed top-0 right-0 bottom-0 w-[var(--menu-width)] max-w-[85vw] bg-[var(--color-menu-bg)] font-[Inter] text-white z-50 shadow-xl lg:hidden flex flex-col"
		data-testid="mobile-menu"
		role="dialog"
		aria-label="Меню навигации"
	>
		<div class="flex justify-end p-5">
			<button
				type="button"
				onclick={onClose}
				class="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:text-accent transition-colors"
				aria-label="Закрыть"
			>
				<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
				</svg>
			</button>
		</div>
		<nav class="flex-1 pt-12 px-5 pb-10 flex flex-col gap-5">
			{#each navLinks as link}
				<a
					href={link.href}
					onclick={onClose}
					class="min-h-[44px] flex items-center text-white text-lg tracking-[var(--tracking-lg)] py-3 hover:text-accent transition-colors"
				>
					{link.label}
				</a>
			{/each}
		</nav>
		<div class="flex gap-4 px-5 py-4 border-t border-white/20">
			<button
				type="button"
				class="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:text-accent transition-colors"
				aria-label="Аккаунт"
			>
				<PersonOutline class="w-6 h-6" />
			</button>
			<button
				type="button"
				class="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:text-accent transition-colors"
				aria-label="Избранное"
			>
				<FavoriteBorder class="w-6 h-6" />
			</button>
			<button
				type="button"
				class="min-w-[44px] min-h-[44px] flex items-center justify-center text-white hover:text-accent transition-colors"
				aria-label="Корзина"
			>
				<ShoppingCart class="w-6 h-6" />
			</button>
		</div>
	</div>
{/if}
