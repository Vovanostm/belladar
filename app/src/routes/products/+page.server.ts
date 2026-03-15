import * as catalog from '$lib/server/bitrix24/catalog';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const page = parseInt(url.searchParams.get('page') || '1', 10);
	const categoryId = url.searchParams.get('category');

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
};
