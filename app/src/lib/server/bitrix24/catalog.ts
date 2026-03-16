import { callMethod } from './client';
import { getCached } from '../cache/redis';
import { CACHE_KEYS, CACHE_TTL } from '../cache/keys';
import type { Product, Category, BitrixProduct, BitrixSection, BitrixApiResponse } from './types';
import { PRODUCT_IMAGE_PLACEHOLDER_SVG } from '$lib/utils/placeholders';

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
		image: bitrixProduct.DETAIL_PICTURE?.SRC || PRODUCT_IMAGE_PLACEHOLDER_SVG,
		images: bitrixProduct.DETAIL_PICTURES?.map((p) => p.SRC),
		categoryId: bitrixProduct.SECTION_ID,
		active: bitrixProduct.ACTIVE === 'Y',
		slug: slugify(bitrixProduct.NAME),
		description: bitrixProduct.DETAIL_TEXT,
		quantity: bitrixProduct.QUANTITY ? parseInt(bitrixProduct.QUANTITY) : undefined,
		brand: bitrixProduct.PROPERTY_BRAND,
		color: bitrixProduct.PROPERTY_COLOR,
		tags: bitrixProduct.PROPERTY_TAGS,
		article: `арт.${bitrixProduct.ID}`,
		specs: bitrixProduct.PROPERTY_SPECS,
		colors: bitrixProduct.PROPERTY_COLORS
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
			const filter: Record<string, string | number> = { iblockId: 14, ACTIVE: 'Y' };
			if (categoryId) filter.SECTION_ID = categoryId;
			if (brand) filter.PROPERTY_BRAND = brand;
			if (color) filter.PROPERTY_COLOR = color;
			if (tags) filter.PROPERTY_TAGS = tags;

			const response = (await callMethod('catalog.product.list', {
				select: [
					'id',
					'iblockId',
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
			})) as unknown as BitrixApiResponse<BitrixProduct[] | { products?: BitrixProduct[] }>;

			const products = Array.isArray(response.result)
				? response.result
				: ((response.result as { products?: BitrixProduct[] })?.products ?? []);
			return products.map(transformProduct);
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
			interface SectionListItem {
				id?: string;
				name?: string;
				iblockSectionId?: string | number | null;
				active?: string;
			}
			const response = (await callMethod('catalog.section.list', {
				select: ['id', 'name', 'iblockSectionId', 'active', 'iblockId'],
				filter: { iblockId: 14, active: 'Y' }
			})) as unknown as { result?: { sections?: SectionListItem[] } };

			const sections = response.result?.sections || [];
			return sections.map((section: SectionListItem) =>
				transformCategory({
					ID: String(section.id ?? ''),
					NAME: section.name ?? '',
					IBLOCK_SECTION_ID:
						section.iblockSectionId != null ? String(section.iblockSectionId) : null,
					ACTIVE: (section.active ?? 'Y') as 'Y' | 'N'
				})
			);
		},
		CACHE_TTL.CATEGORIES
	);
}

import { mockBlogPosts } from './mock/fixtures/blog-posts';
import type { BlogPost } from './types';

async function simulateBlogDelay(): Promise<void> {
	const delay = 80 + Math.random() * 40;
	await new Promise((resolve) => setTimeout(resolve, delay));
}

export async function getBlogPosts(options?: {
	limit?: number;
	tag?: string;
}): Promise<BlogPost[]> {
	const mode = process.env.BITRIX24_MODE || 'mock';

	if (mode === 'mock') {
		let posts = mockBlogPosts.filter((p) => p.active);

		const tagFilter = options?.tag;
		if (tagFilter) {
			posts = posts.filter((p) => p.tags?.includes(tagFilter));
		}

		posts.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

		if (options?.limit) {
			posts = posts.slice(0, options.limit);
		}

		await simulateBlogDelay();
		return posts;
	}

	throw new Error('Bitrix24 blog API not implemented');
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
	const mode = process.env.BITRIX24_MODE || 'mock';

	if (mode === 'mock') {
		await simulateBlogDelay();
		const post = mockBlogPosts.find((p) => p.slug === slug && p.active);
		return post || null;
	}

	throw new Error('Bitrix24 blog API not implemented');
}
