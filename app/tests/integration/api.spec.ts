import { test, expect } from '@playwright/test';

test.describe('Bitrix24 API endpoints', () => {
	test.beforeEach((_fixtures, testInfo) => {
		if (!(process.env.BITRIX24_WEBHOOK_URL ?? '').trim() || !process.env.REDIS_URL) {
			testInfo.skip();
		}
	});

	test('GET /api/bitrix/products returns product list', async ({ request }) => {
		const response = await request.get('/api/bitrix/products');

		expect(response.ok()).toBeTruthy();
		const data = await response.json();
		expect(Array.isArray(data.products)).toBe(true);
	});

	test('GET /api/bitrix/categories returns category tree', async ({ request }) => {
		const response = await request.get('/api/bitrix/categories');

		expect(response.ok()).toBeTruthy();
		const data = await response.json();
		expect(Array.isArray(data.categories)).toBe(true);
	});

	test('GET /api/bitrix/product/[id] returns product detail', async ({ request }) => {
		const listRes = await request.get('/api/bitrix/products?limit=1');
		expect(listRes.ok()).toBeTruthy();
		const listData = (await listRes.json()) as { products: { id: string }[] };
		expect(listData.products?.length).toBeGreaterThan(0);
		const productId = listData.products[0].id;

		const response = await request.get(`/api/bitrix/product/${productId}`);

		expect(response.ok()).toBeTruthy();
		const data = await response.json();
		expect(data.product).toBeDefined();
		expect(typeof data.product.id).toBe('string');
	});
});
