import { test, expect } from '@playwright/test';

test.describe('Bitrix24 API endpoints', () => {
	test.beforeEach(({}, testInfo) => {
		if (!process.env.BITRIX24_WEBHOOK_URL || !process.env.REDIS_URL) {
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
		const response = await request.get('/api/bitrix/product/123');

		expect(response.ok()).toBeTruthy();
		const data = await response.json();
		expect(data.product).toBeDefined();
		expect(typeof data.product.id).toBe('string');
	});
});
