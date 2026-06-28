import type { Brand } from './types';
import type { Product } from '$lib/types/product';
import { mockBrands } from './mock/fixtures';
import type { GetProductsParams } from './bitrix-contracts';
import type { BitrixCallMethod } from './catalog';
import { slugify } from '$lib/utils/slug';
import { logger } from '$lib/server/logger';

type GetProductsFn = (params: GetProductsParams) => Promise<Product[]>;

export type RestBrandsEnvPick = {
	BITRIX24_BRANDS_IBLOCK_ID?: string;
};

const IBLOCK_SELECT = [
	'ID',
	'NAME',
	'CODE',
	'DETAIL_TEXT',
	'PREVIEW_TEXT',
	'DETAIL_PICTURE',
	'PREVIEW_PICTURE',
	'DATE_ACTIVE_FROM',
	'DATE_CREATE',
	'ACTIVE',
	'PROPERTY_LOGO',
	'PROPERTY_FOUNDED_YEAR',
	'PROPERTY_COUNTRY',
	'PROPERTY_FEATURED'
] as const;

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

function asRecord(raw: unknown): Record<string, unknown> | null {
	if (raw != null && typeof raw === 'object' && !Array.isArray(raw)) {
		return raw as Record<string, unknown>;
	}
	return null;
}

function pickStr(r: Record<string, unknown>, ...keys: string[]): string {
	for (const k of keys) {
		const v = r[k];
		if (v !== undefined && v !== null && `${v}` !== '') {
			return String(v);
		}
	}
	return '';
}

function strCoerce(v: unknown): string {
	if (v == null) return '';
	if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
		return String(v);
	}
	return '';
}

function normalizeActive(v: unknown): boolean {
	if (v === true || v === 'Y' || v === 'y' || v === 1 || v === '1') return true;
	if (v === false || v === 'N' || v === 'n' || v === 0 || v === '0') return false;
	const s = strCoerce(v);
	return s.toUpperCase() === 'Y';
}

function parseListRowsAndTotal(result: unknown): {
	rows: Record<string, unknown>[];
	total?: number;
} {
	if (Array.isArray(result)) {
		return {
			rows: result.filter((x) => x && typeof x === 'object') as Record<string, unknown>[]
		};
	}
	const inner = asRecord(result);
	if (!inner) return { rows: [] };
	const total =
		typeof inner.total === 'number' && Number.isFinite(inner.total) ? inner.total : undefined;
	const nested = inner.elements ?? inner.items ?? inner.ELEMENTS;
	if (Array.isArray(nested)) {
		return {
			rows: nested.filter((x) => x && typeof x === 'object') as Record<string, unknown>[],
			total
		};
	}
	return { rows: [], total };
}

function mergeResponseTotal(
	response: { result?: unknown; total?: number },
	parsed: { rows: Record<string, unknown>[]; total?: number }
): { rows: Record<string, unknown>[]; total?: number } {
	const tot =
		typeof response.total === 'number' && Number.isFinite(response.total)
			? response.total
			: parsed.total;
	return { rows: parsed.rows, total: tot };
}

function logoFromRow(r: Record<string, unknown>): string | undefined {
	const prop = r.PROPERTY_LOGO ?? r.propertyLogo;
	const o = asRecord(prop);
	if (o) {
		const src = pickStr(o, 'SRC', 'src', 'URL', 'url');
		if (src) return src;
	}
	return undefined;
}

function foundedYearFromRow(r: Record<string, unknown>): number | undefined {
	const prop = r.PROPERTY_FOUNDED_YEAR ?? r.propertyFoundedYear;
	if (prop !== undefined && prop !== null) {
		const n = parseInt(String(prop), 10);
		if (Number.isFinite(n) && n > 1800 && n <= new Date().getFullYear() + 1) {
			return n;
		}
	}
	return undefined;
}

