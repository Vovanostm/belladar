import { describe, it, expect, vi } from 'vitest';

vi.hoisted(() => {
	process.env.BITRIX24_MODE = 'mock';
	process.env.BITRIX24_WEBHOOK_URL =
		process.env.BITRIX24_WEBHOOK_URL || 'https://test.bitrix24.com/rest/1/xxx';
});

import { createOrder, getOrderStatus } from './orders';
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

	it('gets order status from Bitrix24', async () => {
		vi.mocked(client.callMethod).mockResolvedValue({
			result: {
				order: {
					ID: '456',
					STATUS_ID: 'P',
					PRICE: '599.99',
					DATE_INSERT: '2026-03-15T11:00:00'
				}
			}
		} as unknown as Awaited<ReturnType<typeof client.callMethod>>);

		const status = await getOrderStatus('456');

		expect(status.id).toBe('456');
		expect(status.status).toBe('P');
		expect(status.price).toBe(599.99);
		expect(client.callMethod).toHaveBeenCalledWith('sale.order.get', { ID: '456' });
	});
});
