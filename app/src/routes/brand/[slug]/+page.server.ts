import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const brand = await locals.bitrix.brands.getBrandBySlug(params.slug);
	if (!brand || !brand.active) {
		throw error(404, 'Бренд не найден');
	}

	const products = await locals.bitrix.brands.getProductsByBrand(params.slug, { limit: 12 });

	return { brand, products };
};
