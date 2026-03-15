import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as catalog from '$lib/server/bitrix24/catalog';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
		const limit = Math.min(
			100,
			Math.max(1, parseInt(url.searchParams.get('limit') || '50', 10) || 50)
		);
		const categoryId = url.searchParams.get('categoryId');

		const products = await catalog.getProducts({
			page,
			limit,
			categoryId: categoryId || null
		});

		return json({ products });
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : 'Unknown error';
		console.error('Failed to fetch products:', error);
		return json({ error: message }, { status: 500 });
	}
};
