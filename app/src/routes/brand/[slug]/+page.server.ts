import { getBrandBySlug, getProductsByBrand } from '$lib/server/bitrix24/brands';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const brand = await getBrandBySlug(params.slug);
	if (!brand || !brand.active) {
		throw error(404, 'Бренд не найден');
	}

	const products = await getProductsByBrand(params.slug, { limit: 12 });

	return { brand, products };
};
