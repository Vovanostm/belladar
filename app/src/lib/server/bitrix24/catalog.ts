import { env } from '$env/dynamic/private';
import { getCached } from '../cache/redis';
import { CACHE_KEYS, CACHE_TTL } from '../cache/keys';
import type { Product, Category, BitrixProduct, BitrixSection, BitrixApiResponse } from './types';
import { PRODUCT_IMAGE_PLACEHOLDER_SVG } from '$lib/utils/placeholders';
import { slugify } from '$lib/utils/slug';
import type { GetProductsParams } from './bitrix-contracts';
import {
	buildPictureDelivery,
	catalogMediaProxyPath,
	resolvePictureSrc,
	type PictureDelivery
} from './bitrix-public-url';

export type { PictureDelivery } from './bitrix-public-url';

const DEFAULT_CATALOG_IBLOCK = 14;

export type BitrixCallMethod = (
	method: string,
	params?: Record<string, unknown>
) => Promise<unknown>;

function configuredCatalogIblockId(): number | null {
	const raw = env.BITRIX24_CATALOG_IBLOCK_ID;
	if (raw == null || raw === '') return null;
	const n = parseInt(String(raw), 10);
	return Number.isFinite(n) && n > 0 ? n : null;
}

function pickIblockFromCatalogListRow(row: unknown): number | null {
	const r = asRecord(row);
	if (!r) return null;
	const p = r.productIblockId ?? r.product_iblock_id;
	const i = r.iblockId ?? r.iblock_id;
	const pn = p !== undefined && p !== null && `${p}` !== '' ? parseInt(String(p), 10) : NaN;
	if (Number.isFinite(pn) && pn > 0) return pn;
	const in_ = i !== undefined && i !== null && `${i}` !== '' ? parseInt(String(i), 10) : NaN;
	if (Number.isFinite(in_) && in_ > 0) return in_;
	return null;
}

export function createMockEffectiveCatalogIblockId(): () => Promise<number> {
	return async () => configuredCatalogIblockId() ?? DEFAULT_CATALOG_IBLOCK;
}

export function createRestEffectiveCatalogIblockId(
	callMethod: BitrixCallMethod
): () => Promise<number> {
	let discoveredCatalogIblockId: number | undefined;
	let catalogDiscoveryPromise: Promise<number> | undefined;

	return async () => {
		const configured = configuredCatalogIblockId();
		if (configured != null) return configured;
		if (discoveredCatalogIblockId !== undefined) return discoveredCatalogIblockId;
		if (!catalogDiscoveryPromise) {
			catalogDiscoveryPromise = (async () => {
				try {
					const response = (await callMethod('catalog.catalog.list', {
						select: ['id', 'iblockId', 'productIblockId'],
						start: 0
					})) as unknown as { result?: { catalogs?: unknown[] } | unknown[] };
					const raw = response.result;
					const rows = Array.isArray(raw)
						? raw
						: raw != null &&
							  typeof raw === 'object' &&
							  'catalogs' in raw &&
							  Array.isArray((raw as { catalogs: unknown[] }).catalogs)
							? (raw as { catalogs: unknown[] }).catalogs
							: [];
					for (const row of rows) {
						const id = pickIblockFromCatalogListRow(row);
						if (id != null) {
							discoveredCatalogIblockId = id;
							return id;
						}
					}
				} catch {
					void 0;
				}
				discoveredCatalogIblockId = DEFAULT_CATALOG_IBLOCK;
				return DEFAULT_CATALOG_IBLOCK;
			})();
		}
		return catalogDiscoveryPromise;
	};
}

function asRecord(raw: unknown): Record<string, unknown> | null {
	if (raw != null && typeof raw === 'object' && !Array.isArray(raw)) {
		return raw as Record<string, unknown>;
	}
	return null;
}

function strCoerce(v: unknown): string {
	if (v == null) return '';
	if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
		return String(v);
	}
	return '';
}

function pickStr(r: Record<string, unknown>, ...keys: string[]): string {
	for (const k of keys) {
		const v = r[k];
		if (v !== undefined && v !== null && `${v}` !== '') return strCoerce(v);
	}
	return '';
}

