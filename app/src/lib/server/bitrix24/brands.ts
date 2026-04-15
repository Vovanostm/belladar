import type { Brand } from './types';
import type { Product } from '$lib/types/product';
import { mockBrands } from './mock/fixtures';
import type { GetProductsParams } from './bitrix-contracts';
import { slugify } from '$lib/utils/slug';

type GetProductsFn = (params: GetProductsParams) => Promise<Product[]>;

const CATALOG_BRAND_SCAN_LIMIT = 500;

function filterBrandsBySearch(brands: Brand[], search: string | null | undefined): Brand[] {
	if (!search?.trim()) return brands;
	const q = search.trim().toLowerCase();
	return brands.filter(
		(b) =>
			b.name.toLowerCase().includes(q) ||
			b.description.toLowerCase().includes(q) ||
			b.slug.toLowerCase().includes(q)
	);
}

function brandFromCatalogPropertyName(name: string): Brand {
	const trimmed = name.trim();
	const slug = slugify(trimmed);
	return {
		id: slug,
		slug,
		name: trimmed,
		description: '',
		active: true
	};
}

async function brandsFromCatalogProducts(getProducts: GetProductsFn): Promise<Brand[]> {
	const products = await getProducts({ limit: CATALOG_BRAND_SCAN_LIMIT });
	const byPropertyValue = new Map<string, Brand>();
	for (const p of products) {
		const raw = p.brand?.trim();
		if (!raw) continue;
		if (!byPropertyValue.has(raw)) {
			byPropertyValue.set(raw, brandFromCatalogPropertyName(raw));
		}
	}
	return [...byPropertyValue.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
}

export function createMockBrandsSlice(getProducts: GetProductsFn) {
	return {
		async getBrands(search?: string | null): Promise<Brand[]> {
			const base = mockBrands.filter((b) => b.active);
			return filterBrandsBySearch(base, search);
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
	async function listCatalogBrands(): Promise<Brand[]> {
		return brandsFromCatalogProducts(getProducts);
	}

	async function getBrandBySlug(slug: string): Promise<Brand | null> {
		const brands = await listCatalogBrands();
		return brands.find((b) => b.slug === slug) ?? null;
	}

	return {
		async getBrands(search?: string | null): Promise<Brand[]> {
			const base = await listCatalogBrands();
			return filterBrandsBySearch(base, search);
		},
		async getProductCountsByBrand(): Promise<Record<string, number>> {
			const products = await getProducts({ limit: CATALOG_BRAND_SCAN_LIMIT });
			const counts: Record<string, number> = {};
			for (const p of products) {
				if (p.brand) {
					counts[p.brand] = (counts[p.brand] ?? 0) + 1;
				}
			}
			return counts;
		},
		getBrandBySlug,
		async getProductsByBrand(
			brandSlug: string,
			options?: { limit?: number; activeOnly?: boolean }
		): Promise<Product[]> {
			const brand = await getBrandBySlug(brandSlug);
			if (!brand) return [];

			const desired = options?.limit ?? 100;
			const fetchLimit = options?.activeOnly ? Math.max(desired, 100) : desired;
			let filtered = await getProducts({ brand: brand.name, limit: fetchLimit });

			if (options?.activeOnly) {
				filtered = filtered.filter((p) => p.active);
			}

			if (options?.limit !== undefined) {
				filtered = filtered.slice(0, options.limit);
			}

			return filtered;
		}
	};
}
