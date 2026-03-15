import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const product = await catalog.getProductById(params.id);
		return json({ product });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		console.error(`Failed to fetch product ${params.id}:`, error);
		return json({ error: message }, { status: 500 });
	}
};
