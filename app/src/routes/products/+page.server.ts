import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals }) => {
	const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
	const categoryId = url.searchParams.get('category');

	try {
		const [products, categories] = await Promise.all([
			locals.bitrix.catalog.getProducts({ page, categoryId: categoryId || null }),
			locals.bitrix.catalog.getCategories()
		]);

		return {
			products,
			categories,
			currentPage: page,
			currentCategory: categoryId || null
		};
	} catch (err) {
		locals.log.error({ err }, 'products_load_failed');
		throw error(500, 'Failed to load products');
	}
};
