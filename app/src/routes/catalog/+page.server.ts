import type { PageServerLoad } from './$types';
import { getProducts, getCategories } from '$lib/server/bitrix24/catalog';

export const load: PageServerLoad = async ({ url }) => {
	const categoryId = url.searchParams.get('category');
	const brand = url.searchParams.get('brand');
	const color = url.searchParams.get('color');
	const tags = url.searchParams.get('tags');
	const sort = url.searchParams.get('sort') || 'popularity';

	const [products, categories] = await Promise.all([
		getProducts({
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
		filters: { categoryId, brand, color, tags, sort }
	};
};