function normalizeActive(v: unknown): 'Y' | 'N' {
	if (v === true || v === 'Y' || v === 'y' || v === 1 || v === '1') return 'Y';
	if (v === false || v === 'N' || v === 'n' || v === 0 || v === '0') return 'N';
	const s = strCoerce(v);
	if (s.toUpperCase() === 'Y') return 'Y';
	return 'N';
}

function normalizePicture(pic: unknown): { ID: string; SRC: string } | undefined {
	const o = asRecord(pic);
	if (!o) {
		if (typeof pic === 'string' && pic) return { ID: '', SRC: pic };
		return undefined;
	}
	const src = pickStr(o, 'SRC', 'src', 'url', 'URL');
	if (!src) return undefined;
	const id = pickStr(o, 'ID', 'id');
	return { ID: id || '', SRC: src };
}

function normalizePictures(arr: unknown): BitrixProduct['DETAIL_PICTURES'] {
	if (!Array.isArray(arr)) return undefined;
	const out = arr
		.map((item) => normalizePicture(item))
		.filter((p): p is { ID: string; SRC: string } => p != null);
	return out.length ? out : undefined;
}

function mapPictureToClientUrl(
	productId: string,
	pic: { ID: string; SRC: string } | undefined,
	fieldName: string,
	delivery: PictureDelivery
): string {
	if (!pic) return '';
	if (delivery.useMediaProxy && pic.ID) {
		return catalogMediaProxyPath(productId, pic.ID, fieldName);
	}
	return resolvePictureSrc(pic.SRC, delivery.publicOrigin);
}

function buildTransformProduct(delivery: PictureDelivery) {
	return function transformProduct(bitrixProduct: BitrixProduct): Product {
		const mainUrl = mapPictureToClientUrl(
			bitrixProduct.ID,
			bitrixProduct.DETAIL_PICTURE,
			'detailPicture',
			delivery
		);
		const image = mainUrl || PRODUCT_IMAGE_PLACEHOLDER_SVG;
		const images = bitrixProduct.DETAIL_PICTURES?.map((p) =>
			mapPictureToClientUrl(bitrixProduct.ID, p, 'detailPicture', delivery)
		).filter((u) => u.length > 0);
		return {
			id: bitrixProduct.ID,
			name: bitrixProduct.NAME,
			price: parseFloat(bitrixProduct.PRICE || '0'),
			image,
			...(images?.length ? { images } : {}),
			categoryId: bitrixProduct.SECTION_ID,
			active: bitrixProduct.ACTIVE === 'Y',
			slug: bitrixProduct.PROPERTY_SLUG || slugify(bitrixProduct.NAME),
			description: bitrixProduct.DETAIL_TEXT,
			quantity: bitrixProduct.QUANTITY ? parseInt(bitrixProduct.QUANTITY) : undefined,
			brand: bitrixProduct.PROPERTY_BRAND,
			color: bitrixProduct.PROPERTY_COLOR,
			tags: bitrixProduct.PROPERTY_TAGS,
			article: `арт.${bitrixProduct.ID}`,
			specs: bitrixProduct.PROPERTY_SPECS,
			colors: bitrixProduct.PROPERTY_COLORS
		};
	};
}

