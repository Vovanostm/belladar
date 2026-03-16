<script lang="ts">
	interface ContactFormData {
		name: string;
		phone: string;
		email: string;
		message: string;
	}

	interface Props {
		initialErrors?: Partial<Record<keyof ContactFormData, string>>;
	}

	let { initialErrors = {} }: Props = $props();

	let formData = $state<ContactFormData>({
		name: '',
		phone: '',
		email: '',
		message: ''
	});

	let errors = $state<Partial<Record<keyof ContactFormData, string>>>({});
	let hasInitializedFromProps = $state(false);

	$effect(() => {
		if (hasInitializedFromProps) return;
		const e = initialErrors;
		if (Object.keys(e).length > 0) {
			errors = { ...e };
			hasInitializedFromProps = true;
		}
	});

	const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

	function validate(): boolean {
		const next: Partial<Record<keyof ContactFormData, string>> = {};

		if (!formData.name.trim()) {
			next.name = 'Обязательное поле';
		}

		if (!formData.phone.trim()) {
			next.phone = 'Обязательное поле';
		}

		if (!formData.email.trim()) {
			next.email = 'Обязательное поле';
		} else if (!EMAIL_REGEX.test(formData.email)) {
			next.email = 'Введите корректный e-mail';
		}

		if (!formData.message.trim()) {
			next.message = 'Обязательное поле';
		}

		errors = next;
		return Object.keys(next).length === 0;
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();

		if (!validate()) {
			return;
		}

		// TODO: Backend integration
		console.log('Form submitted:', formData);
	}
</script>

<section
	class="py-[var(--section-padding-y-fluid)] px-[var(--container-padding-x)] max-w-[1440px] mx-auto"
	data-testid="contact-form"
>
	<form
		onsubmit={handleSubmit}
		class="flex flex-col gap-6 w-full max-w-[572px] mx-auto sm:mx-0"
	>
		<h2
			class="font-display text-primary-dark text-[80px] sm:text-h1-fluid font-normal leading-none tracking-6xl mb-2"
		>
			Оставить заявку
		</h2>

		<div class="flex flex-col gap-1">
			<label for="contact-name" class="text-primary-dark text-sm font-medium">
				Имя
			</label>
			<input
				id="contact-name"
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
				<span id="contact-name-error" class="text-sm text-[var(--color-error)]">
					{errors.name}
				</span>
			{/if}
		</div>

		<div class="flex flex-col gap-1">
			<label for="contact-phone" class="text-primary-dark text-sm font-medium">
				Телефон
			</label>
			<input
				id="contact-phone"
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
				<span id="contact-phone-error" class="text-sm text-[var(--color-error)]">
					{errors.phone}
				</span>
			{/if}
		</div>

		<div class="flex flex-col gap-1">
			<label for="contact-email" class="text-primary-dark text-sm font-medium">
				E-mail
			</label>
			<input
				id="contact-email"
				type="email"
				bind:value={formData.email}
				placeholder="example@mail.ru"
				class="w-full h-[59px] px-4 bg-white border rounded-lg text-primary placeholder:text-placeholder-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors {errors.email
					? 'border-[var(--color-error)]'
					: 'border-divider'}"
				required
				aria-invalid={!!errors.email}
				aria-describedby={errors.email ? 'contact-email-error' : undefined}
			/>
			{#if errors.email}
				<span id="contact-email-error" class="text-sm text-[var(--color-error)]">
					{errors.email}
				</span>
			{/if}
		</div>

		<div class="flex flex-col gap-1">
			<label for="contact-message" class="text-primary-dark text-sm font-medium">
				Сообщение
			</label>
			<textarea
				id="contact-message"
				bind:value={formData.message}
				placeholder="Опишите ваш запрос..."
				rows="5"
				class="w-full min-h-[120px] px-4 py-3 bg-white border rounded-lg text-primary placeholder:text-placeholder-text focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-colors resize-y {errors.message
					? 'border-[var(--color-error)]'
					: 'border-divider'}"
				required
				aria-invalid={!!errors.message}
				aria-describedby={errors.message ? 'contact-message-error' : undefined}
			></textarea>
			{#if errors.message}
				<span id="contact-message-error" class="text-sm text-[var(--color-error)]">
					{errors.message}
				</span>
			{/if}
		</div>

		<button
			type="submit"
			class="w-full sm:w-auto px-8 py-4 bg-accent text-white rounded-lg font-medium hover:bg-[var(--color-accent-hover)] transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
		>
			Отправить
		</button>
	</form>
</section>
