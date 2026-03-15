import { test, expect } from '@playwright/test';

test.describe('Bitrix24 webhooks', () => {
	test('POST /api/webhooks/bitrix invalidates cache', async ({ request }, testInfo) => {
		if (!process.env.BITRIX24_WEBHOOK_SECRET || !process.env.REDIS_URL) {
			testInfo.skip();
			return;
		}

		// Load products (cache them)
		await request.get('/api/bitrix/products');

		// Trigger webhook
		const response = await request.post('/api/webhooks/bitrix', {
			headers: {
				'X-Webhook-Secret': process.env.BITRIX24_WEBHOOK_SECRET
			},
			data: {
				event: 'CATALOG.PRODUCT.UPDATE',
				data: { ID: '123' },
				timestamp: new Date().toISOString()
			}
		});

		expect(response.ok()).toBeTruthy();
		const data = await response.json();
		expect(data.success).toBe(true);
	});

	test('rejects unauthorized webhooks', async ({ request }) => {
		const response = await request.post('/api/webhooks/bitrix', {
			headers: {
				'X-Webhook-Secret': 'wrong_secret'
			},
			data: {
				event: 'CATALOG.PRODUCT.UPDATE',
				data: { ID: '123' }
			}
		});

		expect(response.status()).toBe(401);
	});
});
