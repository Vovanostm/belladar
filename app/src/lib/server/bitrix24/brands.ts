import { env } from '$env/dynamic/private';
import type { Brand } from './types';
import type { Product } from '$lib/types/product';
import { mockBrands } from './mock/fixtures/brands';
import { getProducts } from './catalog';

export async function getBrands(search?: string | null): Promise<Brand[]> {
	if ((env.BITRIX24_MODE ?? 'mock') === 'mock') {
		let brands = mockBrands.filter((b) => b.active);
		if (search && search.trim()) {
			const q = search.trim().toLowerCase();
			brands = brands.filter(
				(b) =>
					b.name.toLowerCase().includes(q) ||
					b.description.toLowerCase().includes(q) ||
					b.slug.toLowerCase().includes(q)
			);
		}
		return brands;
	}

	throw new Error('Production Bitrix24 brand API not implemented');
}

export async function getProductCountsByBrand(): Promise<Record<string, number>> {
	const products = await getProducts({ limit: 500 });
	const counts: Record<string, number> = {};
	for (const p of products) {
		if (p.brand) {
			counts[p.brand] = (counts[p.brand] ?? 0) + 1;
		}
	}
	return counts;
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
	if ((env.BITRIX24_MODE ?? 'mock') === 'mock') {
		const brand = mockBrands.find((b) => b.slug === slug && b.active);
		return brand || null;
	}

	throw new Error('Production Bitrix24 brand API not implemented');
}

export async function getProductsByBrand(
	brandSlug: string,
	options?: { limit?: number; activeOnly?: boolean }
): Promise<Product[]> {
	if ((env.BITRIX24_MODE ?? 'mock') === 'mock') {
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
