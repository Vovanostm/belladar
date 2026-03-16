import type { PageServerLoad } from './$types';
import { getBrands, getProductCountsByBrand } from '$lib/server/bitrix24/brands';

export interface BrandWithCount {
	id: string;
	slug: string;
	name: string;
	description: string;
	logo?: string;
	productCount: number;
}

export const load: PageServerLoad = async ({ url }) => {
	const q = url.searchParams.get('q') || null;
	const [brands, productCounts] = await Promise.all([getBrands(q), getProductCountsByBrand()]);

	const brandsWithCount: BrandWithCount[] = brands.map((b) => ({
		id: b.id,
		slug: b.slug,
		name: b.name,
		description: b.description,
		logo: b.logo,
		productCount: productCounts[b.name] ?? 0
	}));

	return {
		brands: brandsWithCount,
		searchQuery: q
	};
};
