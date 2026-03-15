import { test, expect } from '@playwright/test';

test.describe('Bitrix24 API endpoints', () => {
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
});
