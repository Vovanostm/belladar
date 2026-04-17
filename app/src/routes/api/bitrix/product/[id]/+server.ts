import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = async ({ params, locals }) => {
	try {
		const product = await locals.bitrix.catalog.getProductById(params.id);
		return json({ product });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		locals.log.error({ err: error, productId: params.id }, 'api_product_failed');
		return json({ error: message }, { status: 500 });
	}
};
