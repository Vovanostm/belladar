import { BITRIX24_MODE } from '$env/static/private';
import type { Brand } from './types';
import type { Product } from '$lib/types/product';
import { mockBrands } from './mock/fixtures/brands';
import { getProducts } from './catalog';

export async function getBrands(): Promise<Brand[]> {
	if (BITRIX24_MODE === 'mock') {
		return mockBrands.filter((b) => b.active);
	}

	throw new Error('Production Bitrix24 brand API not implemented');
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
	if (BITRIX24_MODE === 'mock') {
		const brand = mockBrands.find((b) => b.slug === slug && b.active);
		return brand || null;
	}

	throw new Error('Production Bitrix24 brand API not implemented');
}

export async function getProductsByBrand(
	brandSlug: string,
	options?: { limit?: number; activeOnly?: boolean }
): Promise<Product[]> {
	if (BITRIX24_MODE === 'mock') {
		const brand = await getBrandBySlug(brandSlug);
		if (!brand) return [];

		const allProducts = await getProducts({ limit: 100 });
		let filtered = allProducts.filter((p) => p.brand === brand.name);

		if (options?.activeOnly) {
			filtered = filtered.filter((p) => p.active);
		}

		if (options?.limit) {
			filtered = filtered.slice(0, options.limit);
		}

		return filtered;
	}

	throw new Error('Production Bitrix24 brand API not implemented');
}
