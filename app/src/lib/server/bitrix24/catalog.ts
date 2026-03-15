import { callMethod } from './client';
import { getCached } from '../cache/redis';
import { CACHE_KEYS, CACHE_TTL } from '../cache/keys';
import type { Product, Category, BitrixProduct, BitrixSection, BitrixApiResponse } from './types';

function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

function transformProduct(bitrixProduct: BitrixProduct): Product {
	return {
		id: bitrixProduct.ID,
		name: bitrixProduct.NAME,
		price: parseFloat(bitrixProduct.PRICE || '0'),
		image:
			bitrixProduct.DETAIL_PICTURE?.SRC ||
			'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="335" height="335"%3E%3Crect fill="%23e4e4e7" width="335" height="335"/%3E%3C/svg%3E',
		categoryId: bitrixProduct.SECTION_ID,
		active: bitrixProduct.ACTIVE === 'Y',
		slug: slugify(bitrixProduct.NAME),
		description: bitrixProduct.DETAIL_TEXT,
		quantity: bitrixProduct.QUANTITY ? parseInt(bitrixProduct.QUANTITY) : undefined,
		brand: bitrixProduct.PROPERTY_BRAND,
		color: bitrixProduct.PROPERTY_COLOR,
		tags: bitrixProduct.PROPERTY_TAGS,
		article: `арт.${bitrixProduct.ID}`
	};
}

function transformCategory(bitrixSection: BitrixSection): Category {
	return {
		id: bitrixSection.ID,
		name: bitrixSection.NAME,
		parentId: bitrixSection.IBLOCK_SECTION_ID,
		slug: slugify(bitrixSection.NAME),
		active: bitrixSection.ACTIVE === 'Y'
	};
}

export async function getProducts(params: {
	page?: number;
	limit?: number;
	categoryId?: string | null;
	brand?: string | null;
	color?: string | null;
	tags?: string | null;
	sort?: string;
}): Promise<Product[]> {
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
			const start = (page - 1) * limit;
			const filter: Record<string, string> = { ACTIVE: 'Y' };
			if (categoryId) filter.SECTION_ID = categoryId;
			if (brand) filter.PROPERTY_BRAND = brand;
			if (color) filter.PROPERTY_COLOR = color;
			if (tags) filter.PROPERTY_TAGS = tags;

			const response = (await callMethod('catalog.product.list', {
				select: [
					'ID',
					'NAME',
					'PRICE',
					'DETAIL_PICTURE',
					'SECTION_ID',
					'ACTIVE',
					'QUANTITY',
					'PROPERTY_BRAND',
					'PROPERTY_COLOR',
					'PROPERTY_TAGS'
				],
				filter,
				start,
				limit,
				sort
			})) as unknown as BitrixApiResponse<BitrixProduct[]>;

			return response.result.map(transformProduct);
		},
		CACHE_TTL.PRODUCTS_LIST
	);
}

/**
 * Fetch single product by ID.
 *
 * ⚠️ TODO: Bitrix24 API may return different format:
 * - Response: `result.product` (nested) with camelCase fields
 * - Price: May need separate `catalog.price.*` call
 * - Verify format with real Bitrix24 instance (see Task 9 test script)
 */
export async function getProductById(id: string): Promise<Product> {
	const cacheKey = CACHE_KEYS.products.detail(id);

	return getCached(
		cacheKey,
		async () => {
			const response = (await callMethod('catalog.product.get', {
				id
			})) as unknown as BitrixApiResponse<BitrixProduct>;
			return transformProduct(response.result);
		},
		CACHE_TTL.PRODUCT_DETAIL
	);
}

export async function getCategories(): Promise<Category[]> {
	const cacheKey = CACHE_KEYS.categories.tree();

	return getCached(
		cacheKey,
		async () => {
			const response = (await callMethod('catalog.section.list', {
				select: ['ID', 'NAME', 'IBLOCK_SECTION_ID', 'ACTIVE'],
				filter: { ACTIVE: 'Y' }
			})) as unknown as BitrixApiResponse<BitrixSection[]>;

			return response.result.map(transformCategory);
		},
		CACHE_TTL.CATEGORIES
	);
}