function countryFromRow(r: Record<string, unknown>): string | undefined {
	const prop = r.PROPERTY_COUNTRY ?? r.propertyCountry;
	if (prop !== undefined && prop !== null) {
		return String(prop).trim() || undefined;
	}
	return undefined;
}

function featuredFromRow(r: Record<string, unknown>): boolean {
	const prop = r.PROPERTY_FEATURED ?? r.propertyFeatured;
	return normalizeActive(prop);
}

function slugFromRowFields(row: Record<string, unknown>): string | null {
	const id = pickStr(row, 'ID', 'id');
	const name = pickStr(row, 'NAME', 'name');
	const code = pickStr(row, 'CODE', 'code');
	if (!id || !name) return null;
	return code || slugify(name) || id;
}

function mapRowToBrand(row: Record<string, unknown>): Brand | null {
	const id = pickStr(row, 'ID', 'id');
	const name = pickStr(row, 'NAME', 'name');
	const slug = slugFromRowFields(row);
	if (!slug) return null;
	const active = normalizeActive(row.ACTIVE ?? row.active);
	const description = pickStr(row, 'DETAIL_TEXT', 'detailText');
	return {
		id,
		slug,
		name,
		description,
		logo: logoFromRow(row),
		foundedYear: foundedYearFromRow(row),
		country: countryFromRow(row),
		featured: featuredFromRow(row),
		active
	};
}

export function createIblockBrandsSlice(callMethod: BitrixCallMethod, iblockId: number) {
	const baseFilter: Record<string, unknown> = { IBLOCK_ID: iblockId, ACTIVE: 'Y' };

	return {
		async getBrands(search?: string | null): Promise<Brand[]> {
			const limit = Math.min(500, Math.max(1, search ? 100 : 50));
			const response = (await callMethod('iblock.element.list', {
				filter: baseFilter,
				select: [...IBLOCK_SELECT],
				order: { SORT: 'ASC', ID: 'DESC' },
				start: 0,
				limit
			})) as { result?: unknown; total?: number };

			const parsed = parseListRowsAndTotal(response.result);
			const { rows } = mergeResponseTotal(response, parsed);
			let brands = rows.map(mapRowToBrand).filter((b): b is Brand => b !== null);
			if (search?.trim()) {
				brands = filterBrandsBySearch(brands, search);
			}
			return brands;
		},

		async getProductCountsByBrand(): Promise<Record<string, number>> {
			return {};
		},

		async getBrandBySlug(slug: string): Promise<Brand | null> {
			const response = (await callMethod('iblock.element.list', {
				filter: { ...baseFilter, CODE: slug },
				select: [...IBLOCK_SELECT],
				limit: 1
			})) as { result?: unknown; total?: number };

			const parsed = parseListRowsAndTotal(response.result);
			const { rows } = mergeResponseTotal(response, parsed);
			const row = rows[0];
			if (!row) return null;
			const brand = mapRowToBrand(row);
			return brand?.active ? brand : null;
		},

		async getProductsByBrand(
			brandSlug: string,
			options?: { limit?: number; activeOnly?: boolean }
		): Promise<Product[]> {
			void brandSlug;
			void options;
			return [];
		}
	};
}

function parsePositiveIblockId(raw: string | undefined): number | null {
	if (raw == null || raw === '') return null;
	const n = parseInt(String(raw).trim(), 10);
	return Number.isFinite(n) && n > 0 ? n : null;
}

export function resolveRestBrandsSlice(
	callMethod: BitrixCallMethod,
	env: RestBrandsEnvPick,
	getProducts: GetProductsFn
) {
	const iblockId = parsePositiveIblockId(env.BITRIX24_BRANDS_IBLOCK_ID);
	if (iblockId !== null) {
		return createIblockBrandsSlice(callMethod, iblockId);
	}
	logger.debug({ msg: 'brands_iblock_not_configured', reason: 'brands_iblock_unset' });
	return createRestBrandsSlice(getProducts);
}
