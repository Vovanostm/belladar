import { describe, it, expect, vi } from 'vitest';

vi.hoisted(() => {
	process.env.BITRIX24_WEBHOOK_URL =
		process.env.BITRIX24_WEBHOOK_URL || 'https://test.bitrix24.com/rest/1/xxx';
});

import { createOrder } from './orders';
import * as client from './client';

vi.mock('./client');

describe('Orders service', () => {
	it('creates order in Bitrix24', async () => {
		vi.mocked(client.callMethod).mockResolvedValue({
			result: {
				order: {
					ID: '789',
					STATUS_ID: 'N',
					DATE_INSERT: '2026-03-15T10:30:00'
				}
			}
		} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

		const order = await createOrder({
			items: [{ productId: '123', quantity: 2, price: 299.99 }],
			address: '123 Main St',
			phone: '+1234567890',
			email: 'test@example.com'
		});

		expect(order.id).toBe('789');
		expect(client.callMethod).toHaveBeenCalledWith('sale.order.add', expect.any(Object));
	});
});
