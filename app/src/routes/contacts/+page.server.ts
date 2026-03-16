import { fail, redirect } from '@sveltejs/kit';
import { createLead } from '$lib/server/bitrix24/leads';
import type { Actions } from './$types';

export const actions: Actions = {
	submit: async ({ request }) => {
		const data = await request.formData();
		const name = data.get('name')?.toString() ?? '';
		const phone = data.get('phone')?.toString() ?? '';
		const email = data.get('email')?.toString();
		const agreed = data.get('agreed') === 'on';

		if (!name.trim()) {
			return fail(400, {
				name,
				phone,
				email,
				error: 'name',
				message: 'Укажите имя'
			});
		}

		if (!phone.trim()) {
			return fail(400, {
				name,
				phone,
				email,
				error: 'phone',
				message: 'Укажите телефон'
			});
		}

		if (!agreed) {
			return fail(400, {
				name,
				phone,
				email,
				error: 'agreed',
				message: 'Примите политику конфиденциальности'
			});
		}

		try {
			const lead = await createLead({
				name,
				phone,
				email: email || undefined
			});

			console.log('[CONTACTS] Lead created:', lead.id);

			throw redirect(303, '/contacts?success=true');
		} catch (err) {
			if (err instanceof Response && err.status === 303) {
				throw err;
			}

			console.error('[CONTACTS] Lead creation failed:', err);

			return fail(500, {
				name,
				phone,
				email,
				error: 'server',
				message: 'Ошибка отправки. Попробуйте позже.'
			});
		}
	}
};
