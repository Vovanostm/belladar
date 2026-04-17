import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = async ({ url, locals }) => {
	try {
		const q = url.searchParams.get('q');
		const brands = await locals.bitrix.brands.getBrands(q);
		return json({ brands });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		locals.log.error({ err: error }, 'api_brands_failed');
		return json({ error: message }, { status: 500 });
	}
};
