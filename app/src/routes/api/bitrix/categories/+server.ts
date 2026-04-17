import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = async ({ locals }) => {
	try {
		const categories = await locals.bitrix.catalog.getCategories();
		return json({ categories });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		locals.log.error({ err: error }, 'api_categories_failed');
		return json({ error: message }, { status: 500 });
	}
};
