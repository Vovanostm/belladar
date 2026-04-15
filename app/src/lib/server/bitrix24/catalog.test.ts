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
			const callMethod = vi.fn().mockResolvedValue({
				result: [
					{
						ID: '1',
						NAME: 'Chair',
						PRICE: '299.99',
						SECTION_ID: '10',
						ACTIVE: 'Y'
					}
				]
			}) as unknown as BitrixCallMethod;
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
			const callMethod = vi.fn().mockResolvedValue({
				result: []
			}) as unknown as BitrixCallMethod;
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
			const callMethod = vi.fn().mockResolvedValue({
				result: {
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
			}) as unknown as BitrixCallMethod;
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(products).toHaveLength(1);
			expect(products[0].name).toBe('Sofa');
			expect(products[0].price).toBe(999);
		});

		it('resolves relative detailPicture SRC with public origin', async () => {
			const callMethod = vi.fn().mockResolvedValue({
				result: [
					{
						ID: '1',
						NAME: 'P',
						PRICE: '1',
						SECTION_ID: '1',
						ACTIVE: 'Y',
						DETAIL_PICTURE: { ID: '99', SRC: '/upload/x.jpg' }
					}
				]
			}) as unknown as BitrixCallMethod;
			vi.mocked(cache.getCached).mockImplementation(async (_, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod, {
				publicOrigin: 'https://bx.example.com',
				useMediaProxy: false
			});
			const products = await catalog.getProducts({ page: 1 });

			expect(products[0].image).toBe('https://bx.example.com/upload/x.jpg');
		});

		it('uses media proxy path when enabled and file id present', async () => {
			const callMethod = vi.fn().mockResolvedValue({
				result: [
					{
						ID: '7',
						NAME: 'P',
						PRICE: '1',
						SECTION_ID: '1',
						ACTIVE: 'Y',
						DETAIL_PICTURE: { ID: '134', SRC: 'https://ignored.example/upload/x.jpg' }
					}
				]
			}) as unknown as BitrixCallMethod;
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
			const callMethod = vi.fn().mockResolvedValue({
				result: {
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
			}) as unknown as BitrixCallMethod;
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());

			const catalog = makeCatalog(callMethod);
			const products = await catalog.getProducts({ page: 1 });

			expect(products).toHaveLength(1);
			expect(products[0].id).toBe('cc-1');
			expect(products[0].name).toBe('Camel Case Chair');
			expect(products[0].price).toBe(199.5);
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
			const callMethod = vi.fn().mockResolvedValue({
				result: {
					ID: '123',
					NAME: 'Sofa',
					PRICE: '1499.00',
					SECTION_ID: '5',
					ACTIVE: 'Y'
				}
			}) as unknown as BitrixCallMethod;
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
					})
				})
			);
		});
	});
});
