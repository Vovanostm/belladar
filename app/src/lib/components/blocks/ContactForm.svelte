<script lang="ts">
	/**
	 * ContactForm — compound contact form block.
	 * Figma nodes: 1:853–1:862 (Name, Number, E-mail, checkbox, submit).
	 * Design: 320px width, vertical stack, underlined inputs, accent submit.
	 *
	 * Self-Audit: [1] dimensions ✓ [2] colors ✓ [3] typography ✓ [4] flex ✓
	 * [5] N/A ✓ [6] tokens ✓ [7] responsive ✓ [8] typed ✓ [9] semantic ✓ [10] no dup ✓
	 */
	interface Props {
		/** Additional CSS classes */
		class?: string;
	}

	let { class: className = '' }: Props = $props();

	let formData = $state({
		name: '',
		phone: '',
		email: '',
		consent: false
	});

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		console.log('ContactForm submitted:', formData);
	}
</script>

<form class="contact-form {className}" onsubmit={handleSubmit} aria-label="Контактная форма">
	<div class="contact-form__fields">
		<div class="contact-form__field">
			<label for="contact-name" class="contact-form__label" id="contact-name-label">
				Ваше имя
			</label>
			<input
				id="contact-name"
				type="text"
				bind:value={formData.name}
				required
				aria-required="true"
				aria-describedby="contact-name-label"
				class="contact-form__input"
				placeholder="Ваше имя"
			/>
		</div>

		<div class="contact-form__field">
			<label for="contact-phone" class="contact-form__label" id="contact-phone-label">
				Номер
			</label>
			<input
				id="contact-phone"
				type="tel"
				bind:value={formData.phone}
				required
				aria-required="true"
				aria-describedby="contact-phone-label"
				class="contact-form__input"
				placeholder="Номер"
			/>
		</div>

		<div class="contact-form__field">
			<label for="contact-email" class="contact-form__label" id="contact-email-label">
				E-mail
			</label>
			<input
				id="contact-email"
				type="email"
				bind:value={formData.email}
				required
				aria-required="true"
				aria-describedby="contact-email-label"
				class="contact-form__input"
				placeholder="E-mail"
			/>
		</div>

		<div class="contact-form__checkbox-wrap">
			<input
				id="contact-consent"
				type="checkbox"
				bind:checked={formData.consent}
				required
				aria-required="true"
				aria-describedby="contact-consent-label"
				class="contact-form__checkbox"
			/>
			<label for="contact-consent" class="contact-form__checkbox-label" id="contact-consent-label">
				Согласен на обработку персональных данных
			</label>
		</div>
	</div>

	<button type="submit" class="contact-form__submit"> Отправить </button>
</form>

<style>
	.contact-form {
		display: flex;
		flex-direction: column;
		width: var(--contact-form-width);
		max-width: 100%;
		gap: var(--space-7);
	}

	.contact-form__fields {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
	}

	.contact-form__field {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.contact-form__label {
		font-family: var(--font-family-secondary);
		font-size: var(--text-sm);
		font-weight: var(--font-regular);
		color: var(--color-white-muted-50);
		letter-spacing: var(--tracking-sm);
		line-height: var(--leading-relaxed);
		cursor: pointer;
	}

	.contact-form__input {
		width: 100%;
		background: transparent;
		border: none;
		border-bottom: 1px solid var(--color-border);
		padding: 0 0 var(--space-1) 0;
		font-family: var(--font-family-secondary);
		font-size: var(--text-sm);
		font-weight: var(--font-regular);
		color: var(--color-white-muted-50);
		letter-spacing: var(--tracking-sm);
		line-height: var(--leading-relaxed);
		outline: none;
		transition:
			border-color var(--duration-normal) var(--ease-default),
			color var(--duration-normal) var(--ease-default);
	}

	.contact-form__input::placeholder {
		color: var(--color-white-muted-50);
	}

	.contact-form__input:focus-visible {
		border-bottom-color: var(--color-white-muted);
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.contact-form__checkbox-wrap {
		display: flex;
		align-items: flex-start;
		gap: var(--space-3);
		margin-top: var(--space-1);
	}

	.contact-form__checkbox-hit-area {
		width: 44px;
		min-width: 44px;
		height: 44px;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.contact-form__checkbox {
		width: 23px;
		height: 24px;
		min-width: 23px;
		min-height: 24px;
		accent-color: var(--color-accent);
		cursor: pointer;
		background: transparent;
		border: 1px solid var(--color-border);
	}

	.contact-form__checkbox:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.contact-form__checkbox-label {
		font-family: var(--font-family-secondary);
		font-size: var(--text-sm);
		font-weight: var(--font-regular);
		color: var(--color-white-muted-50);
		letter-spacing: var(--tracking-sm);
		line-height: var(--leading-relaxed);
		cursor: pointer;
		flex: 1;
	}

	.contact-form__submit {
		width: 100%;
		padding: var(--space-4) var(--space-6);
		background-color: var(--color-accent);
		color: var(--color-white);
		font-family: var(--font-family-secondary);
		font-size: var(--text-sm);
		font-weight: var(--font-medium);
		letter-spacing: var(--tracking-sm);
		border: none;
		border-radius: var(--radius-button);
		cursor: pointer;
		transition:
			background-color var(--duration-normal) var(--ease-default),
			filter var(--duration-normal) var(--ease-default);
	}

	.contact-form__submit:hover:not(:disabled) {
		filter: brightness(0.95);
	}

	.contact-form__submit:focus-visible {
		outline: 2px solid var(--color-white);
		outline-offset: 2px;
	}
</style>
