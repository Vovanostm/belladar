<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import ContactForm from './ContactForm.svelte';

	const { Story } = defineMeta({
		component: ContactForm,
		title: 'Organisms/ContactForm',
		tags: ['visual-test'],
		parameters: {
			layout: 'padded'
		}
	});
</script>

<Story name="Default">
	<ContactForm />
</Story>

<Story name="WithErrors">
	<ContactForm
		initialErrors={{
			name: 'Обязательное поле',
			phone: 'Обязательное поле',
			email: 'Введите корректный e-mail',
			message: 'Обязательное поле'
		}}
	/>
</Story>
