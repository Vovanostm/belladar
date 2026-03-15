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

		// Extract filter options from currently filtered products (cascading filters)
		const brands = Array.from(new Set(products.map((p) => p.brand).filter(Boolean))) as string[];
		const colors = Array.from(new Set(products.map((p) => p.color).filter(Boolean))) as string[];
		const tagsList = Array.from(
			new Set(products.flatMap((p) => p.tags || []).filter(Boolean))
		) as string[];

		return {
			products,
			categories,
			activeFilters: { category: categoryId, brand, color, tags, sort },
			brands,
			colors,
			tagsList
		};
	} catch (err: unknown) {
		console.error('Catalog load error:', err);
		throw error(500, 'Не удалось загрузить каталог');
	}
};
