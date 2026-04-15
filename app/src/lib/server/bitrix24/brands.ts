import type { Brand } from './types';
import type { Product } from '$lib/types/product';
import { mockBrands } from './mock/fixtures';
import type { GetProductsParams } from './bitrix-contracts';

type GetProductsFn = (params: GetProductsParams) => Promise<Product[]>;

function filterBrands(search: string | null | undefined): Brand[] {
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

export function createMockBrandsSlice(getProducts: GetProductsFn) {
	return {
		async getBrands(search?: string | null): Promise<Brand[]> {
			return filterBrands(search);
		},

		async getProductCountsByBrand(): Promise<Record<string, number>> {
			const products = await getProducts({ limit: 500 });
			const counts: Record<string, number> = {};
			for (const p of products) {
				if (p.brand) {
					counts[p.brand] = (counts[p.brand] ?? 0) + 1;
				}
			}
			return counts;
		},

		async getBrandBySlug(slug: string): Promise<Brand | null> {
			const brand = mockBrands.find((b) => b.slug === slug && b.active);
			return brand || null;
		},

		async getProductsByBrand(
			brandSlug: string,
			options?: { limit?: number; activeOnly?: boolean }
		): Promise<Product[]> {
			const brand = mockBrands.find((b) => b.slug === brandSlug && b.active);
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
	};
}

export function createRestBrandsSlice(getProducts: GetProductsFn) {
	const na = async (): Promise<never> => {
		throw new Error('Production Bitrix24 brand API not implemented');
	};
	return {
		getBrands: na as (search?: string | null) => Promise<Brand[]>,
		async getProductCountsByBrand(): Promise<Record<string, number>> {
			const products = await getProducts({ limit: 500 });
			const counts: Record<string, number> = {};
			for (const p of products) {
				if (p.brand) {
					counts[p.brand] = (counts[p.brand] ?? 0) + 1;
				}
			}
			return counts;
		},
		getBrandBySlug: na as (slug: string) => Promise<Brand | null>,
		getProductsByBrand: na as (
			brandSlug: string,
			options?: { limit?: number; activeOnly?: boolean }
		) => Promise<Product[]>
	};
}