function normalizeBitrixProductRow(raw: unknown): BitrixProduct {
	const r = asRecord(raw);
	if (!r) {
		return {
			ID: '',
			NAME: '',
			PRICE: '0',
			SECTION_ID: '',
			ACTIVE: 'N'
		};
	}
	const ID = pickStr(r, 'ID', 'id');
	const NAME = pickStr(r, 'NAME', 'name');
	const PRICE = pickStr(r, 'PRICE', 'price', 'purchasingPrice');
	const SECTION_ID = pickStr(r, 'SECTION_ID', 'sectionId', 'iblockSectionId');
	const ACTIVE = normalizeActive(r.ACTIVE ?? r.active);
	const detailPic = r.DETAIL_PICTURE ?? r.detailPicture;
	const DETAIL_PICTURE = normalizePicture(detailPic);
	const DETAIL_PICTURES = normalizePictures(r.DETAIL_PICTURES ?? r.detailPictures);
	const PROPERTY_SLUG = pickStr(r, 'PROPERTY_SLUG', 'propertySlug', 'slug', 'code') || undefined;
	const DETAIL_TEXT = pickStr(r, 'DETAIL_TEXT', 'detailText') || undefined;
	const QUANTITY = pickStr(r, 'QUANTITY', 'quantity') || undefined;
	const PROPERTY_BRAND = pickStr(r, 'PROPERTY_BRAND', 'propertyBrand', 'brand') || undefined;
	const PROPERTY_COLOR = pickStr(r, 'PROPERTY_COLOR', 'propertyColor', 'color') || undefined;
	const tagsRaw = r.PROPERTY_TAGS ?? r.propertyTags ?? r.tags;
	let PROPERTY_TAGS: string[] | undefined;
	if (Array.isArray(tagsRaw)) {
		PROPERTY_TAGS = tagsRaw.map(strCoerce).filter(Boolean);
	} else if (typeof tagsRaw === 'string' && tagsRaw) {
		PROPERTY_TAGS = [tagsRaw];
	}
	let PROPERTY_SPECS: Record<string, string> | undefined;
	const specsRaw = r.PROPERTY_SPECS ?? r.propertySpecs;
	const specsRec = asRecord(specsRaw);
	if (specsRec) {
		PROPERTY_SPECS = Object.fromEntries(
			Object.entries(specsRec).map(([k, v]) => [k, strCoerce(v)])
		);
	}
	const colorsRaw = r.PROPERTY_COLORS ?? r.propertyColors;
	let PROPERTY_COLORS: BitrixProduct['PROPERTY_COLORS'];
	if (Array.isArray(colorsRaw)) {
		PROPERTY_COLORS = colorsRaw
			.map((c) => {
				const cr = asRecord(c);
				if (!cr) return null;
				const name = pickStr(cr, 'name', 'NAME');
				const value = pickStr(cr, 'value', 'VALUE');
				if (!name && !value) return null;
				return { name: name || value, value: value || name };
			})
			.filter((x): x is { name: string; value: string } => x != null);
		if (!PROPERTY_COLORS.length) PROPERTY_COLORS = undefined;
	}
	const SORT =
		typeof r.SORT === 'number' ? r.SORT : typeof r.sort === 'number' ? r.sort : undefined;
	return {
		ID,
		NAME,
		PRICE: PRICE || '0',
		SECTION_ID,
		ACTIVE,
		...(DETAIL_PICTURE ? { DETAIL_PICTURE } : {}),
		...(DETAIL_PICTURES ? { DETAIL_PICTURES } : {}),
		...(PROPERTY_SLUG ? { PROPERTY_SLUG } : {}),
		...(DETAIL_TEXT ? { DETAIL_TEXT } : {}),
		...(QUANTITY ? { QUANTITY } : {}),
		...(PROPERTY_BRAND ? { PROPERTY_BRAND } : {}),
		...(PROPERTY_COLOR ? { PROPERTY_COLOR } : {}),
		...(PROPERTY_TAGS?.length ? { PROPERTY_TAGS } : {}),
		...(PROPERTY_SPECS && Object.keys(PROPERTY_SPECS).length ? { PROPERTY_SPECS } : {}),
		...(PROPERTY_COLORS?.length ? { PROPERTY_COLORS } : {}),
		...(SORT !== undefined ? { SORT } : {})
	};
}

function productListOrder(sort: string): Record<string, 'asc' | 'desc'> {
	switch (sort) {
		case 'price_asc':
			return { purchasingPrice: 'asc' };
		case 'price_desc':
			return { purchasingPrice: 'desc' };
		case 'popularity':
		default:
			return { id: 'desc' };
	}
}

function transformCategory(bitrixSection: BitrixSection): Category {
	return {
		id: bitrixSection.ID,
		name: bitrixSection.NAME,
		parentId: bitrixSection.IBLOCK_SECTION_ID,
		slug: bitrixSection.CODE ? slugify(bitrixSection.CODE) : slugify(bitrixSection.NAME),
		active: bitrixSection.ACTIVE === 'Y'
	};
}

