<script lang="ts">
	import Logo from '$lib/components/ui/Logo.svelte';
	import Phone from '$lib/components/icons/Phone.svelte';
	import { contactData } from '$lib/data/contacts';
	import { page } from '$app/stores';

	interface Props {
		enableForm?: boolean;
	}

	let { enableForm = false }: Props = $props();

	const currentYear = new Date().getFullYear();
	const formAction = $derived($page.url.pathname === '/contacts' ? '?/submit' : null);
</script>

<footer
	class="bg-[#191E39] text-white px-[var(--container-padding-x)] py-[var(--footer-padding)]"
	data-testid="footer"
	data-layer="footer"
>
	<div class="max-w-[var(--max-width-screen)] mx-auto">
		<!-- Top: Logo, Menu, Categories, Contacts, Contact Form -->
		<div class="grid grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-8">
			<!-- Column 1: Logo -->
			<div class="w-[var(--logo-footer-width)] h-[var(--logo-footer-height)] shrink-0">
				<Logo variant="light" size="footer" class="w-full h-full" />
			</div>

			<!-- Column 2: Menu -->
			<div class="flex flex-col gap-4">
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">Меню</h3>
				<nav class="flex flex-col gap-3">
					<a
						href="/"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Главная</a
					>
					<a
						href="/catalog"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Каталог</a
					>
					<a
						href="/projects"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Проекты</a
					>
					<a
						href="/about"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>О нас</a
					>
					<a
						href="/blog"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Блог</a
					>
					<a
						href="/contacts"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Контакты</a
					>
				</nav>
			</div>

			<!-- Column 3: Categories -->
			<div class="flex flex-col gap-4">
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">
					Категории
				</h3>
				<nav class="flex flex-col gap-3">
					<a
						href="/catalog/new"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Новинки</a
					>
					<a
						href="/catalog/coffee"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Кофе</a
					>
					<a
						href="/catalog/cosmetics"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Косметика</a
					>
					<a
						href="/catalog/fragrances"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Ароматы</a
					>
					<a
						href="/catalog/decor"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Декор</a
					>
					<a
						href="/catalog/tableware"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Посуда</a
					>
					<a
						href="/catalog/furniture"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Мебель</a
					>
					<a
						href="/catalog/repair"
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
						>Для ремонта</a
					>
				</nav>
			</div>

			<!-- Column 4: Contacts -->
			<div class="flex flex-col gap-4">
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">Контакты</h3>
				<div class="flex flex-col gap-3">
					{#each contactData.phones as phone (phone.tel)}
						<a
							href={`tel:${phone.tel}`}
							class="inline-flex items-center gap-[5px] text-[rgba(255,255,255,0.5)] text-[12px] font-secondary leading-[15.6px] hover:text-white transition-colors"
						>
							<Phone class="w-4 h-4 shrink-0" />
							<span>{phone.display}</span>
						</a>
					{/each}
					<a
						href={`mailto:${contactData.email}`}
						class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary leading-[15.6px] hover:text-white transition-colors"
					>
						{contactData.email}
					</a>
					<p class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary leading-[15.6px]">
						{contactData.address.full}
					</p>
					<p class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary leading-[15.6px]">
						{contactData.hours}
					</p>
				</div>
			</div>

			<!-- Column 5: Contact Form (HTML: fspan_35/36 placeholder rgba(255,255,255,0.5), line-14 border, frame-149 gap 12px) -->
			<div class="flex flex-col gap-4 w-full lg:w-[320px]" id="contact-form">
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">
					Связаться с нами
				</h3>
				{#if enableForm && formAction}
					<form method="POST" action={formAction} class="flex flex-col gap-3">
						<input
							type="text"
							name="name"
							placeholder="Ваше имя"
							required
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input
							type="tel"
							name="phone"
							placeholder="Номер"
							required
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input
							type="email"
							name="email"
							placeholder="E-mail"
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<label
							class="inline-flex items-start gap-2 text-white text-[12px] font-secondary cursor-pointer leading-[15.6px]"
						>
							<input
								type="checkbox"
								name="agreed"
								class="mt-0.5 w-4 h-4 shrink-0 accent-[#c78c55]"
								required
							/>
							<span
								>Нажимая кнопку «Отправить» я соглашаюсь с политикой конфиденциальности сайта</span
							>
						</label>
						<button
							type="submit"
							class="h-10 px-6 rounded bg-[#c78c55] text-white text-[14px] font-normal leading-[18.2px] hover:bg-[#b8845a] transition-colors"
						>
							Отправить
						</button>
					</form>
				{:else}
					<form class="flex flex-col gap-3" onsubmit={(e) => e.preventDefault()}>
						<input
							type="text"
							placeholder="Ваше имя"
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input
							type="tel"
							placeholder="Номер"
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input
							type="email"
							placeholder="E-mail"
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<label
							class="inline-flex items-start gap-2 text-white text-[12px] font-secondary cursor-pointer leading-[15.6px]"
						>
							<input type="checkbox" class="mt-0.5 w-4 h-4 shrink-0 accent-[#c78c55]" required />
							<span>Согласен на обработку персональных данных</span>
						</label>
						<button
							type="submit"
							class="h-10 px-6 rounded bg-[#c78c55] text-white text-[14px] font-normal leading-[18.2px] hover:bg-[#b8845a] transition-colors"
						>
							Отправить
						</button>
					</form>
				{/if}
			</div>
		</div>

		<!-- Bottom: copyright + legal, policy link (HTML: f02538-_span, fspan_20) -->
		<div
			class="mt-10 pt-6 border-t border-[rgba(255,255,255,0.2)] flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center"
		>
			<p
				class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary leading-[15.6px] max-w-[442px]"
			>
				Белледар © {currentYear}<br />
				Внимание, копирование и использование фотоматериалов запрещено. Согласно Федерального закона №38-ФЗ
				«О Рекламе».
			</p>
			<a
				href="/privacy"
				class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors shrink-0 leading-[15.6px]"
			>
				Политика конфиденциальности
			</a>
		</div>
	</div>
</footer>
