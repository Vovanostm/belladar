import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
	process.env.BITRIX24_MODE = 'mock';
	process.env.BITRIX24_WEBHOOK_URL =
		process.env.BITRIX24_WEBHOOK_URL || 'https://test.bitrix24.com/rest/1/xxx';
});

import { createCatalogSlice, type BitrixCallMethod, type PictureDelivery } from './catalog';
import * as cache from '../cache/redis';

vi.mock('../cache/redis');

function makeCatalog(callMethod: BitrixCallMethod, pictureDelivery?: PictureDelivery) {
	return createCatalogSlice({
		callMethod,
		effectiveCatalogIblockId: async () => 14,
		...(pictureDelivery ? { pictureDelivery } : {})
	});
}

function mockCatalogCalls(opts: {
	productList?: unknown;
	priceList?: unknown[];
	productGet?: unknown;
	sectionList?: unknown;
}): BitrixCallMethod {
	return vi.fn(async (method: string) => {
		if (method === 'catalog.price.list') {
			return { result: { prices: opts.priceList ?? [] } };
		}
		if (method === 'catalog.product.list' && opts.productList !== undefined) {
			return { result: opts.productList };
		}
		if (method === 'catalog.product.get' && opts.productGet !== undefined) {
			return { result: opts.productGet };
		}
		if (method === 'catalog.section.list' && opts.sectionList !== undefined) {
			return opts.sectionList;
		}
		throw new Error(`Unexpected mock method: ${method}`);
	}) as unknown as BitrixCallMethod;
}

