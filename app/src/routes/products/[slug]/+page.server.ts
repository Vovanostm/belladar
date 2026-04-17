import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ params, locals }) => {
	const product = await locals.bitrix.catalog.getProductBySlug(params.slug);
	if (!product || !product.active) {
		throw error(404, 'Товар не найден');
	}

	const categories = await locals.bitrix.catalog.getCategories();
	const category = categories.find((c) => c.id === product.categoryId);
	const breadcrumb = category ? `Каталог / ${category.name}` : 'Каталог';

	let relatedProducts = await locals.bitrix.catalog
		.getProducts({
			categoryId: product.categoryId,
			limit: 8
		})
		.then((products) => products.filter((p) => p.id !== product.id).slice(0, 4));

	if (relatedProducts.length < 4) {
		const popular = await locals.bitrix.catalog.getProducts({ sort: 'popularity', limit: 4 });
		relatedProducts = popular.filter((p) => p.id !== product.id).slice(0, 4);
	}

	return { product, relatedProducts, breadcrumb };
};
