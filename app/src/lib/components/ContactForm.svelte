<script lang="ts">
	import { enhance } from '$app/forms';

	interface ContactFormData {
		name: string;
		phone: string;
		email: string;
		feedback: string;
		agreed: boolean;
	}

	interface ContactActionFeedback {
		name?: string;
		phone?: string;
		email?: string | null;
		feedback?: string;
		error?: string;
		message?: string;
	}

	type ContactFieldError = Partial<
		Record<'name' | 'phone' | 'email' | 'feedback' | 'agreed', string>
	>;

	interface Props {
		initialErrors?: ContactFieldError;
		actionData?: ContactActionFeedback | null;
	}

	let { initialErrors = {}, actionData = null }: Props = $props();

	const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	const MAX_FEEDBACK_LEN = 4000;

	let formData = $state<ContactFormData>({
		name: '',
		phone: '',
		email: '',
		feedback: '',
		agreed: false
	});
	let errors = $state<ContactFieldError>({});
	let submitMessage = $state('');

	$effect(() => {
		if (Object.keys(initialErrors).length === 0) return;
		errors = { ...initialErrors };
	});

	$effect(() => {
		if (!actionData) return;
		formData.name = actionData.name ?? '';
		formData.phone = actionData.phone ?? '';
		formData.email = actionData.email ?? '';
		formData.feedback = actionData.feedback ?? '';
		if (!actionData.error || !actionData.message) return;
		if (actionData.error === 'server') {
			submitMessage = actionData.message;
			return;
		}
		errors = {
			...errors,
			[actionData.error]: actionData.message
		};
	});

	function validate(): boolean {
		const next: ContactFieldError = {};
		submitMessage = '';

		if (!formData.name.trim()) {
			next.name = 'Укажите имя.';
		}
		if (!formData.phone.trim()) {
			next.phone = 'Укажите телефон.';
		}
		if (formData.email.trim() && !EMAIL_REGEX.test(formData.email.trim())) {
			next.email = 'Укажите корректный адрес электронной почты.';
		}
		if (!formData.feedback.trim()) {
			next.feedback = 'Введите сообщение.';
		}
		if (formData.feedback.trim().length > MAX_FEEDBACK_LEN) {
			next.feedback = `Сообщение — не более ${MAX_FEEDBACK_LEN} символов.`;
		}
		if (!formData.agreed) {
			next.agreed = 'Подтвердите согласие с политикой конфиденциальности.';
		}

		errors = next;
		return Object.keys(next).length === 0;
	}

	function handleSubmit(event: SubmitEvent): void {
		if (!validate()) {
			event.preventDefault();
		}
	}
</script>

<section
	id="contact-form"
	class="mx-auto w-full min-w-0 max-w-[var(--max-width-screen)] px-[var(--container-padding-x)] py-[var(--section-padding-y-fluid)]"
	data-testid="contact-form-section"
>
	<form
		id="contact-form-submit"
		method="POST"
		action="?/submit"
		use:enhance
		onsubmit={handleSubmit}
		class="mx-auto flex min-w-0 w-full max-w-[572px] flex-col gap-6"
		data-testid="contact-form"
	>
		<h2
			class="font-display text-primary-dark text-[clamp(40px,10vw,80px)] sm:text-h1-fluid font-normal leading-none tracking-6xl mb-2"
		>
			Оставить заявку
		</h2>

		{#if submitMessage}
			<p role="alert" class="text-sm text-[var(--color-error)]">{submitMessage}</p>
		{/if}

		<div class="flex flex-col gap-1">
			<label for="contact-name" class="text-primary-dark text-sm font-medium">Имя</label>
			<input
				id="contact-name"
				name="name"
				type="text"
				bind:value={formData.name}
				placeholder="Ваше имя"
				class="w-full h-[59px] px-4 bg-white border rounded-lg text-primary placeholder:text-placeholder-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors {errors.name
					? 'border-[var(--color-error)]'
					: 'border-divider'}"
				required
				aria-invalid={!!errors.name}
				aria-describedby={errors.name ? 'contact-name-error' : undefined}
			/>
			{#if errors.name}
				<span id="contact-name-error" class="text-sm text-[var(--color-error)]">{errors.name}</span>
			{/if}
		</div>

		<div class="flex flex-col gap-1">
			<label for="contact-phone" class="text-primary-dark text-sm font-medium">Телефон</label>
			<input
				id="contact-phone"
				name="phone"
				type="tel"
				bind:value={formData.phone}
				placeholder="+7 (999) 123-45-67"
				class="w-full h-[59px] px-4 bg-white border rounded-lg text-primary placeholder:text-placeholder-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors {errors.phone
					? 'border-[var(--color-error)]'
					: 'border-divider'}"
				required
				aria-invalid={!!errors.phone}
				aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
			/>
			{#if errors.phone}
				<span id="contact-phone-error" class="text-sm text-[var(--color-error)]"
					>{errors.phone}</span
				>
			{/if}
		</div>

		<div class="flex flex-col gap-1">
			<label for="contact-email" class="text-primary-dark text-sm font-medium">Эл. почта</label>
			<input
				id="contact-email"
				name="email"
				type="email"
				bind:value={formData.email}
				placeholder="you@example.com"
				class="w-full h-[59px] px-4 bg-white border rounded-lg text-primary placeholder:text-placeholder-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors {errors.email
					? 'border-[var(--color-error)]'
					: 'border-divider'}"
				aria-invalid={!!errors.email}
				aria-describedby={errors.email ? 'contact-email-error' : undefined}
			/>
			{#if errors.email}
				<span id="contact-email-error" class="text-sm text-[var(--color-error)]"
					>{errors.email}</span
				>
			{/if}
		</div>

		<div class="flex flex-col gap-1">
			<label for="contact-feedback" class="text-primary-dark text-sm font-medium">Сообщение</label>
			<textarea
				id="contact-feedback"
				name="feedback"
				bind:value={formData.feedback}
				placeholder="Опишите задачу или вопрос..."
				rows="5"
				class="w-full min-h-[120px] px-4 py-3 bg-white border rounded-lg text-primary placeholder:text-placeholder-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors resize-y {errors.feedback
					? 'border-[var(--color-error)]'
					: 'border-divider'}"
				required
				aria-invalid={!!errors.feedback}
				aria-describedby={errors.feedback ? 'contact-feedback-error' : undefined}
			></textarea>
			{#if errors.feedback}
				<span id="contact-feedback-error" class="text-sm text-[var(--color-error)]"
					>{errors.feedback}</span
				>
			{/if}
		</div>

		<label class="flex w-full min-w-0 cursor-pointer items-start gap-2 text-sm text-primary-dark">
			<input
				type="checkbox"
				name="agreed"
				bind:checked={formData.agreed}
				class="mt-0.5 h-4 w-4 shrink-0 accent-[#c78c55]"
				aria-invalid={!!errors.agreed}
				aria-describedby={errors.agreed ? 'contact-agreed-error' : undefined}
			/>
			<span class="min-w-0">Соглашаюсь с политикой конфиденциальности.</span>
		</label>
		{#if errors.agreed}
			<span id="contact-agreed-error" class="text-sm text-[var(--color-error)]"
				>{errors.agreed}</span
			>
		{/if}

		<button
			type="submit"
			class="w-full sm:w-auto px-8 py-4 bg-accent text-white rounded-lg font-medium hover:bg-[var(--color-accent-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
		>
			Отправить
		</button>
	</form>
</section>
