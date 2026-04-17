<script lang="ts">
	import Logo from '$lib/components/ui/Logo.svelte';
	import PhoneLink from '$lib/components/molecules/PhoneLink.svelte';
	import { contactData } from '$lib/data/contacts';
	import { page } from '$app/stores';

	interface NavLink {
		name: string;
		href: string;
	}

	interface ContactActionFeedback {
		name?: string;
		phone?: string;
		email?: string | null;
		feedback?: string;
		error?: string;
		message?: string;
	}

	interface Props {
		enableForm?: boolean;
		categoryLinks?: NavLink[] | null;
		contactAction?: ContactActionFeedback | null;
	}

	let { enableForm = false, categoryLinks = null, contactAction = null }: Props = $props();

	const footerCategoryLinks = $derived(categoryLinks ?? $page?.data?.footerCategoryLinks ?? []);

	const currentYear = new Date().getFullYear();
	const formAction = $derived(($page?.url?.pathname ?? '') === '/contacts' ? '?/submit' : null);

	let consentClientError = $state('');

	const consentInvalid = $derived(Boolean(consentClientError || contactAction?.error === 'agreed'));

	function handleFooterPostSubmit(e: SubmitEvent) {
		const el = e.currentTarget;
		if (!(el instanceof HTMLFormElement)) return;
		consentClientError = '';
		const fd = new FormData(el);
		if (fd.get('agreed') !== 'on') {
			e.preventDefault();
			consentClientError = 'Подтвердите согласие с политикой конфиденциальности.';
		}
	}

	let nameInput = $state('');
	let phoneInput = $state('');
	let emailInput = $state('');
	let feedbackInput = $state('Заявка из футера сайта');

	$effect(() => {
		if (!contactAction) return;
		nameInput = contactAction.name ?? '';
		phoneInput = contactAction.phone ?? '';
		emailInput = contactAction.email ?? '';
		feedbackInput = contactAction.feedback ?? 'Заявка из футера сайта';
	});
</script>

<footer
	class="bg-[#191E39] text-white px-[var(--container-padding-x)] py-[var(--footer-padding)]"
	data-testid="footer"
	data-layer="footer"
>
	<div class="mx-auto w-full min-w-0 max-w-[var(--max-width-screen)]">
		<!-- Top: Logo, Menu, Categories, Contacts, Contact Form -->
		<div class="grid w-full min-w-0 grid-cols-1 gap-10 lg:grid-cols-5 lg:gap-8">
			<!-- Column 1: Logo -->
			<div class="min-w-0 w-[var(--logo-footer-width)] h-[var(--logo-footer-height)] shrink-0">
				<Logo variant="light" size="footer" class="w-full h-full" />
			</div>

			<!-- Column 2: Menu -->
			<div class="flex min-w-0 flex-col gap-4">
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
			<div class="flex min-w-0 flex-col gap-4">
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">
					Категории
				</h3>
				<nav class="flex flex-col gap-3">
					{#each footerCategoryLinks as item (item.href)}
						<a
							href={item.href}
							class="text-[rgba(255,255,255,0.5)] text-[12px] font-secondary hover:text-white transition-colors leading-[15.6px]"
							>{item.name}</a
						>
					{/each}
				</nav>
			</div>

			<!-- Column 4: Contacts -->
			<div class="flex min-w-0 flex-col gap-4">
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">Контакты</h3>
				<div class="flex flex-col gap-3">
					{#each contactData.phones as phone (phone.tel)}
						<PhoneLink
							display={phone.display}
							tel={phone.tel}
							class="inline-flex items-center gap-[5px] text-[rgba(255,255,255,0.5)] text-[12px] font-secondary leading-[15.6px] hover:text-white transition-colors"
						/>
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
			<div
				class="flex min-w-0 w-full flex-col gap-4 lg:w-full lg:max-w-[320px]"
				id="footer-contact-form"
				data-testid="form"
			>
				<h3 class="text-[16px] font-secondary font-normal text-white leading-[20.8px]">
					Связаться с нами
				</h3>
				{#if enableForm && formAction}
					<form
						method="POST"
						action={formAction}
						class="flex min-w-0 w-full flex-col gap-3"
						onsubmit={handleFooterPostSubmit}
					>
						{#if contactAction?.message && contactAction?.error && contactAction.error !== 'agreed'}
							<p role="alert" class="text-red-300 text-[12px] font-secondary leading-[15.6px]">
								{contactAction.message}
							</p>
						{/if}
						<input
							type="text"
							name="name"
							placeholder="Ваше имя"
							bind:value={nameInput}
							required
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input
							type="tel"
							name="phone"
							placeholder="Номер"
							bind:value={phoneInput}
							required
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input
							type="email"
							name="email"
							placeholder="E-mail"
							bind:value={emailInput}
							class="w-full bg-transparent border-0 border-b border-white rounded-none px-0 py-1 text-white text-[12px] font-secondary placeholder:text-[rgba(255,255,255,0.5)] focus:outline-none focus:border-[#c78c55] leading-[15.6px]"
						/>
						<input type="hidden" name="feedback" value={feedbackInput} />
						<label
							class="flex w-full min-w-0 cursor-pointer items-start gap-2 text-[12px] font-secondary leading-[15.6px] text-white"
						>
							<input
								type="checkbox"
								name="agreed"
								class="mt-0.5 h-4 w-4 shrink-0 accent-[#c78c55]"
								aria-invalid={consentInvalid}
								aria-describedby={consentInvalid ? 'footer-consent-hint' : undefined}
							/>
							<span class="min-w-0"
								>Нажимая «Отправить», я соглашаюсь с политикой конфиденциальности сайта.</span
							>
						</label>
						{#if consentClientError}
							<p
								id="footer-consent-hint"
								role="alert"
								class="text-red-300 text-[12px] font-secondary leading-[15.6px] -mt-1"
							>
								{consentClientError}
							</p>
						{:else if contactAction?.error === 'agreed' && contactAction?.message}
							<p
								id="footer-consent-hint"
								role="alert"
								class="text-red-300 text-[12px] font-secondary leading-[15.6px] -mt-1"
							>
								{contactAction.message}
							</p>
						{/if}
						<button
							type="submit"
							class="h-10 px-6 rounded bg-[#c78c55] text-white text-[14px] font-normal leading-[18.2px] hover:bg-[#b8845a] transition-colors"
						>
							Отправить
						</button>
					</form>
				{:else}
					<form class="flex min-w-0 w-full flex-col gap-3" onsubmit={(e) => e.preventDefault()}>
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
							class="flex w-full min-w-0 cursor-pointer items-start gap-2 text-[12px] font-secondary leading-[15.6px] text-white"
						>
							<input type="checkbox" class="mt-0.5 h-4 w-4 shrink-0 accent-[#c78c55]" />
							<span class="min-w-0">Согласен на обработку персональных данных</span>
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
			class="mt-10 flex flex-col flex-wrap gap-4 border-t border-[rgba(255,255,255,0.2)] pt-6 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between"
		>
			<p
				class="max-w-[442px] min-w-0 text-[12px] font-secondary leading-[15.6px] text-[rgba(255,255,255,0.5)]"
			>
				Белледар © {currentYear}<br />
				Внимание, копирование и использование фотоматериалов запрещено. Согласно Федерального закона №38-ФЗ
				«О Рекламе».
			</p>
			<a
				href="/privacy"
				class="min-w-0 shrink-0 text-[12px] font-secondary leading-[15.6px] text-[rgba(255,255,255,0.5)] transition-colors hover:text-white"
			>
				Политика конфиденциальности
			</a>
		</div>
	</div>
</footer>
