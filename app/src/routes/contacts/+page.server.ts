import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FEEDBACK_LEN = 4000;

export const actions: Actions = {
	submit: async ({ request, locals }) => {
		const data = await request.formData();
		const nameRaw = data.get('name')?.toString() ?? '';
		const phoneRaw = data.get('phone')?.toString() ?? '';
		const emailRaw = data.get('email')?.toString()?.trim() ?? '';
		const feedbackRaw = data.get('feedback')?.toString() ?? '';
		const name = nameRaw.trim();
		const phone = phoneRaw.trim();
		const email = emailRaw || undefined;
		const feedback = feedbackRaw.trim();
		const agreed = data.get('agreed') === 'on';
		const responseData = {
			name: nameRaw,
			phone: phoneRaw,
			email: emailRaw || null,
			feedback: feedbackRaw
		};

		if (!name) {
			return fail(400, {
				...responseData,
				error: 'name',
				message: 'Укажите имя.'
			});
		}

		if (!phone) {
			return fail(400, {
				...responseData,
				error: 'phone',
				message: 'Укажите телефон.'
			});
		}

		if (emailRaw && !EMAIL_REGEX.test(emailRaw)) {
			return fail(400, {
				...responseData,
				error: 'email',
				message: 'Укажите корректный адрес электронной почты.'
			});
		}

		if (!feedback) {
			return fail(400, {
				...responseData,
				error: 'feedback',
				message: 'Введите сообщение.'
			});
		}

		if (feedback.length > MAX_FEEDBACK_LEN) {
			return fail(400, {
				...responseData,
				error: 'feedback',
				message: `Сообщение — не более ${MAX_FEEDBACK_LEN} символов.`
			});
		}

		if (!agreed) {
			return fail(400, {
				...responseData,
				error: 'agreed',
				message: 'Подтвердите согласие с политикой конфиденциальности.'
			});
		}

		try {
			const lead = await locals.bitrix.leads.createLead({
				name,
				phone,
				email,
				comments: feedback
			});

			locals.log.info({ leadId: lead.id }, 'lead_created');
		} catch (err) {
			locals.log.error({ err }, 'lead_creation_failed');

			return fail(500, {
				...responseData,
				error: 'server',
				message: 'Что-то пошло не так. Попробуйте позже.'
			});
		}

		throw redirect(303, '/contacts?success=true');
	}
};
