import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getProducts, getCategories } from '$lib/server/bitrix24/catalog';

export const load: PageServerLoad = async ({ url }) => {
	const categoryId = url.searchParams.get('category');
	const brand = url.searchParams.get('brand');
	const color = url.searchParams.get('color');
	const tags = url.searchParams.get('tags');
	const sort = url.searchParams.get('sort') || 'popularity';

	try {
		const [products, categories] = await Promise.all([
			getProducts({
				page: 1,
				limit: 50,
				categoryId,
				brand,
				color,
				tags,
				sort
			}),
			getCategories()
		]);

		return {
			products,
			categories,
			activeFilters: { category: categoryId, brand, color, tags, sort }
		};
	} catch (err: unknown) {
		console.error('Catalog load error:', err);
		throw error(500, 'Не удалось загрузить каталог');
	}
};
