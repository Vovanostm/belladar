import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const GET: RequestHandler = async () => {
	try {
		const categories = await catalog.getCategories();
		return json({ categories });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		console.error('Failed to fetch categories:', error);
		return json({ error: message }, { status: 500 });
	}
};