describe('Catalog service', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe('getProducts', () => {
		it('returns cached products if available', async () => {
			vi.mocked(cache.getCached).mockResolvedValue([
				{
					id: '1',
					name: 'Chair',
					price: 299,
					image: '/test.jpg',
					categoryId: '10',
					active: true,
					slug: 'chair'
				}
			]);

			const catalog = makeCatalog(vi.fn() as unknown as BitrixCallMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(products).toHaveLength(1);
			expect(products[0].name).toBe('Chair');
		});

		it('uses different cache keys for different limits', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => {
				if (key.includes('limit:10'))
					return [
						{
							id: '1',
							name: 'A',
							price: 0,
							image: '',
							categoryId: '',
							active: true,
							slug: 'a'
						}
					];
				if (key.includes('limit:50'))
					return [
						{
							id: '2',
							name: 'B',
							price: 0,
							image: '',
							categoryId: '',
							active: true,
							slug: 'b'
						}
					];
				return fetcher();
			});

			const catalog = makeCatalog(vi.fn() as unknown as BitrixCallMethod);
			const products10 = await catalog.getProducts({ page: 1, limit: 10 });
			const products50 = await catalog.getProducts({ page: 1, limit: 50 });

			expect(products10[0].name).toBe('A');
			expect(products50[0].name).toBe('B');
		});

		it('fetches from Bitrix24 on cache miss (result as array)', async () => {
			const callMethod = mockCatalogCalls({
				productList: [
					{
						ID: '1',
						NAME: 'Chair',
						PRICE: '299.99',
						SECTION_ID: '10',
						ACTIVE: 'Y'
					}
				]
			});
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(callMethod).toHaveBeenCalledWith(
				'catalog.product.list',
				expect.objectContaining({
					filter: expect.objectContaining({
						active: 'Y',
						iblockId: 14
					}),
					order: { id: 'desc' }
				})
			);
			expect(products[0].price).toBe(299.99);
		});

		it('maps categoryId to filter iblockSectionId', async () => {
			const callMethod = mockCatalogCalls({ productList: [] });
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			await catalog.getProducts({ page: 1, categoryId: '10' });

			expect(callMethod).toHaveBeenCalledWith(
				'catalog.product.list',
				expect.objectContaining({
					filter: expect.objectContaining({
						iblockSectionId: '10',
						active: 'Y'
					})
				})
			);
		});

		it('handles result.products format from real API', async () => {
			const callMethod = mockCatalogCalls({
				productList: {
					products: [
						{
							ID: '2',
							NAME: 'Sofa',
							PRICE: '999.00',
							SECTION_ID: '5',
							ACTIVE: 'Y'
						}
					]
				}
			});
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(products).toHaveLength(1);
			expect(products[0].name).toBe('Sofa');
			expect(products[0].price).toBe(999);
		});

		it('resolves relative detailPicture SRC with public origin', async () => {
			const callMethod = mockCatalogCalls({
				productList: [
					{
						ID: '1',
						NAME: 'P',
						PRICE: '1',
						SECTION_ID: '1',
						ACTIVE: 'Y',
						DETAIL_PICTURE: { ID: '99', SRC: '/upload/x.jpg' }
					}
				]
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: false
			});
			const products = await catalog.getProducts({ page: 1 });

			expect(products[0].image).toBe('https://bx.example.com/upload/x.jpg');
		});

		it('uses media proxy path when enabled and file id present', async () => {
			const callMethod = mockCatalogCalls({
				productList: [
					{
						ID: '7',
						NAME: 'P',
						PRICE: '1',
						SECTION_ID: '1',
						ACTIVE: 'Y',
						DETAIL_PICTURE: { ID: '134', SRC: 'https://ignored.example/upload/x.jpg' }
					}
				]
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: true
			});
			const products = await catalog.getProducts({ page: 1 });

			expect(products[0].image).toBe(
				'/api/bitrix/media?productId=7&fileId=134&fieldName=detailPicture'
			);
		});

		it('normalizes camelCase rows inside result.products', async () => {
			const callMethod = mockCatalogCalls({
				productList: {
					products: [
						{
							id: 'cc-1',
							name: 'Camel Case Chair',
							price: 199.5,
							sectionId: '12',
							active: 'Y'
						}
					]
				}
			});
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(products).toHaveLength(1);
			expect(products[0].id).toBe('cc-1');
			expect(products[0].name).toBe('Camel Case Chair');
			expect(products[0].price).toBe(199.5);
		});

		it('merges catalog.price.list over zero purchasing fields', async () => {
			const callMethod = mockCatalogCalls({
				productList: [
					{
						id: '501',
						name: 'P',
						purchasingPrice: '0',
						iblockSectionId: '1',
						active: 'Y'
					}
				],
				priceList: [{ productId: 501, price: 12345.5, currency: 'RUB', catalogGroupId: 1 }]
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(products[0].price).toBe(12345.5);
			expect(callMethod).toHaveBeenCalledWith(
				'catalog.price.list',
				expect.objectContaining({
					filter: { '@productId': [501] }
				})
			);
		});

		it('uses previewPicture when detail picture is absent', async () => {
			const callMethod = mockCatalogCalls({
				productList: [
					{
						ID: '9',
						NAME: 'Q',
						PRICE: '1',
						SECTION_ID: '1',
						ACTIVE: 'Y',
						PREVIEW_PICTURE: { ID: '77', SRC: '/upload/pv.jpg' }
					}
				]
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: true
			});
			const products = await catalog.getProducts({ page: 1 });

			expect(products[0].image).toBe(
				'/api/bitrix/media?productId=9&fileId=77&fieldName=previewPicture'
			);
		});
	});

	describe('getProductById', () => {
		it('returns cached product if available', async () => {
			vi.mocked(cache.getCached).mockResolvedValue({
				id: '123',
				name: 'Test Chair',
				price: 299.99,
				image: '/test.jpg',
				categoryId: '10',
				active: true,
				slug: 'test-chair'
			});

			const catalog = makeCatalog(vi.fn() as unknown as BitrixCallMethod);
			const product = await catalog.getProductById('123');

			expect(product.name).toBe('Test Chair');
			expect(product.price).toBe(299.99);
		});

		it('fetches from Bitrix24 on cache miss', async () => {
			const callMethod = mockCatalogCalls({
				productGet: {
					ID: '123',
					NAME: 'Sofa',
					PRICE: '1499.00',
					SECTION_ID: '5',
					ACTIVE: 'Y'
				}
			});
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const product = await catalog.getProductById('123');

			expect(callMethod).toHaveBeenCalledWith('catalog.product.get', { id: '123' });
			expect(product.name).toBe('Sofa');
			expect(product.price).toBe(1499);
		});
	});

	describe('getCategories', () => {
		it('returns cached categories if available', async () => {
			vi.mocked(cache.getCached).mockResolvedValue([
				{
					id: '1',
					name: 'Furniture',
					parentId: null,
					slug: 'furniture',
					active: true
				}
			]);

			const catalog = makeCatalog(vi.fn() as unknown as BitrixCallMethod);
			const categories = await catalog.getCategories();

			expect(categories).toHaveLength(1);
			expect(categories[0].name).toBe('Furniture');
		});

		it('fetches from Bitrix24 on cache miss with result.sections format', async () => {
			const callMethod = vi.fn().mockResolvedValue({
				result: {
					sections: [
						{ id: '1', name: 'Furniture', iblockSectionId: null, active: 'Y' },
						{ id: '2', name: 'Decor', iblockSectionId: null, active: 'Y' }
					]
				}
			}) as unknown as BitrixCallMethod;
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const categories = await catalog.getCategories();

			expect(callMethod).toHaveBeenCalledWith('catalog.section.list', expect.any(Object));
			expect(categories).toHaveLength(2);
			expect(categories[0].name).toBe('Furniture');
			expect(categories[1].name).toBe('Decor');
		});

		it('handles result as array format from Bitrix24', async () => {
			const callMethod = vi.fn().mockResolvedValue({
				result: [
					{ id: '1', name: 'Furniture', iblockSectionId: null, active: 'Y' },
					{ id: '2', name: 'Decor', iblockSectionId: null, active: 'Y' }
				]
			}) as unknown as BitrixCallMethod;
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const categories = await catalog.getCategories();

			expect(categories).toHaveLength(2);
			expect(categories[0].name).toBe('Furniture');
			expect(categories[1].name).toBe('Decor');
		});

		it('sends active filter in lowercase for section list', async () => {
			const callMethod = vi.fn().mockResolvedValue({
				result: {
					sections: [{ id: '1', name: 'Test', iblockSectionId: null, active: 'Y' }]
				}
			}) as unknown as BitrixCallMethod;
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			await catalog.getCategories();

			expect(callMethod).toHaveBeenCalledWith(
				'catalog.section.list',
				expect.objectContaining({
					filter: expect.objectContaining({
						active: 'Y',
						iblockId: 14
					}),
					select: expect.arrayContaining([
						'id',
						'name',
						'iblockSectionId',
						'active',
						'iblockId',
						'code',
						'detailPicture',
						'previewPicture'
					])
				})
			);
		});

		it('maps section detailPicture to Category.image using resolvePictureSrc only', async () => {
			const callMethod = mockCatalogCalls({
				sectionList: {
					result: {
						sections: [
							{
								id: '10',
								name: 'Sofas',
								iblockSectionId: null,
								active: 'Y',
								detailPicture: { id: '55', SRC: '/upload/section.jpg' }
							}
						]
					}
				}
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: true
			});
			const categories = await catalog.getCategories();

			expect(categories[0].image).toBe('https://bx.example.com/upload/section.jpg');
		});

		it('maps section previewPicture when detail is absent', async () => {
			const callMethod = mockCatalogCalls({
				sectionList: {
					result: {
						sections: [
							{
								id: '11',
								name: 'Chairs',
								iblockSectionId: null,
								active: 'Y',
								previewPicture: { id: '66', src: '/upload/pv.jpg' }
							}
						]
					}
				}
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: false
			});
			const categories = await catalog.getCategories();

			expect(categories[0].image).toBe('https://bx.example.com/upload/pv.jpg');
		});

		it('omits Category.image when picture has empty src', async () => {
			const callMethod = mockCatalogCalls({
				sectionList: {
					result: {
						sections: [
							{
								id: '12',
								name: 'EmptyPic',
								iblockSectionId: null,
								active: 'Y',
								detailPicture: { id: '77', src: '' }
							}
						]
					}
				}
			});
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: false
			});
			const categories = await catalog.getCategories();

			expect(categories[0].image).toBeUndefined();
		});
	});
});
