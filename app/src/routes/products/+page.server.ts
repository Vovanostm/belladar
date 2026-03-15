import { error } from '@sveltejs/kit';
import * as catalog from '$lib/server/bitrix24/catalog';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
	const categoryId = url.searchParams.get('category');

	try {
		const [products, categories] = await Promise.all([
			catalog.getProducts({ page, categoryId: categoryId || null }),
			catalog.getCategories()
		]);

		return {
			products,
			categories,
			currentPage: page,
			currentCategory: categoryId || null
		};
	} catch (err) {
		console.error('Failed to load products:', err);
		throw error(500, 'Failed to load products');
	}
};