export function createCatalogSlice(deps: {
	callMethod: BitrixCallMethod;
	effectiveCatalogIblockId: () => Promise<number>;
	pictureDelivery?: PictureDelivery;
}) {
	const { callMethod, effectiveCatalogIblockId } = deps;
	const pictureDelivery = deps.pictureDelivery ?? buildPictureDelivery(env);
	const transformProduct = buildTransformProduct(pictureDelivery);

	const slice = {
		async getProducts(params: GetProductsParams): Promise<Product[]> {
			const { page = 1, limit = 50, categoryId, brand, color, tags, sort = 'popularity' } = params;
			const cacheKey = CACHE_KEYS.products.list(
				page,
				limit,
				categoryId || undefined,
				brand || undefined,
				color || undefined,
				tags || undefined,
				sort
			);

			return getCached(
				cacheKey,
				async () => {
					const iblockId = await effectiveCatalogIblockId();
					const start = (page - 1) * limit;
					const filter: Record<string, string | number> = {
						iblockId,
						active: 'Y'
					};
					if (categoryId) filter.iblockSectionId = categoryId;
					if (brand) filter.PROPERTY_BRAND = brand;
					if (color) filter.PROPERTY_COLOR = color;
					if (tags) filter.PROPERTY_TAGS = tags;

					const response = (await callMethod('catalog.product.list', {
						select: [
							'id',
							'iblockId',
							'name',
							'active',
							'detailPicture',
							'iblockSectionId',
							'sort',
							'detailText',
							'quantity',
							'purchasingPrice',
							'previewPicture',
							'code',
							'PROPERTY_BRAND',
							'PROPERTY_COLOR',
							'PROPERTY_TAGS',
							'PROPERTY_SLUG'
						],
						filter,
						start,
						limit,
						order: productListOrder(sort)
					})) as unknown as BitrixApiResponse<BitrixProduct[] | { products?: BitrixProduct[] }>;

					const products = Array.isArray(response.result)
						? response.result
						: ((response.result as { products?: unknown[] })?.products ?? []);
					return products.map((row) => transformProduct(normalizeBitrixProductRow(row)));
				},
				CACHE_TTL.PRODUCTS_LIST
			);
		},

		async getProductById(id: string): Promise<Product> {
			const cacheKey = CACHE_KEYS.products.detail(id);

			return getCached(
				cacheKey,
				async () => {
					const response = (await callMethod('catalog.product.get', {
						id
					})) as unknown as BitrixApiResponse<unknown>;
					const res = response.result;
					const rec = asRecord(res);
					const row = rec && 'product' in rec && rec.product != null ? rec.product : res;
					return transformProduct(normalizeBitrixProductRow(row));
				},
				CACHE_TTL.PRODUCT_DETAIL
			);
		},

		async getProductBySlug(slug: string): Promise<Product | null> {
			const products = await slice.getProducts({ page: 1, limit: 500, sort: 'popularity' });
			return products.find((p) => p.slug === slug) ?? null;
		},

		async getCategories(): Promise<Category[]> {
			const cacheKey = CACHE_KEYS.categories.tree();

			return getCached(
				cacheKey,
				async () => {
					const iblockId = await effectiveCatalogIblockId();
					interface SectionListItem {
						id?: string;
						name?: string;
						iblockSectionId?: string | number | null;
						active?: string;
						code?: string;
					}
					const response = (await callMethod('catalog.section.list', {
						select: ['id', 'name', 'iblockSectionId', 'active', 'iblockId', 'code'],
						filter: { iblockId, active: 'Y' }
					})) as unknown as { result?: { sections?: SectionListItem[] } | SectionListItem[] };

					const raw = response.result;
					let sections: SectionListItem[] = [];

					if (Array.isArray(raw)) {
						sections = raw;
					} else if (raw?.sections) {
						sections = raw.sections;
					} else if (raw) {
						sections = ((raw as Record<string, unknown>).sections as SectionListItem[]) ?? [];
					}

					return sections.map((section: SectionListItem) =>
						transformCategory({
							ID: String(section.id ?? ''),
							NAME: section.name ?? '',
							IBLOCK_SECTION_ID:
								section.iblockSectionId != null ? String(section.iblockSectionId) : null,
							ACTIVE: (section.active ?? 'Y') as 'Y' | 'N',
							CODE: section.code
						})
					);
				},
				CACHE_TTL.CATEGORIES
			);
		}
	};

	return slice;
}
