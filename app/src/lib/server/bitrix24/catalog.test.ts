import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.hoisted(() => {
	process.env.BITRIX24_MODE = 'mock';
	process.env.BITRIX24_WEBHOOK_URL =
		process.env.BITRIX24_WEBHOOK_URL || 'https://test.bitrix24.com/rest/1/xxx';
});

import { getProducts, getProductById, getCategories } from './catalog';
import * as cache from '../cache/redis';
import * as client from './client';

vi.mock('../cache/redis');
vi.mock('./client');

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

			const products = await getProducts({ page: 1 });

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

			const products10 = await getProducts({ page: 1, limit: 10 });
			const products50 = await getProducts({ page: 1, limit: 50 });

			expect(products10[0].name).toBe('A');
			expect(products50[0].name).toBe('B');
		});

		it('fetches from Bitrix24 on cache miss (result as array)', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
				result: [
					{
						ID: '1',
						NAME: 'Chair',
						PRICE: '299.99',
						SECTION_ID: '10',
						ACTIVE: 'Y'
					}
				]
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			const products = await getProducts({ page: 1 });

			expect(client.callMethod).toHaveBeenCalledWith(
				'catalog.product.list',
				expect.objectContaining({
					filter: expect.objectContaining({
						active: 'Y',
						iblockId: 14
					}),
					order: { sort: 'desc' }
				})
			);
			expect(products[0].price).toBe(299.99);
		});

		it('maps categoryId to filter iblockSectionId', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
				result: []
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			await getProducts({ page: 1, categoryId: '10' });

			expect(client.callMethod).toHaveBeenCalledWith(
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
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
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
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			const products = await getProducts({ page: 1 });

			expect(products).toHaveLength(1);
			expect(products[0].name).toBe('Sofa');
			expect(products[0].price).toBe(999);
		});

		it('normalizes camelCase rows inside result.products', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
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
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			const products = await getProducts({ page: 1 });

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

			const product = await getProductById('123');

			expect(product.name).toBe('Test Chair');
			expect(product.price).toBe(299.99);
		});

		it('fetches from Bitrix24 on cache miss', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
				result: {
					ID: '123',
					NAME: 'Sofa',
					PRICE: '1499.00',
					SECTION_ID: '5',
					ACTIVE: 'Y'
				}
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			const product = await getProductById('123');

			expect(client.callMethod).toHaveBeenCalledWith('catalog.product.get', { id: '123' });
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

			const categories = await getCategories();

			expect(categories).toHaveLength(1);
			expect(categories[0].name).toBe('Furniture');
		});

		it('fetches from Bitrix24 on cache miss with result.sections format', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
				result: {
					sections: [
						{ id: '1', name: 'Furniture', iblockSectionId: null, active: 'Y' },
						{ id: '2', name: 'Decor', iblockSectionId: null, active: 'Y' }
					]
				}
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			const categories = await getCategories();

			expect(client.callMethod).toHaveBeenCalledWith('catalog.section.list', expect.any(Object));
			expect(categories).toHaveLength(2);
			expect(categories[0].name).toBe('Furniture');
			expect(categories[1].name).toBe('Decor');
		});

		it('handles result as array format from Bitrix24', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
				result: [
					{ id: '1', name: 'Furniture', iblockSectionId: null, active: 'Y' },
					{ id: '2', name: 'Decor', iblockSectionId: null, active: 'Y' }
				]
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			const categories = await getCategories();

			expect(categories).toHaveLength(2);
			expect(categories[0].name).toBe('Furniture');
			expect(categories[1].name).toBe('Decor');
		});

		it('sends active filter in lowercase for section list', async () => {
			vi.mocked(cache.getCached).mockImplementation(async (key, fetcher) => fetcher());
			vi.mocked(client.callMethod).mockResolvedValue({
				result: {
					sections: [{ id: '1', name: 'Test', iblockSectionId: null, active: 'Y' }]
				}
			} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

			await getCategories();

			expect(client.callMethod).toHaveBeenCalledWith(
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
